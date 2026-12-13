import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { getBookingDetail } from '@/lib/queries'
import { ticketPdf } from '@/lib/pdf'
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

    // Ticket only available for paid bookings
    if (booking.booking.status !== 'paid' || !booking.ticket) {
      return NextResponse.json(
        { error: 'This booking is not paid. Download the provisional ticket instead.' },
        { status: 403 }
      )
    }

    const pdf = await ticketPdf(booking)

    return new NextResponse(pdf, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="ticket-${reference}.pdf"`,
      },
    })
  } catch (error) {
    console.error('[api/ticket/[ref]]', error)
    return NextResponse.json({ error: 'Failed to generate ticket' }, { status: 500 })
  }
}
