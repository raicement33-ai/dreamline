import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/db/mongodb'
import { Payment, Booking, Receipt, Ticket } from '@/lib/db/schema-mongodb'
import { fulfillBookingMongo } from '@/lib/fulfillment'
import { randomCode } from '@/lib/booking-access'

const useMongoDB = !!process.env.MONGODB_URI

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

    if (useMongoDB) {
      await connectToDatabase()

      // Find payment by callback token
      const payment = await Payment.findOne({ callbackToken })
      if (!payment) {
        return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
      }

      // Check if already processed
      if (payment.status === 'paid' || payment.status === 'failed') {
        return NextResponse.json({ message: 'Already processed' })
      }

      const booking = await Booking.findById(payment.bookingId)
      if (!booking) {
        return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
      }

      if (ResultCode === 0) {
        // Successful payment
        const amount = CallbackMetadata.Item.find((item: any) => item.Name === 'Amount')?.Value
        const mpesaReceipt = CallbackMetadata.Item.find((item: any) => item.Name === 'MpesaReceiptNumber')?.Value
        const phoneNumber = CallbackMetadata.Item.find((item: any) => item.Name === 'PhoneNumber')?.Value

        // Verify amount matches
        if (amount !== payment.amount) {
          await Payment.findByIdAndUpdate(payment._id, {
            status: 'failed',
            resultData: body,
          })
          await Booking.findByIdAndUpdate(booking._id, {
            paymentStatus: 'failed',
          })
          return NextResponse.json({ error: 'Amount mismatch' }, { status: 400 })
        }

        // Update payment
        await Payment.findByIdAndUpdate(payment._id, {
          status: 'paid',
          mpesaReceipt,
          resultData: body,
          verifiedAt: new Date(),
        })

        // Update booking
        await Booking.findByIdAndUpdate(booking._id, {
          status: 'paid',
          paymentStatus: 'paid',
        })

        // Generate receipt
        const receiptNumber = `RCPT-${randomCode()}`
        const receipt = await Receipt.create({
          bookingId: booking._id,
          paymentId: payment._id,
          receiptNumber,
          issuedAt: new Date(),
        })

        // Generate ticket
        const ticketNumber = `TKT-${randomCode()}`
        const verificationCode = randomCode()
        const ticket = await Ticket.create({
          bookingId: booking._id,
          ticketNumber,
          verificationCode,
          issuedAt: new Date(),
        })

        // Trigger fulfillment (send emails, etc.)
        try {
          await fulfillBookingMongo(booking.reference)
        } catch (fulfillError) {
          console.error('[api/mpesa/callback] fulfillment error:', fulfillError)
          // Don't fail the callback if fulfillment fails
        }

        return NextResponse.json({ message: 'Payment processed successfully' })
      } else {
        // Failed payment
        await Payment.findByIdAndUpdate(payment._id, {
          status: 'failed',
          resultData: body,
        })
        await Booking.findByIdAndUpdate(booking._id, {
          paymentStatus: 'failed',
        })
        return NextResponse.json({ message: 'Payment failed' })
      }
    }

    return NextResponse.json({ error: 'PostgreSQL fallback not implemented - use MongoDB' }, { status: 500 })
  } catch (error) {
    console.error('[api/mpesa/callback]', error)
    return NextResponse.json({ error: 'Failed to process callback' }, { status: 500 })
  }
}
