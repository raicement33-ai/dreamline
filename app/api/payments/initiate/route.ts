import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/db/mongodb'
import { Booking, Payment } from '@/lib/db/schema-mongodb'
import { newAccessToken } from '@/lib/booking-access'
import { stkPush } from '@/lib/mpesa'

const useMongoDB = !!process.env.MONGODB_URI

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { bookingId, amount, phone } = body

    if (!bookingId || !amount || !phone) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (useMongoDB) {
      await connectToDatabase()
      const booking = await Booking.findById(bookingId)
      if (!booking) {
        return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
      }

      if (booking.status !== 'pending_payment') {
        return NextResponse.json({ error: 'Booking is not pending payment' }, { status: 400 })
      }

      // Normalize phone number
      const normalizedPhone = phone.replace(/^0/, '254').replace(/\+/g, '').replace(/[^0-9]/g, '')
      if (!normalizedPhone.startsWith('254')) {
        return NextResponse.json({ error: 'Invalid phone number' }, { status: 400 })
      }

      // Generate callback token
      const callbackToken = newAccessToken()

      // Create payment record
      const payment = await Payment.create({
        bookingId: booking._id,
        amount,
        currency: 'KES',
        method: 'mpesa',
        status: 'pending',
        mpesaPhoneNumber: normalizedPhone,
        callbackToken,
      })

      // Update booking status
      await Booking.findByIdAndUpdate(bookingId, {
        paymentStatus: 'processing',
      })

      // Initiate M-Pesa payment
      try {
        const mpesaResult = await stkPush({
          amount,
          phone: normalizedPhone,
          reference: booking.reference,
          callbackToken,
        })

        await Payment.findByIdAndUpdate(payment._id, {
          mpesaRequestId: mpesaResult.merchantRequestId,
          status: 'processing',
        })

        return NextResponse.json({
          paymentId: payment._id.toString(),
          status: 'processing',
          mpesaRequestId: mpesaResult.merchantRequestId,
        })
      } catch (mpesaError) {
        console.error('[api/payments/initiate] M-Pesa error:', mpesaError)
        await Payment.findByIdAndUpdate(payment._id, {
          status: 'failed',
        })
        await Booking.findByIdAndUpdate(bookingId, {
          paymentStatus: 'failed',
        })
        return NextResponse.json({ error: 'Failed to initiate M-Pesa payment' }, { status: 500 })
      }
    }

    // PostgreSQL fallback (original code)
    // ... existing PostgreSQL code here if needed
    return NextResponse.json({ error: 'PostgreSQL fallback not implemented - use MongoDB' }, { status: 500 })
  } catch (error) {
    console.error('[api/payments/initiate]', error)
    return NextResponse.json({ error: 'Failed to initiate payment' }, { status: 500 })
  }
}
