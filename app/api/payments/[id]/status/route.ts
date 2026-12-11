import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { bookingStore } from '@/app/api/bookings/route'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const paymentId = params.id

    // Find booking by paymentId
    let booking = null
    for (const [, b] of bookingStore.entries()) {
      if (b.payment && b.payment.id === paymentId) {
        booking = b
        break
      }
    }

    if (!booking) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    return NextResponse.json({
      paymentId: booking.payment.id,
      status: booking.payment.status,
      mpesaReceipt: booking.payment.mpesaReceipt,
      bookingStatus: booking.status,
      paymentStatus: booking.paymentStatus,
    })
  } catch (error) {
    console.error('[api/payments/[id]/status]', error)
    return NextResponse.json({ error: 'Failed to get payment status' }, { status: 500 })
  }
}
