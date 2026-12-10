import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/db/mongodb'
import { Booking, Passenger } from '@/lib/db/schema-mongodb'
import { hasBookingAccess } from '@/lib/booking-access'

const useMongoDB = !!process.env.MONGODB_URI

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

    if (useMongoDB) {
      await connectToDatabase()
      const booking = await Booking.findOne({ reference })
      if (!booking) {
        return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
      }

      const passenger = await Passenger.findById(booking.passengerId)
      if (!passenger) {
        return NextResponse.json({ error: 'Passenger not found' }, { status: 404 })
      }

      // Verify phone or email matches
      if (phone && passenger.phone !== phone) {
        return NextResponse.json({ error: 'Phone does not match' }, { status: 403 })
      }
      if (email && passenger.email !== email) {
        return NextResponse.json({ error: 'Email does not match' }, { status: 403 })
      }

      // Grant access
      const token = await hasBookingAccess(reference)
      if (!token) {
        // Create access token if it doesn't exist
        const { newAccessToken, grantBookingAccess } = await import('@/lib/booking-access')
        const accessToken = newAccessToken()
        await grantBookingAccess(reference, accessToken)
      }

      return NextResponse.json({
        reference: booking.reference,
        status: booking.status,
        paymentStatus: booking.paymentStatus,
      })
    }

    return NextResponse.json({ error: 'PostgreSQL fallback not implemented - use MongoDB' }, { status: 500 })
  } catch (error) {
    console.error('[api/bookings/[ref]/lookup]', error)
    return NextResponse.json({ error: 'Failed to lookup booking' }, { status: 500 })
  }
}
