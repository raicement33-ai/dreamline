import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { getBookingDetail } from '@/lib/queries'
import { grantBookingAccess, newAccessToken } from '@/lib/booking-access'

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

    const bookingDetail = await getBookingDetail(reference)
    if (!bookingDetail) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    // Verify phone or email matches
    if (phone && bookingDetail.passenger.phone !== phone) {
      return NextResponse.json({ error: 'Phone does not match' }, { status: 403 })
    }
    if (email && bookingDetail.passenger.email !== email) {
      return NextResponse.json({ error: 'Email does not match' }, { status: 403 })
    }

    // Grant access
    const token = newAccessToken()
    await grantBookingAccess(reference, token)

    return NextResponse.json({
      reference: bookingDetail.booking.reference,
      status: bookingDetail.booking.status,
      paymentStatus: bookingDetail.booking.paymentStatus,
      accessToken: token,
    })
  } catch (error) {
    console.error('[api/bookings/[ref]/lookup]', error)
    return NextResponse.json({ error: 'Failed to lookup booking' }, { status: 500 })
  }
}
