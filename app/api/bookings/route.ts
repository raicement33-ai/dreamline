import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { getSchedule, setBookingStore, setBookingItemsStore } from '@/lib/queries'
import { isValidSeat } from '@/lib/seats'
import { randomCode } from '@/lib/booking-access'
import { MAX_PASSENGERS, todayInNairobi, formatKES } from '@/lib/format'
import { sendEmail, emailLayout, paymentWarningHtml } from '@/lib/email'
import { MAX_ADVANCE_DAYS } from '@/lib/format'
import { bookingPdf } from '@/lib/pdf'

const SUPPORT_PHONE = '0733527077'
const SUPPORT_PHONE_FORMATTED = '0733 527 077'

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

// In-memory booking storage
const bookingStore = new Map<string, any>()
const bookingItemsStore = new Map<string, any[]>()

// Share stores with queries module
setBookingStore(bookingStore)
setBookingItemsStore(bookingItemsStore)

export async function POST(request: NextRequest) {
  try {
    console.log('[api/bookings] Received booking request')
    const body: CreateBookingRequest = await request.json()
    console.log('[api/bookings] Request body:', { scheduleId: body.scheduleId, travelDate: body.travelDate, seatClass: body.seatClass, seats: body.seats, passengers: body.passengers.length })

    // Validate required fields
    if (!body.scheduleId || !body.travelDate || !body.seatClass || !body.seats.length || !body.passengers.length) {
      console.log('[api/bookings] Missing required fields')
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (body.seats.length !== body.passengers.length) {
      console.log('[api/bookings] Seat count mismatch')
      return NextResponse.json({ error: 'Seat count must match passenger count' }, { status: 400 })
    }

    if (body.seats.length > MAX_PASSENGERS) {
      console.log('[api/bookings] Too many passengers')
      return NextResponse.json({ error: `Maximum ${MAX_PASSENGERS} passengers per booking` }, { status: 400 })
    }

    // Validate seats
    for (const seat of body.seats) {
      if (!isValidSeat(seat)) {
        console.log('[api/bookings] Invalid seat:', seat)
        return NextResponse.json({ error: `Invalid seat: ${seat}` }, { status: 400 })
      }
    }

    console.log('[api/bookings] Fetching schedule:', body.scheduleId)
    const schedule = await getSchedule(body.scheduleId)
    if (!schedule) {
      console.log('[api/bookings] Schedule not found:', body.scheduleId)
      return NextResponse.json({ error: 'Schedule not found' }, { status: 404 })
    }
    console.log('[api/bookings] Schedule found:', schedule.scheduleId)

    // Validate travel date
    const today = todayInNairobi()
    const maxDate = new Date(today)
    maxDate.setDate(maxDate.getDate() + MAX_ADVANCE_DAYS)

    if (body.travelDate < today || body.travelDate > maxDate.toISOString().split('T')[0]) {
      console.log('[api/bookings] Invalid travel date')
      return NextResponse.json({ error: 'Invalid travel date' }, { status: 400 })
    }

    // Validate seat class
    if (body.seatClass !== schedule.seatClass) {
      console.log('[api/bookings] Seat class mismatch')
      return NextResponse.json({ error: 'Seat class mismatch' }, { status: 400 })
    }

    // Validate boarding/drop-off points
    if (schedule.boardingPoints.length && !schedule.boardingPoints.includes(body.boardingPoint)) {
      console.log('[api/bookings] Invalid boarding point')
      return NextResponse.json({ error: 'Invalid boarding point' }, { status: 400 })
    }
    if (schedule.dropoffPoints.length && !schedule.dropoffPoints.includes(body.dropoffPoint)) {
      console.log('[api/bookings] Invalid drop-off point')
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
      console.log('[api/bookings] Seats already booked:', Array.from(bookedSeats))
      return NextResponse.json({ error: `Seats already booked: ${Array.from(bookedSeats).join(', ')}` }, { status: 409 })
    }

    // Generate booking reference
    const reference = randomCode()
    const farePerPassenger = schedule.fare
    const totalFare = farePerPassenger * body.seats.length

    console.log('[api/bookings] Creating booking:', reference)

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

    // Grant access
    const token = randomCode()

    console.log('[api/bookings] Booking created successfully:', reference)

    // Send booking notification email with invoice attachment
    try {
      const owner = process.env.BOOKING_RECEIVER_EMAIL
      console.log('[api/bookings] Sending email to:', owner)
      if (owner) {
        const d = {
          booking,
          passenger: booking.passenger,
          originName: schedule.originName,
          destinationName: schedule.destinationName,
          busName: schedule.busName,
          busCode: schedule.busName.split(' ')[0] || 'DL',
          items,
        }
        const invoiceBuf = await bookingPdf(d)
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
          ['Payment status', booking.paymentStatus.toUpperCase()],
        ]
        const html = emailLayout('New booking received', rows, paymentWarningHtml())
        const emailStatus = await sendEmail({
          bookingId,
          type: 'new_booking',
          to: owner,
          subject: `NEW BOOKING: ${reference} ${schedule.originName} to ${schedule.destinationName}`,
          html,
          attachments: [
            { filename: `invoice-${reference}.pdf`, content: invoiceBuf },
          ],
        })
        console.log('[api/bookings] Email status:', emailStatus)
      } else {
        console.log('[api/bookings] BOOKING_RECEIVER_EMAIL not configured')
      }
    } catch (emailError) {
      console.error('[api/bookings] email error:', emailError)
      // Don't fail the booking if email fails
    }

    return NextResponse.json({
      reference,
      bookingId,
      accessToken: token,
      totalFare,
      expiresAt: booking.expiresAt,
    })
  } catch (error) {
    console.error('[api/bookings] Error:', error)
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 })
  }
}

// Export for use in other modules
export { bookingStore, bookingItemsStore }
