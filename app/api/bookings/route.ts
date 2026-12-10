import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/db/mongodb'
import {
  Booking,
  BookingItem,
  Passenger,
  SeatBlock,
} from '@/lib/db/schema-mongodb'
import { getSchedule } from '@/lib/queries'
import { isValidSeat, seatRows } from '@/lib/seats'
import { grantBookingAccess, newAccessToken, randomCode } from '@/lib/booking-access'
import { MAX_PASSENGERS, todayInNairobi, formatKES } from '@/lib/format'
import { sendEmail, emailLayout } from '@/lib/email'
import { MAX_ADVANCE_DAYS } from '@/lib/format'
import { getBookingDetail } from '@/lib/queries'
import { bookingPdf } from '@/lib/pdf'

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

const useMongoDB = !!process.env.MONGODB_URI

export async function POST(request: NextRequest) {
  try {
    const body: CreateBookingRequest = await request.json()

    // Validate required fields
    if (!body.scheduleId || !body.travelDate || !body.seatClass || !body.seats.length || !body.passengers.length) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (body.seats.length !== body.passengers.length) {
      return NextResponse.json({ error: 'Seat count must match passenger count' }, { status: 400 })
    }

    if (body.seats.length > MAX_PASSENGERS) {
      return NextResponse.json({ error: `Maximum ${MAX_PASSENGERS} passengers per booking` }, { status: 400 })
    }

    // Validate seats
    for (const seat of body.seats) {
      if (!isValidSeat(seat)) {
        return NextResponse.json({ error: `Invalid seat: ${seat}` }, { status: 400 })
      }
    }

    const schedule = await getSchedule(body.scheduleId)
    if (!schedule) {
      return NextResponse.json({ error: 'Schedule not found' }, { status: 404 })
    }

    if (!schedule.scheduleActive || !schedule.routeActive || !schedule.busActive) {
      return NextResponse.json({ error: 'Schedule is not available' }, { status: 400 })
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

    await connectToDatabase()

    // Check for duplicate seats
    const seatStates = await BookingItem.find({
      scheduleId: body.scheduleId,
      travelDate: body.travelDate,
      seatNumber: { $in: body.seats },
      active: true,
    }).lean()

    if (seatStates.length > 0) {
      const bookedSeats = seatStates.map((s: any) => s.seatNumber)
      return NextResponse.json({ error: `Seats already booked: ${bookedSeats.join(', ')}` }, { status: 409 })
    }

    // Check for blocked seats
    const blockedSeats = await SeatBlock.find({
      scheduleId: body.scheduleId,
      seatNumber: { $in: body.seats },
      $or: [{ travelDate: null }, { travelDate: body.travelDate }],
    }).lean()

    if (blockedSeats.length > 0) {
      const blocked = blockedSeats.map((s: any) => s.seatNumber)
      return NextResponse.json({ error: `Seats are blocked: ${blocked.join(', ')}` }, { status: 409 })
    }

    // Create passenger
    const passenger = await Passenger.create({
      fullName: body.passengers[0].name,
      phone: body.passengers[0].phone,
      email: body.passengers[0].email,
    })

    // Generate booking reference
    const reference = randomCode()
    const farePerPassenger = schedule.fare
    const totalFare = farePerPassenger * body.seats.length

    // Create booking
    const expiresAt = new Date()
    expiresAt.setMinutes(expiresAt.getMinutes() + 30)

    const booking = await Booking.create({
      reference,
      passengerId: passenger._id,
      routeId: schedule.routeId,
      scheduleId: schedule.scheduleId,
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

    // Create booking items
    const bookingItems = await BookingItem.insertMany(
      body.seats.map((seat, i) => ({
        bookingId: booking._id,
        scheduleId: body.scheduleId,
        travelDate: body.travelDate,
        seatNumber: seat,
        passengerName: body.passengers[i].name,
        fare: farePerPassenger,
        active: true,
      }))
    )

    // Grant access
    const token = newAccessToken()
    await grantBookingAccess(reference, token)

    // Send booking notification email with invoice attachment
    try {
      const owner = process.env.BOOKING_RECEIVER_EMAIL
      if (owner) {
        const d = await getBookingDetail(reference)
        if (d) {
          const invoiceBuf = await bookingPdf(d)
          const rows: [string, string][] = [
            ['Booking reference', d.booking.reference],
            ['Passenger', d.passenger.fullName],
            ['Phone', d.passenger.phone],
            ['Email', d.passenger.email],
            ['Route', `${d.originName} to ${d.destinationName}`],
            ['Travel date', body.travelDate],
            ['Departure', schedule.departureTime],
            ['Bus', `${schedule.busName} (${schedule.busCode})`],
            ['Seats', body.seats.join(', ')],
            ['Passenger count', String(body.passengers.length)],
            ['Fare per passenger', formatKES(d.booking.farePerPassenger)],
            ['Total amount', formatKES(d.booking.totalFare)],
            ['Boarding point', body.boardingPoint],
            ['Drop-off point', body.dropoffPoint],
            ['Payment status', d.booking.paymentStatus.toUpperCase()],
          ]
          await sendEmail({
            bookingId: booking._id.toString(),
            type: 'new_booking',
            to: owner,
            subject: `NEW BOOKING: ${reference} ${schedule.originName} to ${schedule.destinationName}`,
            html: emailLayout('New booking received', rows),
            attachments: [
              { filename: `invoice-${reference}.pdf`, content: invoiceBuf },
            ],
          })
        }
      }
    } catch (emailError) {
      console.error('[api/bookings] email error:', emailError)
      // Don't fail the booking if email fails
    }

    return NextResponse.json({
      reference,
      bookingId: booking._id.toString(),
      accessToken: token,
      totalFare,
      expiresAt: booking.expiresAt,
    })
  } catch (error) {
    console.error('[api/bookings]', error)
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 })
  }
}
