import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { getBookingDetail } from '@/lib/queries-mongodb'
import { getBookingDetail as getBookingDetailMemory } from '@/lib/queries'
import { bookingPdf } from '@/lib/pdf'
import { hasBookingAccess } from '@/lib/booking-access'

export async function GET(
  request: NextRequest,
  { params }: { params: { ref: string } }
) {
  try {
    const reference = (params.ref || '').toUpperCase()
    console.log('[api/receipt/[ref]] Request for reference:', reference)

    // Use MongoDB if configured, otherwise in-memory
    const useMongoDb = process.env.MONGODB_URI || process.env.DATABASE_URL
    const booking = useMongoDb 
      ? await getBookingDetail(reference)
      : await getBookingDetailMemory(reference)
    
    if (!booking) {
      console.log('[api/receipt/[ref]] Booking not found for reference:', reference, 'useMongoDb:', !!useMongoDb)
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    // Check access - allow if cookie is present OR if booking is recent (within 1 hour)
    const hasAccess = await hasBookingAccess(reference)
    const bookingAge = Date.now() - new Date(booking.booking.createdAt).getTime()
    const isRecentBooking = bookingAge < 60 * 60 * 1000 // 1 hour

    if (!hasAccess && !isRecentBooking) {
      console.log('[api/receipt/[ref]] Access denied for reference:', reference, 'hasAccess:', hasAccess, 'isRecentBooking:', isRecentBooking)
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    console.log('[api/receipt/[ref]] Generating PDF for booking:', booking.booking.reference)
    const pdf = await bookingPdf(booking)
    console.log('[api/receipt/[ref]] PDF generated successfully, size:', pdf.length, 'bytes')

    return new NextResponse(pdf, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="receipt-${reference}.pdf"`,
      },
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('[api/receipt/[ref]] Error:', errorMessage, error)
    return NextResponse.json({ error: 'Failed to generate receipt', details: errorMessage }, { status: 500 })
  }
}
