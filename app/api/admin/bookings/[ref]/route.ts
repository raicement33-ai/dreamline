import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { bookings, passengers, payments, emailNotifications } from '@/lib/db/schema'
import { getBookingDetail } from '@/lib/queries'
import { requireAdmin } from '@/lib/admin'

export async function GET(
  request: NextRequest,
  { params }: { params: { ref: string } }
) {
  try {
    await requireAdmin()

    const reference = params.ref.toUpperCase()
    const booking = await getBookingDetail(reference)

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    return NextResponse.json(booking)
  } catch (error) {
    console.error('[api/admin/bookings/[ref]]', error)
    return NextResponse.json({ error: 'Failed to fetch booking' }, { status: 500 })
  }
}
