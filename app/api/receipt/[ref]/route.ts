import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { getBookingDetail } from '@/lib/queries'
import { bookingPdf } from '@/lib/pdf'
import { hasBookingAccess } from '@/lib/booking-access'

export async function GET(
  request: NextRequest,
  { params }: { params: { ref: string } }
) {
  try {
    const reference = params.ref.toUpperCase()
    console.log('[api/receipt/[ref]] Request for reference:', reference)

    // Check access
    const hasAccess = await hasBookingAccess(reference)
    if (!hasAccess) {
      console.log('[api/receipt/[ref]] Access denied for reference:', reference)
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    const booking = await getBookingDetail(reference)
    if (!booking) {
      console.log('[api/receipt/[ref]] Booking not found for reference:', reference)
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    console.log('[api/receipt/[ref]] Generating PDF for booking:', booking.booking.reference)
    const pdf = await bookingPdf(booking)
    console.log('[api/receipt/[ref]] PDF generated successfully, size:', pdf.length, 'bytes')

    return new NextResponse(pdf, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="invoice-${reference}.pdf"`,
      },
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('[api/receipt/[ref]] Error:', errorMessage, error)
    return NextResponse.json({ error: 'Failed to generate receipt', details: errorMessage }, { status: 500 })
  }
}
