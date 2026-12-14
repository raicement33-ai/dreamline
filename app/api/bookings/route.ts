import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { getSchedule } from '@/lib/queries'
import { bookingStore, bookingItemsStore } from '@/lib/booking-store'
import { createBooking, createBookingItems, getBookingByReference } from '@/lib/db/booking-operations'
import { isDbConnected } from '@/lib/db'
import { isValidSeat } from '@/lib/seats'
import { randomCode, grantBookingAccess, hashToken } from '@/lib/booking-access'
import { MAX_PASSENGERS, todayInNairobi, formatKES, MAX_ADVANCE_DAYS } from '@/lib/format'
import { sendEmail, emailLayout, paymentWarningHtml } from '@/lib/email'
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

    // Generate access token
    const token = randomCode()
    const tokenHash = hashToken(token)

    const expiresAt = new Date()
    expiresAt.setMinutes(expiresAt.getMinutes() + 30)

    let bookingId: string | number
    let dbBookingId: number | null = null

    // Use database if connected, otherwise fall back to in-memory
    if (isDbConnected()) {
      console.log('[api/bookings] Using PostgreSQL database for booking')
      try {
        const { booking, passenger } = await createBooking({
          reference,
          accessTokenHash: tokenHash,
          passenger: {
            fullName: body.passengers[0].name,
            phone: body.passengers[0].phone,
            email: body.passengers[0].email,
          },
          scheduleId: parseInt(schedule.scheduleId),
          routeId: parseInt(schedule.routeId),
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
        })

        dbBookingId = booking.id
        bookingId = booking.id

        // Create booking items
        await createBookingItems(booking.id, body.seats.map((seat, i) => ({
          scheduleId: parseInt(schedule.scheduleId),
          travelDate: body.travelDate,
          seatNumber: seat,
          passengerName: body.passengers[i].name,
          fare: farePerPassenger,
        })))

        console.log('[api/bookings] Booking saved to database with reference:', reference, 'id:', booking.id)
      } catch (dbError) {
        console.error('[api/bookings] Database error, falling back to in-memory:', dbError)
        // Fall back to in-memory
        bookingId = `booking-${Date.now()}`
      }
    } else {
      console.log('[api/bookings] Database not connected, using in-memory storage')
      bookingId = `booking-${Date.now()}`
    }

    // In-memory fallback (if database not connected or failed)
    if (!dbBookingId) {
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
      console.log('[api/bookings] Booking stored in-memory with reference:', reference, 'bookingId:', bookingId)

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

      bookingItemsStore.set(bookingId as string, items)
    }

    // Grant access for document downloads via cookie
    await grantBookingAccess(reference)

    // Send booking notification email (PDF disabled to prevent size error)
    let emailStatus: 'sent' | 'failed' | 'not_configured' = 'not_configured'
    let emailError: string | null = null
    try {
      const owner = process.env.BOOKING_RECEIVER_EMAIL
      const sender = process.env.BOOKING_SENDER_EMAIL || 'noreply@dreamline-express.co.ke'
      console.log('[api/bookings] Email config check:', { hasOwner: !!owner, owner, sender })
      if (owner) {
        const rows: [string, string][] = [
          ['Booking reference', reference],
          ['Passenger', body.passengers[0].name],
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
        console.log('[api/bookings] Email status:', emailStatus, emailError)
      } else {
        emailError = 'BOOKING_RECEIVER_EMAIL not configured'
        console.error('[api/bookings]', emailError)
      }
    } catch (emailError) {
      emailStatus = 'failed'
      emailError = emailError instanceof Error ? emailError.message : 'Unknown email error'
      console.error('[api/bookings] Email error:', emailError)
      // Don't fail the booking if email fails
    }

    return NextResponse.json({
      reference,
      bookingId: dbBookingId || bookingId,
      accessToken: token,
      totalFare,
      expiresAt,
      emailStatus,
      emailError,
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('[api/bookings] Error:', errorMessage, error)
    return NextResponse.json({ error: 'Failed to create booking', details: errorMessage }, { status: 500 })
  }
}

// Export for use in other modules
export { bookingStore, bookingItemsStore }
