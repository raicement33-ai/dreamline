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

    // Check access
    const hasAccess = await hasBookingAccess(reference)
    if (!hasAccess) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    const booking = await getBookingDetail(reference)
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    const pdf = await bookingPdf(booking)

    return new NextResponse(pdf, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="invoice-${reference}.pdf"`,
      },
    })
  } catch (error) {
    console.error('[api/receipt/[ref]]', error)
    return NextResponse.json({ error: 'Failed to generate receipt' }, { status: 500 })
  }
}
