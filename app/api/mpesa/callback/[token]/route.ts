import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { payments } from '@/lib/db/schema'
import { applyVerifiedPayment, markPaymentFailed } from '@/lib/fulfillment'

export async function POST(
  request: NextRequest,
  { params }: { params: { token: string } }
) {
  try {
    const callbackToken = params.token
    const body = await request.json()

    // Find payment by callback token
    const [payment] = await db
      .select()
      .from(payments)
      .where(eq(payments.callbackToken, callbackToken))
      .limit(1)

    if (!payment) {
      console.error('[api/mpesa/callback] Payment not found for token:', callbackToken)
      return NextResponse.json({ ResultCode: 1, ResultDesc: 'Payment not found' }, { status: 404 })
    }

    // Extract M-Pesa callback data
    const stkCallback = body?.Body?.stkCallback
    if (!stkCallback) {
      console.error('[api/mpesa/callback] Invalid callback format')
      return NextResponse.json({ ResultCode: 1, ResultDesc: 'Invalid callback format' }, { status: 400 })
    }

    const resultCode = String(stkCallback.ResultCode)
    const resultDesc = stkCallback.ResultDesc
    const merchantRequestId = stkCallback.MerchantRequestID
    const checkoutRequestId = stkCallback.CheckoutRequestID

    // Update payment with callback data
    await db
      .update(payments)
      .set({
        merchantRequestId,
        checkoutRequestId,
        resultCode,
        resultDesc,
        rawCallback: body,
      })
      .where(eq(payments.id, payment.id))

    // Handle payment result
    if (resultCode === '0') {
      // Success - extract payment details
      const callbackMetadata = stkCallback.CallbackMetadata?.Item || []
      const amountItem = callbackMetadata.find((item: any) => item.Name === 'Amount')
      const mpesaReceiptItem = callbackMetadata.find((item: any) => item.Name === 'M-Pesa Receipt Number')
      const phoneItem = callbackMetadata.find((item: any) => item.Name === 'PhoneNumber')

      const amount = amountItem?.Value ? Number(amountItem.Value) : 0
      const mpesaReceipt = mpesaReceiptItem?.Value || null

      // Apply verified payment
      const outcome = await applyVerifiedPayment({
        paymentId: payment.id,
        amount,
        mpesaReceipt,
        verifiedBy: 'mpesa_callback',
        raw: body,
      })

      console.log('[api/mpesa/callback] Payment outcome:', outcome)

      return NextResponse.json({ ResultCode: 0, ResultDesc: 'Payment processed successfully' })
    } else {
      // Payment failed or cancelled
      await markPaymentFailed(payment.id, resultCode, resultDesc || 'Payment failed', body)

      console.error('[api/mpesa/callback] Payment failed:', resultCode, resultDesc)

      return NextResponse.json({ ResultCode: 0, ResultDesc: 'Failure recorded' })
    }
  } catch (error) {
    console.error('[api/mpesa/callback]', error)
    // Still return 200 to M-Pesa to avoid retries
    return NextResponse.json({ ResultCode: 0, ResultDesc: 'Error logged' })
  }
}
