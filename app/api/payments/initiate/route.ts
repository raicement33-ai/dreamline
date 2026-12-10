import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { bookings, payments } from '@/lib/db/schema'
import { stkPush, mpesaConfigured } from '@/lib/mpesa'
import { getBookingDetail } from '@/lib/queries'
import { randomCode } from '@/lib/booking-access'

type InitiatePaymentRequest = {
  reference: string
  phone: string
  accessToken: string
}

export async function POST(request: NextRequest) {
  try {
    const body: InitiatePaymentRequest = await request.json()

    if (!body.reference || !body.phone || !body.accessToken) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Get booking details
    const booking = await getBookingDetail(body.reference)
    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    // Check if booking is in a payable state
    if (booking.booking.status !== 'pending_payment' && booking.booking.status !== 'expired') {
      return NextResponse.json(
        { error: `Booking is ${booking.booking.status}, payment not allowed` },
        { status: 400 }
      )
    }

    // Check if M-Pesa is configured
    if (!mpesaConfigured()) {
      return NextResponse.json(
        { error: 'M-Pesa payment is not configured. Please contact support.' },
        { status: 503 }
      )
    }

    // Check for existing initiated payment
    const [existingPayment] = await db
      .select()
      .from(payments)
      .where(eq(payments.bookingId, booking.booking.id))
      .orderBy(payments.createdAt)
      .limit(1)

    // If there's a recent payment, check its status
    if (existingPayment && existingPayment.status === 'initiated') {
      // Payment already initiated, return the checkout request ID
      return NextResponse.json({
        paymentId: existingPayment.id,
        checkoutRequestId: existingPayment.checkoutRequestId,
        status: 'initiated',
      })
    }

    // Generate callback token
    const callbackToken = randomCode(16)

    // Create payment record
    const [payment] = await db
      .insert(payments)
      .values({
        bookingId: booking.booking.id,
        method: 'mpesa',
        amount: booking.booking.totalFare,
        phone: body.phone,
        callbackToken,
        status: 'initiated',
      })
      .returning({ id: payments.id })

    // Update booking status
    await db
      .update(bookings)
      .set({ status: 'pending_payment', paymentStatus: 'processing', updatedAt: new Date() })
      .where(eq(bookings.id, booking.booking.id))

    // Initiate STK Push
    try {
      const stkResult = await stkPush({
        amount: booking.booking.totalFare,
        phone: body.phone,
        reference: body.reference,
        callbackToken,
      })

      // Update payment with M-Pesa response
      await db
        .update(payments)
        .set({
          merchantRequestId: stkResult.merchantRequestId,
          checkoutRequestId: stkResult.checkoutRequestId,
          status: 'pending',
        })
        .where(eq(payments.id, payment.id))

      return NextResponse.json({
        paymentId: payment.id,
        checkoutRequestId: stkResult.checkoutRequestId,
        status: 'pending',
      })
    } catch (stkError) {
      console.error('[api/payments/initiate] STK push error:', stkError)

      // Mark payment as failed
      await db
        .update(payments)
        .set({
          status: 'failed',
          resultDesc: stkError instanceof Error ? stkError.message : 'STK push failed',
        })
        .where(eq(payments.id, payment.id))

      // Reset booking payment status
      await db
        .update(bookings)
        .set({ paymentStatus: 'unpaid', updatedAt: new Date() })
        .where(eq(bookings.id, booking.booking.id))

      return NextResponse.json(
        { error: stkError instanceof Error ? stkError.message : 'Failed to initiate M-Pesa payment' },
        { status: 500 }
      )
    }
  } catch (error) {
    console.error('[api/payments/initiate]', error)
    return NextResponse.json({ error: 'Failed to initiate payment' }, { status: 500 })
  }
}
