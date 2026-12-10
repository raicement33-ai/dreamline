import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { and, eq, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { bookingItems, bookings, passengers, seatBlocks } from '@/lib/db/schema'
import { getSchedule } from '@/lib/queries'
import { isValidSeat, seatRows } from '@/lib/seats'
import { grantBookingAccess, hashToken, newAccessToken, randomCode, tokenMatches } from '@/lib/booking-access'
import { MAX_PASSENGERS, todayInNairobi, formatKES } from '@/lib/format'
import { sendEmail, emailLayout, escapeHtml } from '@/lib/email'
import { MAX_ADVANCE_DAYS } from '@/lib/format'
import { getBookingDetail } from '@/lib/queries'
import { bookingPdf } from '@/lib/pdf'

type CreateBookingRequest = {
  scheduleId: number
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
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (body.seats.length !== body.passengers.length) {
      return NextResponse.json({ error: 'Seat count must match passenger count' }, { status: 400 })
    }

    if (body.seats.length > MAX_PASSENGERS) {
      return NextResponse.json({ error: `Maximum ${MAX_PASSENGERS} passengers allowed` }, { status: 400 })
    }

    // Validate travel date
    const today = todayInNairobi()
    const maxDate = new Date(`${today}T00:00:00Z`)
    maxDate.setUTCDate(maxDate.getUTCDate() + MAX_ADVANCE_DAYS)
    const maxDateStr = maxDate.toISOString().slice(0, 10)

    if (body.travelDate < today || body.travelDate > maxDateStr) {
      return NextResponse.json({ error: 'Invalid travel date' }, { status: 400 })
    }

    // Get schedule details
    const schedule = await getSchedule(body.scheduleId)
    if (!schedule) {
      return NextResponse.json({ error: 'Schedule not found' }, { status: 404 })
    }

    if (schedule.seatClass !== body.seatClass) {
      return NextResponse.json({ error: 'Seat class mismatch' }, { status: 400 })
    }

    // Validate seats
    const layout = schedule.seatLayout
    const seatCount = schedule.seatCount
    for (const seat of body.seats) {
      if (!isValidSeat(seat, seatCount)) {
        return NextResponse.json({ error: `Invalid seat number: ${seat}` }, { status: 400 })
      }
    }

    // Check seat availability in a transaction
    const result = await db.transaction(async (tx) => {
      // Check for blocked seats
      const blocked = await tx
        .select({ seat: seatBlocks.seatNumber })
        .from(seatBlocks)
        .where(
          and(
            eq(seatBlocks.scheduleId, body.scheduleId),
            sql`${seatBlocks.travelDate} IS NULL OR ${seatBlocks.travelDate} = ${body.travelDate}`
          )
        )

      const blockedSet = new Set(blocked.map((b) => b.seat))
      for (const seat of body.seats) {
        if (blockedSet.has(seat)) {
          tx.rollback()
          return { error: `Seat ${seat} is blocked` }
        }
      }

      // Check for already booked seats
      const booked = await tx
        .select({ seat: bookingItems.seatNumber })
        .from(bookingItems)
        .innerJoin(bookings, eq(bookings.id, bookingItems.bookingId))
        .where(
          and(
            eq(bookingItems.scheduleId, body.scheduleId),
            eq(bookingItems.travelDate, body.travelDate),
            eq(bookingItems.active, true),
            sql`${bookings.status} != 'cancelled' AND ${bookings.status} != 'expired'`
          )
        )

      const bookedSet = new Set(booked.map((b) => b.seat))
      for (const seat of body.seats) {
        if (bookedSet.has(seat)) {
          tx.rollback()
          return { error: `Seat ${seat} is already booked` }
        }
      }

      // Create or get passenger
      const mainPassenger = body.passengers[0]
      const [existing] = await tx
        .select()
        .from(passengers)
        .where(eq(passengers.email, mainPassenger.email))
        .limit(1)

      let passengerId: number
      if (existing) {
        passengerId = existing.id
        // Update passenger details if changed
        await tx
          .update(passengers)
          .set({
            fullName: mainPassenger.name,
            phone: mainPassenger.phone,
          })
          .where(eq(passengers.id, existing.id))
      } else {
        const [inserted] = await tx
          .insert(passengers)
          .values({
            fullName: mainPassenger.name,
            phone: mainPassenger.phone,
            email: mainPassenger.email,
          })
          .returning({ id: passengers.id })
        passengerId = inserted.id
      }

      // Generate booking reference
      const reference = `DL${randomCode(8)}`
      const { token, hash } = newAccessToken()

      // Calculate fare
      const farePerPassenger = schedule.fare
      const totalFare = farePerPassenger * body.seats.length

      // Create booking
      const expiresAt = new Date()
      expiresAt.setMinutes(expiresAt.getMinutes() + 30) // 30 minute hold

      const [booking] = await tx
        .insert(bookings)
        .values({
          reference,
          accessTokenHash: hash,
          passengerId,
          scheduleId: body.scheduleId,
          routeId: schedule.routeId,
          travelDate: body.travelDate,
          seatClass: body.seatClass,
          boardingPoint: body.boardingPoint,
          dropoffPoint: body.dropoffPoint,
          passengerCount: body.seats.length,
          farePerPassenger,
          totalFare,
          status: 'pending_payment',
          paymentStatus: 'unpaid',
          expiresAt,
        })
        .returning({ id: bookings.id })

      // Create booking items (seats)
      for (let i = 0; i < body.seats.length; i++) {
        await tx.insert(bookingItems).values({
          bookingId: booking.id,
          scheduleId: body.scheduleId,
          travelDate: body.travelDate,
          seatNumber: body.seats[i],
          passengerName: body.passengers[i].name,
          fare: farePerPassenger,
          active: true,
        })
      }

      return { bookingId: booking.id, reference, token }
    })

    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: 409 })
    }

    // Grant booking access via cookie
    await grantBookingAccess(result.reference)

    // Send booking notification email with invoice attachment
    try {
      const owner = process.env.BOOKING_RECEIVER_EMAIL
      if (owner) {
        const d = await getBookingDetail(result.reference)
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
            bookingId: result.bookingId,
            type: 'new_booking',
            to: owner,
            subject: `NEW BOOKING: ${result.reference} ${schedule.originName} to ${schedule.destinationName}`,
            html: emailLayout('New booking received', rows),
            attachments: [
              { filename: `invoice-${result.reference}.pdf`, content: invoiceBuf },
            ],
          })
        }
      }
    } catch (emailError) {
      console.error('[api/bookings] email error:', emailError)
      // Don't fail the booking if email fails
    }

    return NextResponse.json({
      reference: result.reference,
      token: result.token,
      totalFare: schedule.fare * body.seats.length,
    })
  } catch (error) {
    console.error('[api/bookings]', error)
    return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 })
  }
}
