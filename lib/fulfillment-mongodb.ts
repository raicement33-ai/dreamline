import 'server-only'
import { connectToDatabase } from '@/lib/db/mongodb'
import { Booking, Payment, Receipt, Ticket } from '@/lib/db/schema-mongodb'
import { getBookingDetail } from '@/lib/queries'
import { emailLayout, escapeHtml, sendEmail } from '@/lib/email'
import { formatDate, formatKES, formatTime } from '@/lib/format'
import { bookingPdf, ticketPdf } from '@/lib/pdf'
import { siteUrl } from '@/lib/site-url'

/**
 * Sends payment confirmation emails with ticket and receipt
 */
export async function fulfillBooking(reference: string) {
  await connectToDatabase()
  
  const d = await getBookingDetail(reference)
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

  // Send ticket email to passenger
  await sendEmail({
    bookingId: d.booking.id,
    type: 'ticket',
    to: d.passenger.email,
    subject: `Your Dreamline Express ticket ${d.booking.reference}`,
    html: emailLayout('Payment received. Your ticket is attached.', rows, `Show the QR code on your ticket when boarding. Manage your booking at <a href="${escapeHtml(manage)}">${escapeHtml(manage)}</a>.`),
    attachments: [
      { filename: `ticket-${d.booking.reference}.pdf`, content: ticketBuf },
      { filename: `receipt-${d.booking.reference}.pdf`, content: receiptBuf },
    ],
  })

  // Send notification to owner
  const owner = process.env.BOOKING_RECEIVER_EMAIL
  if (owner) {
    await sendEmail({
      bookingId: d.booking.id,
      type: 'owner_paid',
      to: owner,
      subject: `PAID: ${d.booking.reference} ${d.originName} to ${d.destinationName}`,
      html: emailLayout('Booking paid', [['Passenger', d.passenger.fullName], ['Phone', d.passenger.phone], ...rows]),
    })
  }
}
