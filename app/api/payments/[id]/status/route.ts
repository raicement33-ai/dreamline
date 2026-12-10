import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/db/mongodb'
import { Payment, Booking } from '@/lib/db/schema-mongodb'

const useMongoDB = !!process.env.MONGODB_URI

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const paymentId = params.id

    if (useMongoDB) {
      await connectToDatabase()
      const payment = await Payment.findById(paymentId)
      if (!payment) {
        return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
      }

      const booking = await Booking.findById(payment.bookingId)
      if (!booking) {
        return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
      }

      return NextResponse.json({
        paymentId: payment._id.toString(),
        status: payment.status,
        mpesaReceipt: payment.mpesaReceipt,
        bookingStatus: booking.status,
        paymentStatus: booking.paymentStatus,
      })
    }

    return NextResponse.json({ error: 'PostgreSQL fallback not implemented - use MongoDB' }, { status: 500 })
  } catch (error) {
    console.error('[api/payments/[id]/status]', error)
    return NextResponse.json({ error: 'Failed to get payment status' }, { status: 500 })
  }
}
