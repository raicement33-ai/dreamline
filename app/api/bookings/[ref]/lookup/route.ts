import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { eq, or } from 'drizzle-orm'
import { db } from '@/lib/db'
import { bookings, passengers } from '@/lib/db/schema'
import { getBookingDetail } from '@/lib/queries'
import { hasBookingAccess } from '@/lib/booking-access'

export async function POST(
  request: NextRequest,
  { params }: { params: { ref: string } }
) {
  try {
    const reference = params.ref.toUpperCase()
    const body = await request.json()
    const { phone, email } = body

    if (!phone && !email) {
      return NextResponse.json({ error: 'Phone or email required' }, { status: 400 })
    }

    // Get booking details
    const booking = await getBookingDetail(reference)
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    // Verify phone or email matches
    const phoneMatch = phone && booking.passenger.phone === phone
    const emailMatch = email && booking.passenger.email.toLowerCase() === email.toLowerCase()

    if (!phoneMatch && !emailMatch) {
      return NextResponse.json({ error: 'Phone or email does not match booking' }, { status: 403 })
    }

    // Grant access if verification succeeds
    await hasBookingAccess(reference)

    return NextResponse.json({
      reference: booking.booking.reference,
      status: booking.booking.status,
      paymentStatus: booking.booking.paymentStatus,
      passenger: {
        name: booking.passenger.fullName,
        phone: booking.passenger.phone,
        email: booking.passenger.email,
      },
      route: {
        origin: booking.originName,
        destination: booking.destinationName,
      },
      travelDate: booking.booking.travelDate,
      departureTime: booking.departureTime,
      busName: booking.busName,
      seats: booking.items.map((i) => i.seatNumber),
      totalFare: booking.booking.totalFare,
      boardingPoint: booking.booking.boardingPoint,
      dropoffPoint: booking.booking.dropoffPoint,
      hasReceipt: !!booking.receipt,
      hasTicket: !!booking.ticket,
    })
  } catch (error) {
    console.error('[api/bookings/[ref]/lookup]', error)
    return NextResponse.json({ error: 'Failed to lookup booking' }, { status: 500 })
  }
}
