import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { getSchedule } from '@/lib/queries'
import { bookingStore, bookingItemsStore } from '@/lib/booking-store'
import { isValidSeat } from '@/lib/seats'
import { randomCode, grantBookingAccess } from '@/lib/booking-access'
import { MAX_PASSENGERS, todayInNairobi, formatKES, MAX_ADVANCE_DAYS } from '@/lib/format'
import { sendEmail, emailLayout, paymentWarningHtml } from '@/lib/email'
import { bookingPdf, provisionalTicketPdf } from '@/lib/pdf'

const SUPPORT_PHONE = '0733376508'
const SUPPORT_PHONE_FORMATTED = '0733 376 508'

type CreateBookingRequest = {
  scheduleId: string
  travelDate: string
  seatClass: 'standard' | 'vip'
  seats: string[]
  passengers: { name: string; phone: string; email: string }[]
  boardingPoint: string
  dropoffPoint: string
  accessToken?: string
}

export async function POST(request: NextRequest) {
  try {
    const body: CreateBookingRequest = await request.json()

    // Validate required fields
    if (!body.scheduleId || !body.travelDate || !body.seatClass || !body.seats.length || !body.passengers.length) {
      return NextResponse.json({ error: 'Missing required fields', details: { hasScheduleId: !!body.scheduleId, hasTravelDate: !!body.travelDate, hasSeatClass: !!body.seatClass, seatsCount: body.seats.length, passengersCount: body.passengers.length } }, { status: 400 })
    }

    if (body.seats.length !== body.passengers.length) {
      return NextResponse.json({ error: 'Seat count must match passenger count' }, { status: 400 })
    }

    if (body.seats.length > MAX_PASSENGERS) {
      return NextResponse.json({ error: `Maximum ${MAX_PASSENGERS} passengers per booking` }, { status: 400 })
    }

    const schedule = await getSchedule(body.scheduleId)
    if (!schedule) {
      return NextResponse.json({ error: 'Schedule not found', details: { scheduleId: body.scheduleId } }, { status: 404 })
    }

    // Validate seats against the actual bus seat count
    for (const seat of body.seats) {
      if (!isValidSeat(seat, schedule.seatCount)) {
        return NextResponse.json({ error: `Invalid seat: ${seat}`, details: { seat, seatCount: schedule.seatCount } }, { status: 400 })
      }
    }

    // Validate travel date
    const today = todayInNairobi()
    const maxDate = new Date(today)
    maxDate.setDate(maxDate.getDate() + MAX_ADVANCE_DAYS)

    if (body.travelDate < today || body.travelDate > maxDate.toISOString().split('T')[0]) {
      return NextResponse.json({ error: 'Invalid travel date' }, { status: 400 })
    }

    // Validate seat class
    if (body.seatClass !== schedule.seatClass) {
      return NextResponse.json({ error: 'Seat class mismatch' }, { status: 400 })
    }

    // Validate boarding/drop-off points
    if (schedule.boardingPoints.length && !schedule.boardingPoints.includes(body.boardingPoint)) {
      return NextResponse.json({ error: 'Invalid boarding point' }, { status: 400 })
    }
    if (schedule.dropoffPoints.length && !schedule.dropoffPoints.includes(body.dropoffPoint)) {
      return NextResponse.json({ error: 'Invalid drop-off point' }, { status: 400 })
    }

    // Check for duplicate seats (simplified - check in-memory store)
    const bookedSeats = new Set<string>()
    for (const [, booking] of bookingStore.entries()) {
      if (booking.scheduleId === body.scheduleId && booking.travelDate === body.travelDate) {
        const items = bookingItemsStore.get(booking.id) || []
        for (const item of items) {
          if (body.seats.includes(item.seatNumber)) {
            bookedSeats.add(item.seatNumber)
          }
        }
      }
    }

    if (bookedSeats.size > 0) {
      return NextResponse.json({ error: `Seats already booked: ${Array.from(bookedSeats).join(', ')}` }, { status: 409 })
    }

    // Generate booking reference
    const reference = randomCode()
    const farePerPassenger = schedule.fare
    const totalFare = farePerPassenger * body.seats.length

    // Create booking
    const bookingId = `booking-${Date.now()}`
    const expiresAt = new Date()
    expiresAt.setMinutes(expiresAt.getMinutes() + 30)

    const booking = {
      id: bookingId,
      reference,
      passengerId: `passenger-${Date.now()}`,
      passenger: {
        id: `passenger-${Date.now()}`,
        fullName: body.passengers[0].name,
        phone: body.passengers[0].phone,
        email: body.passengers[0].email,
      },
      routeId: schedule.routeId,
      scheduleId: schedule.scheduleId,
      busId: schedule.busId,
      travelDate: body.travelDate,
      seatClass: body.seatClass,
      boardingPoint: body.boardingPoint,
      dropoffPoint: body.dropoffPoint,
      passengerCount: body.seats.length,
      farePerPassenger,
      totalFare,
      status: 'pending_payment',
      paymentStatus: 'pending',
      expiresAt,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    bookingStore.set(reference, booking)
    console.log('[api/bookings] Booking stored with reference:', reference, 'bookingId:', bookingId)

    // Create booking items
    const items = body.seats.map((seat, i) => ({
      id: `item-${Date.now()}-${i}`,
      bookingId,
      scheduleId: body.scheduleId,
      travelDate: body.travelDate,
      seatNumber: seat,
      passengerName: body.passengers[i].name,
      fare: farePerPassenger,
      active: true,
    }))

    bookingItemsStore.set(bookingId, items)

    // Grant access for document downloads via cookie
    await grantBookingAccess(reference)

    // Generate access token for API calls
    const token = randomCode()

    // Send booking notification emails
    let emailStatus: 'sent' | 'failed' | 'not_configured' = 'not_configured'
    let emailError: string | null = null
    let customerEmailStatus: 'sent' | 'failed' | 'not_configured' = 'not_configured'
    let customerEmailError: string | null = null
    try {
      const owner = process.env.BOOKING_RECEIVER_EMAIL
      const sender = process.env.BOOKING_SENDER_EMAIL || 'noreply@dreamline-express.co.ke'
      console.log('[api/bookings] Email config check:', { hasOwner: !!owner, owner, sender })

      // Send to business owner
      if (owner) {
        const rows: [string, string][] = [
          ['Booking reference', booking.reference],
          ['Passenger', booking.passenger.fullName],
          ['Phone', booking.passenger.phone],
          ['Email', booking.passenger.email],
          ['Route', `${schedule.originName} to ${schedule.destinationName}`],
          ['Travel date', body.travelDate],
          ['Departure', schedule.departureTime],
          ['Bus', schedule.busName],
          ['Seats', body.seats.join(', ')],
          ['Passenger count', String(body.passengers.length)],
          ['Fare per passenger', formatKES(booking.farePerPassenger)],
          ['Total amount', formatKES(booking.totalFare)],
          ['Boarding point', body.boardingPoint],
          ['Drop-off point', body.dropoffPoint],
          ['Payment status', (booking.paymentStatus || 'pending').toUpperCase()],
        ]
        const html = emailLayout('New booking received', rows, paymentWarningHtml())
        const emailResult = await sendEmail({
          bookingId,
          type: 'new_booking',
          to: owner,
          subject: `NEW BOOKING: ${reference} ${schedule.originName} to ${schedule.destinationName}`,
          html,
        })
        emailStatus = emailResult.status
        emailError = emailResult.error
        console.log('[api/bookings] Owner email status:', emailStatus, emailError)
      } else {
        emailError = 'BOOKING_RECEIVER_EMAIL not configured'
        console.error('[api/bookings]', emailError)
      }

      // Send confirmation to customer
      if (booking.passenger.email) {
        const customerRows: [string, string][] = [
          ['Booking reference', booking.reference],
          ['Passenger', booking.passenger.fullName],
          ['Route', `${schedule.originName} to ${schedule.destinationName}`],
          ['Travel date', body.travelDate],
          ['Departure', schedule.departureTime],
          ['Bus', schedule.busName],
          ['Seats', body.seats.join(', ')],
          ['Total amount', formatKES(booking.totalFare)],
        ]
        const customerHtml = emailLayout(
          'Booking Confirmed',
          customerRows,
          `<p style="margin:0 0 8px;font-size:13px;color:#5b6472">Your booking has been received. Your ticket is only valid for travel after payment has been completed and verified.</p>
           <p style="margin:0;font-size:13px;color:#5b6472">For assistance, call ${SUPPORT_PHONE_FORMATTED}</p>`
        )
        const customerEmailResult = await sendEmail({
          bookingId,
          type: 'customer_confirmation',
          to: booking.passenger.email,
          subject: `Booking Confirmation: ${reference} - Dreamline Express`,
          html: customerHtml,
        })
        customerEmailStatus = customerEmailResult.status
        customerEmailError = customerEmailResult.error
        console.log('[api/bookings] Customer email status:', customerEmailStatus, customerEmailError)
      }
    } catch (emailError) {
      emailStatus = 'failed'
      emailError = emailError instanceof Error ? emailError.message : 'Unknown email error'
      console.error('[api/bookings] Email error:', emailError)
      // Don't fail the booking if email fails
    }

    // Generate documents immediately (invoice and provisional ticket)
    let invoiceBase64: string | null = null
    let ticketBase64: string | null = null
    let documentError: string | null = null

    try {
      // Build booking detail for PDF generation
      const bookingDetail = {
        booking: {
          ...booking,
          id: bookingId,
          passengerId: booking.passengerId,
        },
        passenger: booking.passenger,
        originName: schedule.originName,
        destinationName: schedule.destinationName,
        corridor: schedule.corridor,
        fareVerified: schedule.fareVerified,
        departureTime: schedule.departureTime,
        arrivalTime: schedule.arrivalTime,
        scheduleVerified: schedule.scheduleVerified,
        busName: schedule.busName,
        busCode: schedule.fleetCode || schedule.busName.split(' ')[0],
        items: items.map(item => ({
          id: item.id,
          bookingId: item.bookingId,
          scheduleId: item.scheduleId,
          travelDate: item.travelDate,
          seatNumber: item.seatNumber,
          passengerName: item.passengerName,
          fare: item.fare,
          active: item.active,
        })),
        payment: null,
        paidPayment: null,
        receipt: null,
        ticket: null,
      }

      // Generate invoice PDF
      const invoicePdf = await bookingPdf(bookingDetail)
      invoiceBase64 = invoicePdf.toString('base64')
      console.log('[api/bookings] Invoice PDF generated, size:', invoicePdf.length, 'bytes')

      // Generate provisional ticket PDF
      const ticketPdf = await provisionalTicketPdf(bookingDetail)
      ticketBase64 = ticketPdf.toString('base64')
      console.log('[api/bookings] Provisional ticket PDF generated, size:', ticketPdf.length, 'bytes')
    } catch (docError) {
      documentError = docError instanceof Error ? docError.message : 'Failed to generate documents'
      console.error('[api/bookings] Document generation error:', documentError)
    }

    return NextResponse.json({
      reference,
      bookingId,
      accessToken: token,
      totalFare,
      expiresAt: booking.expiresAt,
      emailStatus,
      emailError,
      customerEmailStatus,
      customerEmailError,
      invoiceBase64,
      ticketBase64,
      documentError,
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('[api/bookings] Error:', errorMessage, error)
    return NextResponse.json({ error: 'Failed to create booking', details: errorMessage }, { status: 500 })
  }
}

// Export for use in other modules
export { bookingStore, bookingItemsStore }
