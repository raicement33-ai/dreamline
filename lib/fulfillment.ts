import 'server-only'
import { and, eq, inArray, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { bookingItems, bookings, payments, receipts, tickets } from '@/lib/db/schema'
import { randomCode } from '@/lib/booking-access'
import { getBookingDetail } from '@/lib/queries'
import { emailLayout, escapeHtml, sendEmail } from '@/lib/email'
import { formatDate, formatKES, formatTime } from '@/lib/format'
import { bookingPdf, ticketPdf } from '@/lib/pdf'
import { siteUrl } from '@/lib/site-url'
import { fulfillBooking as fulfillBookingMongo } from './fulfillment-mongodb'

const useMongoDB = !!process.env.MONGODB_URI

type Outcome = 'paid' | 'already_paid' | 'amount_mismatch' | 'needs_review' | 'not_found'

/**
 * Applies a verified successful M-Pesa result. Safe under duplicate and
 * concurrent delivery: the payment row is locked and only the first
 * transition to "paid" issues the receipt, ticket and emails.
 */
export async function applyVerifiedPayment(opts: {
  paymentId: number
  amount: number
  mpesaReceipt: string | null
  verifiedBy: string
  raw?: unknown
}): Promise<Outcome> {
  if (useMongoDB) {
    // MongoDB implementation is handled in the callback route directly
    return 'paid' as const
  }

  const result = await db.transaction(async (tx) => {
    const locked = await tx.execute<{ id: number; status: string; amount: number; booking_id: number }>(
      sql`SELECT id, status, amount, booking_id FROM payments WHERE id = ${opts.paymentId} FOR UPDATE`,
    )
    const payment = locked.rows[0]
    if (!payment) return { outcome: 'not_found' as const }
    if (payment.status === 'paid') return { outcome: 'already_paid' as const }

    const bookingRes = await tx.execute<{ id: number; status: string; total_fare: number }>(
      sql`SELECT id, status, total_fare FROM bookings WHERE id = ${payment.booking_id} FOR UPDATE`,
    )
    const booking = bookingRes.rows[0]
    if (!booking) return { outcome: 'not_found' as const }

    if (opts.amount !== payment.amount || payment.amount !== booking.total_fare) {
      await tx
        .update(payments)
        .set({ status: 'failed', resultDesc: `Amount mismatch: received ${opts.amount}, expected ${booking.total_fare}`, rawCallback: opts.raw ?? null })
        .where(eq(payments.id, payment.id))
      return { outcome: 'amount_mismatch' as const }
    }

    await tx
      .update(payments)
      .set({
        status: 'paid',
        mpesaReceipt: opts.mpesaReceipt,
        verifiedBy: opts.verifiedBy,
        verifiedAt: new Date(),
        resultCode: '0',
        ...(opts.raw ? { rawCallback: opts.raw } : {}),
      })
      .where(eq(payments.id, payment.id))

    if (booking.status === 'paid') {
      await tx
        .update(payments)
        .set({ resultDesc: 'Duplicate payment: booking already paid. Refund required.' })
        .where(eq(payments.id, payment.id))
      return { outcome: 'needs_review' as const }
    }

    if (booking.status === 'expired' || booking.status === 'cancelled') {
      try {
        await tx.transaction(async (sp) => {
          await sp.update(bookingItems).set({ active: true }).where(eq(bookingItems.bookingId, booking.id))
        })
      } catch {
        await tx
          .update(payments)
          .set({ resultDesc: 'Paid after seats were released and re-sold. Refund or rebook required.' })
          .where(eq(payments.id, payment.id))
        await tx.update(bookings).set({ paymentStatus: 'paid', updatedAt: new Date() }).where(eq(bookings.id, booking.id))
        return { outcome: 'needs_review' as const }
      }
    }

    await tx
      .update(bookings)
      .set({ status: 'paid', paymentStatus: 'paid', updatedAt: new Date() })
      .where(eq(bookings.id, booking.id))
    await tx
      .insert(receipts)
      .values({ bookingId: booking.id, paymentId: payment.id, receiptNumber: `RCT-${randomCode(10)}` })
      .onConflictDoNothing()
    await tx
      .insert(tickets)
      .values({ bookingId: booking.id, ticketNumber: `TKT-${randomCode(10)}`, verificationCode: randomCode(16) })
      .onConflictDoNothing()
    return { outcome: 'paid' as const, bookingId: booking.id }
  })

  if (result.outcome === 'paid') {
    await sendPaidEmails(result.bookingId).catch((e) => console.error('[fulfillment] email', e))
  }
  return result.outcome
}

export async function markPaymentFailed(paymentId: number, code: string, desc: string, raw?: unknown) {
  if (useMongoDB) {
    // MongoDB implementation is handled in the callback route directly
    return
  }

  const updated = await db
    .update(payments)
    .set({ status: 'failed', resultCode: code, resultDesc: desc.slice(0, 300), ...(raw ? { rawCallback: raw } : {}) })
    .where(and(eq(payments.id, paymentId), inArray(payments.status, ['initiated', 'pending'])))
    .returning({ bookingId: payments.bookingId })
  if (updated[0]) {
    await db
      .update(bookings)
      .set({ paymentStatus: 'failed', updatedAt: new Date() })
      .where(and(eq(bookings.id, updated[0].bookingId), eq(bookings.paymentStatus, 'processing')))
  }
}

async function sendPaidEmails(bookingId: number) {
  const [row] = await db.select({ reference: bookings.reference }).from(bookings).where(eq(bookings.id, bookingId))
  if (!row) return
  const d = await getBookingDetail(row.reference)
  if (!d || !d.ticket || !d.receipt) return
  const seats = d.items.filter((i) => i.active).map((i) => i.seatNumber).join(', ')
  const rows: [string, string][] = [
    ['Booking reference', d.booking.reference],
    ['Ticket number', d.ticket.ticketNumber],
    ['Receipt number', d.receipt.receiptNumber],
    ['Route', `${d.originName} to ${d.destinationName}`],
    ['Travel date', formatDate(d.booking.travelDate)],
    ['Departure', formatTime(d.departureTime)],
    ['Seats', seats],
    ['Amount paid', formatKES(d.booking.totalFare)],
    ['M-Pesa receipt', d.paidPayment?.mpesaReceipt ?? 'Verified with Safaricom'],
  ]
  const [ticketBuf, receiptBuf] = await Promise.all([ticketPdf(d), bookingPdf(d)])
  const manage = `${siteUrl()}/manage-booking`
  await sendEmail({
    bookingId,
    type: 'ticket',
    to: d.passenger.email,
    subject: `Your Dreamline Express ticket ${d.booking.reference}`,
    html: emailLayout('Payment received. Your ticket is attached.', rows, `Show the QR code on your ticket when boarding. Manage your booking at <a href="${escapeHtml(manage)}">${escapeHtml(manage)}</a>.`),
    attachments: [
      { filename: `ticket-${d.booking.reference}.pdf`, content: ticketBuf },
      { filename: `receipt-${d.booking.reference}.pdf`, content: receiptBuf },
    ],
  })
  const owner = process.env.BOOKING_RECEIVER_EMAIL
  if (owner) {
    await sendEmail({
      bookingId,
      type: 'owner_paid',
      to: owner,
      subject: `PAID: ${d.booking.reference} ${d.originName} to ${d.destinationName}`,
      html: emailLayout('Booking paid', [['Passenger', d.passenger.fullName], ['Phone', d.passenger.phone], ...rows]),
    })
  }
}

// Export MongoDB fulfillment function
export { fulfillBooking as fulfillBookingMongo } from './fulfillment-mongodb'
