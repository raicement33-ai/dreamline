import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { getBookingDetail } from '@/lib/queries'
import { newAccessToken } from '@/lib/booking-access'
import { stkPush } from '@/lib/mpesa'
import { bookingStore } from '@/app/api/bookings/route'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { bookingId, amount, phone, accessToken } = body

    if (!bookingId || !amount || !phone) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Find booking by bookingId
    let booking = null
    for (const [, b] of bookingStore.entries()) {
      if (b.id === bookingId) {
        booking = b
        break
      }
    }

    if (!booking) {
      return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
    }

    if (booking.status !== 'pending_payment') {
      return NextResponse.json({ error: 'Booking is not pending payment' }, { status: 400 })
    }

    // Validate amount matches the booking's total fare
    if (amount !== booking.totalFare) {
      console.error('[api/payments/initiate] Amount mismatch:', { expected: booking.totalFare, received: amount, bookingId })
      return NextResponse.json({ error: 'Invalid payment amount', details: { expected: booking.totalFare, received: amount } }, { status: 400 })
    }

    // Normalize phone number
    const normalizedPhone = phone.replace(/^0/, '254').replace(/\+/g, '').replace(/[^0-9]/g, '')
    if (!normalizedPhone.startsWith('254')) {
      return NextResponse.json({ error: 'Invalid phone number' }, { status: 400 })
    }

    // Generate callback token
    const callbackToken = newAccessToken()

    // Create payment record
    const paymentId = `payment-${Date.now()}`
    const payment = {
      id: paymentId,
      bookingId: booking.id,
      amount,
      currency: 'KES',
      method: 'mpesa',
      status: 'pending',
      mpesaPhoneNumber: normalizedPhone,
      callbackToken,
      createdAt: new Date(),
    }

    // Store payment in booking
    booking.payment = payment
    booking.paymentStatus = 'processing'
    bookingStore.set(booking.reference, booking)

    // Initiate M-Pesa payment
    try {
      const mpesaResult = await stkPush({
        amount,
        phone: normalizedPhone,
        reference: booking.reference,
        callbackToken,
      })

      payment.mpesaRequestId = mpesaResult.merchantRequestId
      payment.status = 'processing'
      booking.payment = payment
      bookingStore.set(booking.reference, booking)

      return NextResponse.json({
        paymentId,
        status: 'processing',
        mpesaRequestId: mpesaResult.merchantRequestId,
      })
    } catch (mpesaError) {
      console.error('[api/payments/initiate] M-Pesa error:', mpesaError)
      payment.status = 'failed'
      booking.payment = payment
      booking.paymentStatus = 'failed'
      bookingStore.set(booking.reference, booking)
      return NextResponse.json({ error: 'Failed to initiate M-Pesa payment' }, { status: 500 })
    }
  } catch (error) {
    console.error('[api/payments/initiate]', error)
    return NextResponse.json({ error: 'Failed to initiate payment' }, { status: 500 })
  }
}
