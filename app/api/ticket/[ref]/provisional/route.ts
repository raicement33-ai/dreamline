import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { getBookingDetail } from '@/lib/queries'
import { hasBookingAccess } from '@/lib/booking-access'

export async function GET(
  request: NextRequest,
  { params }: { params: { ref: string } }
) {
  try {
    const reference = params.ref.toUpperCase()

    // Check access
    const hasAccess = await hasBookingAccess(reference)
    if (!hasAccess) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    const booking = await getBookingDetail(reference)
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    // Provisional ticket available for unpaid bookings
    if (booking.booking.status === 'paid') {
      return NextResponse.json(
        { error: 'This booking is already paid. Please download the official ticket.' },
        { status: 403 }
      )
    }

    // Return booking details as JSON instead of PDF (PDF generation disabled)
    return NextResponse.json({
      reference: booking.booking.reference,
      passenger: booking.passenger,
      originName: booking.originName,
      destinationName: booking.destinationName,
      departureTime: booking.departureTime,
      busName: booking.busName,
      seats: booking.items.map(i => i.seatNumber),
      totalFare: booking.booking.totalFare,
      paymentStatus: booking.booking.paymentStatus,
      message: 'PDF generation temporarily disabled. All booking details are preserved.',
    })
  } catch (error) {
    console.error('[api/ticket/[ref]/provisional]', error)
    return NextResponse.json({ error: 'Failed to fetch provisional ticket' }, { status: 500 })
  }
}
