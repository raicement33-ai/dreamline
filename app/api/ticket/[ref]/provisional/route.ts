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

    const pdf = await provisionalTicketPdf(booking)

    return new NextResponse(pdf, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="provisional-ticket-${reference}.pdf"`,
      },
    })
  } catch (error) {
    console.error('[api/ticket/[ref]/provisional]', error)
    return NextResponse.json({ error: 'Failed to generate provisional ticket' }, { status: 500 })
  }
}
