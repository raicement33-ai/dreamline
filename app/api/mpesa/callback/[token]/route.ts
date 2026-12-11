import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { bookingStore } from '@/app/api/bookings/route'
import { randomCode } from '@/lib/booking-access'

export async function POST(
  request: NextRequest,
  { params }: { params: { token: string } }
) {
  try {
    const callbackToken = params.token
    const body = await request.json()

    // Safaricom callback structure
    const { Body } = body
    const { stkCallback } = Body
    const { MerchantRequestID, ResultCode, ResultDesc, CallbackMetadata } = stkCallback

    // Find payment by callback token
    let booking = null
    for (const [, b] of bookingStore.entries()) {
      if (b.payment && b.payment.callbackToken === callbackToken) {
        booking = b
        break
      }
    }

    if (!booking) {
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    // Check if already processed
    if (booking.paymentStatus === 'paid' || booking.paymentStatus === 'failed') {
      return NextResponse.json({ message: 'Already processed' })
    }

    if (ResultCode === 0) {
      // Successful payment
      const amount = CallbackMetadata.Item.find((item: any) => item.Name === 'Amount')?.Value
      const mpesaReceipt = CallbackMetadata.Item.find((item: any) => item.Name === 'MpesaReceiptNumber')?.Value
      const phoneNumber = CallbackMetadata.Item.find((item: any) => item.Name === 'PhoneNumber')?.Value

      // Verify amount matches
      if (amount !== booking.payment.amount) {
        booking.payment.status = 'failed'
        booking.payment.resultData = body
        booking.paymentStatus = 'failed'
        bookingStore.set(booking.reference, booking)
        return NextResponse.json({ error: 'Amount mismatch' }, { status: 400 })
      }

      // Update payment
      booking.payment.status = 'paid'
      booking.payment.mpesaReceipt = mpesaReceipt
      booking.payment.resultData = body
      booking.payment.verifiedAt = new Date()

      // Update booking
      booking.status = 'paid'
      booking.paymentStatus = 'paid'

      // Generate receipt
      const receiptNumber = `RCPT-${randomCode()}`
      booking.receipt = {
        id: `receipt-${Date.now()}`,
        bookingId: booking.id,
        paymentId: booking.payment.id,
        receiptNumber,
        issuedAt: new Date(),
      }

      // Generate ticket
      const ticketNumber = `TKT-${randomCode()}`
      const verificationCode = randomCode()
      booking.ticket = {
        id: `ticket-${Date.now()}`,
        bookingId: booking.id,
        ticketNumber,
        verificationCode,
        issuedAt: new Date(),
      }

      booking.paidPayment = booking.payment
      bookingStore.set(booking.reference, booking)

      // TODO: Trigger fulfillment (send emails, etc.)
      // try {
      //   await fulfillBooking(booking.reference)
      // } catch (fulfillError) {
      //   console.error('[api/mpesa/callback] fulfillment error:', fulfillError)
      // }

      return NextResponse.json({ message: 'Payment processed successfully' })
    } else {
      // Failed payment
      booking.payment.status = 'failed'
      booking.payment.resultData = body
      booking.paymentStatus = 'failed'
      bookingStore.set(booking.reference, booking)
      return NextResponse.json({ message: 'Payment failed' })
    }
  } catch (error) {
    console.error('[api/mpesa/callback]', error)
    return NextResponse.json({ error: 'Failed to process callback' }, { status: 500 })
  }
}
