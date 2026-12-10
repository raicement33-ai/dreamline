import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { payments } from '@/lib/db/schema'
import { stkQuery } from '@/lib/mpesa'
import { getBookingDetail } from '@/lib/queries'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const paymentId = Number(params.id)

    const [payment] = await db
      .select()
      .from(payments)
      .where(eq(payments.id, paymentId))
      .limit(1)

    if (!payment) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    // If payment is still pending, query M-Pesa for status
    if (payment.status === 'pending' && payment.checkoutRequestId) {
      try {
        const queryResult = await stkQuery(payment.checkoutRequestId)

        if (queryResult.state === 'paid') {
          // Payment confirmed by query, update records
          // This will be handled by the callback as well, but we update here for immediate feedback
          return NextResponse.json({
            status: 'paid',
            resultCode: queryResult.code,
            resultDesc: queryResult.desc,
          })
        } else if (queryResult.state === 'failed') {
          return NextResponse.json({
            status: 'failed',
            resultCode: queryResult.code,
            resultDesc: queryResult.desc,
          })
        }

        // Still processing
        return NextResponse.json({
          status: payment.status,
          checkoutRequestId: payment.checkoutRequestId,
        })
      } catch (queryError) {
        console.error('[api/payments/[id]/status] query error:', queryError)
        // Return current status if query fails
        return NextResponse.json({
          status: payment.status,
          checkoutRequestId: payment.checkoutRequestId,
        })
      }
    }

    // Return current status
    return NextResponse.json({
      status: payment.status,
      resultCode: payment.resultCode,
      resultDesc: payment.resultDesc,
      mpesaReceipt: payment.mpesaReceipt,
    })
  } catch (error) {
    console.error('[api/payments/[id]/status]', error)
    return NextResponse.json({ error: 'Failed to fetch payment status' }, { status: 500 })
  }
}
