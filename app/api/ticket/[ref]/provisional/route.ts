import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { getBookingDetail } from '@/lib/queries'
import { provisionalTicketPdf } from '@/lib/pdf'
import { hasBookingAccess } from '@/lib/booking-access'

export async function GET(
  request: NextRequest,
  { params }: { params: { ref: string } }
) {
  try {
    const reference = params.ref.toUpperCase()
    console.log('[api/ticket/[ref]/provisional] Request for reference:', reference)

    // Check access
    const hasAccess = await hasBookingAccess(reference)
    if (!hasAccess) {
      console.log('[api/ticket/[ref]/provisional] Access denied for reference:', reference)
      return NextResponse.json({ error: 'Access denied' }, { status: 403 })
    }

    const booking = await getBookingDetail(reference)
    if (!booking) {
      console.log('[api/ticket/[ref]/provisional] Booking not found for reference:', reference)
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    // Provisional ticket available for unpaid bookings
    if (booking.booking.status === 'paid') {
      console.log('[api/ticket/[ref]/provisional] Booking already paid, status:', booking.booking.status)
      return NextResponse.json(
        { error: 'This booking is already paid. Please download the official ticket.' },
        { status: 403 }
      )
    }

    console.log('[api/ticket/[ref]/provisional] Generating provisional ticket PDF for booking:', booking.booking.reference)
    const pdf = await provisionalTicketPdf(booking)
    console.log('[api/ticket/[ref]/provisional] Provisional ticket PDF generated successfully, size:', pdf.length, 'bytes')

    return new NextResponse(pdf, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="provisional-ticket-${reference}.pdf"`,
      },
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('[api/ticket/[ref]/provisional] Error:', errorMessage, error)
    return NextResponse.json({ error: 'Failed to generate provisional ticket', details: errorMessage }, { status: 500 })
  }
}
