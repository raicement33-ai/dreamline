import 'server-only'
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib'
import QRCode from 'qrcode'
import type { BookingDetail } from '@/lib/queries'
import { formatDate, formatDateTime, formatKES, formatTime, statusLabel } from '@/lib/format'
import { siteUrl } from '@/lib/site-url'

const SUPPORT_PHONE = '0733527077'
const SUPPORT_PHONE_FORMATTED = '0733 527 077'

const NAVY = rgb(0.043, 0.227, 0.431)
const AMBER = rgb(0.949, 0.659, 0.114)
const INK = rgb(0.06, 0.106, 0.176)
const MUTED = rgb(0.36, 0.39, 0.45)
const RED = rgb(0.75, 0.12, 0.12)

function header(page: PDFPage, bold: PDFFont, font: PDFFont, title: string) {
  const { width, height } = page.getSize()
  page.drawRectangle({ x: 0, y: height - 90, width, height: 90, color: NAVY })
  page.drawRectangle({ x: 0, y: height - 96, width, height: 6, color: AMBER })
  page.drawText('Dreamline Express', { x: 40, y: height - 50, size: 22, font: bold, color: rgb(1, 1, 1) })
  page.drawText(title, { x: 40, y: height - 72, size: 11, font, color: rgb(0.85, 0.9, 1) })
}

function rows(page: PDFPage, bold: PDFFont, font: PDFFont, startY: number, data: [string, string][], x = 40) {
  let y = startY
  for (const [k, v] of data) {
    page.drawText(k, { x, y, size: 10, font, color: MUTED })
    page.drawText(v, { x: x + 150, y, size: 11, font: bold, color: INK, maxWidth: 340 })
    y -= 22
  }
  return y
}

function baseRows(d: BookingDetail): [string, string][] {
  return [
    ['Booking reference', d.booking.reference || 'N/A'],
    ['Passenger', d.passenger?.fullName || 'N/A'],
    ['Phone', d.passenger?.phone || 'N/A'],
    ['Email', d.passenger?.email || 'N/A'],
    ['Route', `${d.originName || 'Unknown'} to ${d.destinationName || 'Unknown'}`],
    ['Travel date', formatDate(d.booking.travelDate)],
    ['Departure', `${formatTime(d.departureTime)}${d.scheduleVerified ? '' : ' (awaiting confirmation)'}`],
    ['Boarding point', d.booking.boardingPoint || 'N/A'],
    ['Drop-off point', d.booking.dropoffPoint || 'N/A'],
    ['Class', d.booking.seatClass === 'vip' ? 'VIP' : 'Standard'],
    ['Bus', `${d.busName || 'Unknown'} (${d.busCode || 'N/A'})`],
  ]
}

/** Receipt when paid, otherwise a clearly marked unpaid booking summary. */
export async function bookingPdf(d: BookingDetail) {
  try {
    const pdf = await PDFDocument.create()
    const page = pdf.addPage([595, 842])
    const font = await pdf.embedFont(StandardFonts.Helvetica)
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
    const paid = d.booking.status === 'paid' && d.receipt
    header(page, bold, font, paid ? 'Payment receipt' : 'Booking Invoice')

    let y = 700
    // Invoice number - generate from booking reference and date
    const invoiceNumber = `INV-${d.booking.reference}-${new Date().getFullYear()}`
    
    const data = baseRows(d)
    data.unshift(['Invoice number', invoiceNumber])
    data.push(['Booking date', formatDateTime(d.booking.createdAt)])
    data.push(['Passenger count', String(d.booking.passengerCount)])
    data.push(['Fare per passenger', formatKES(d.booking.farePerPassenger)])

    if (paid) {
      data.push(['Receipt number', d.receipt!.receiptNumber])
      data.push(['M-Pesa receipt', d.paidPayment?.mpesaReceipt ?? 'Verified with Safaricom'])
      data.push(['Paid on', formatDateTime(d.paidPayment?.verifiedAt ?? d.receipt!.issuedAt)])
    }

    page.drawText(paid ? 'PAID' : `PENDING PAYMENT - NOT VALID FOR TRAVEL`, {
      x: 40,
      y,
      size: 16,
      font: bold,
      color: paid ? NAVY : RED,
    })
    y -= 32
    y = rows(page, bold, font, y, data)
    y -= 10
    page.drawLine({ start: { x: 40, y }, end: { x: 555, y }, thickness: 1, color: rgb(0.88, 0.9, 0.93) })
    y -= 24
    page.drawText('Seat', { x: 40, y, size: 10, font: bold, color: MUTED })
    page.drawText('Passenger', { x: 110, y, size: 10, font: bold, color: MUTED })
    page.drawText('Fare', { x: 470, y, size: 10, font: bold, color: MUTED })
    y -= 20
    for (const item of d.items) {
      page.drawText(item.seatNumber, { x: 40, y, size: 11, font, color: INK })
      page.drawText(item.passengerName, { x: 110, y, size: 11, font, color: INK, maxWidth: 340 })
      page.drawText(formatKES(item.fare), { x: 470, y, size: 11, font, color: INK })
      y -= 18
    }
    y -= 10
    page.drawText(paid ? 'Total paid' : 'Total due', { x: 360, y, size: 12, font: bold, color: INK })
    page.drawText(formatKES(d.booking.totalFare), { x: 470, y, size: 12, font: bold, color: INK })

    if (!paid) {
      page.drawText('PAYMENT STATUS: PENDING PAYMENT', {
        x: 40,
        y: 110,
        size: 12,
        font: bold,
        color: RED,
      })
      page.drawText('IMPORTANT: THIS DOCUMENT IS ONLY APPLICABLE FOR TRAVEL AFTER PAYMENT', {
        x: 40,
        y: 90,
        size: 9,
        font,
        color: RED,
      })
      page.drawText('HAS BEEN SUCCESSFULLY COMPLETED AND VERIFIED BY DREAMLINE EXPRESS.', {
        x: 40,
        y: 78,
        size: 9,
        font,
        color: RED,
      })
      page.drawText('UNPAID BOOKINGS ARE PROVISIONAL AND NOT VALID FOR TRAVEL.', {
        x: 40,
        y: 66,
        size: 9,
        font,
        color: RED,
      })
    }
    
    // Add support phone
    page.drawText(`Customer Support: ${SUPPORT_PHONE_FORMATTED}`, {
      x: 40,
      y: 55,
      size: 9,
      font: bold,
      color: NAVY,
    })
    
    page.drawText(`Generated ${formatDateTime(new Date())} EAT`, { x: 40, y: 40, size: 9, font, color: MUTED })
    return Buffer.from(await pdf.save())
  } catch (error) {
    console.error('[bookingPdf] Error generating PDF:', error)
    throw new Error(`PDF generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

/** Provisional ticket for unpaid bookings */
export async function provisionalTicketPdf(d: BookingDetail) {
  try {
    const pdf = await PDFDocument.create()
    const page = pdf.addPage([595, 842])
    const font = await pdf.embedFont(StandardFonts.Helvetica)
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
    header(page, bold, font, 'Provisional Ticket - NOT VALID FOR TRAVEL')

    // Generate provisional ticket number
    const provisionalTicketNumber = `PROV-${d.booking.reference}`
    
    let y = 700
  page.drawText('PROVISIONAL TICKET', {
    x: 40,
    y,
    size: 16,
    font: bold,
    color: RED,
  })
  y -= 32

  const data = [
    ['Ticket number', provisionalTicketNumber],
    ['Booking reference', d.booking.reference],
    ['Passenger', d.passenger.fullName],
    ['Phone', d.passenger.phone],
    ['Email', d.passenger.email],
    ['Route', `${d.originName} to ${d.destinationName}`],
    ['Travel date', formatDate(d.booking.travelDate)],
    ['Departure', formatTime(d.departureTime)],
    ['Boarding point', d.booking.boardingPoint],
    ['Drop-off point', d.booking.dropoffPoint],
    ['Bus', `${d.busName} (${d.busCode})`],
    ['Seats', d.items.filter((i) => i.active).map((i) => i.seatNumber).join(', ')],
    ['Passenger count', String(d.booking.passengerCount)],
    ['Fare per passenger', formatKES(d.booking.farePerPassenger)],
    ['Total amount', formatKES(d.booking.totalFare)],
    ['Payment status', (d.booking.paymentStatus || 'pending').toUpperCase()],
  ]

  y = rows(page, bold, font, y, data)
  y -= 10
  page.drawLine({ start: { x: 40, y }, end: { x: 555, y }, thickness: 1, color: rgb(0.88, 0.9, 0.93) })
  y -= 24

  // Warning message - exact wording from requirements
  page.drawText('PAYMENT STATUS: PENDING PAYMENT', {
    x: 40,
    y,
    size: 12,
    font: bold,
    color: RED,
  })
  y -= 20
  page.drawText('IMPORTANT: THIS DOCUMENT IS ONLY APPLICABLE FOR TRAVEL AFTER PAYMENT', {
    x: 40,
    y,
    size: 9,
    font,
    color: RED,
  })
  y -= 12
  page.drawText('HAS BEEN SUCCESSFULLY COMPLETED AND VERIFIED BY DREAMLINE EXPRESS.', {
    x: 40,
    y,
    size: 9,
    font,
    color: RED,
  })
  y -= 12
  page.drawText('UNPAID BOOKINGS ARE PROVISIONAL AND NOT VALID FOR TRAVEL.', {
    x: 40,
    y,
    size: 9,
    font,
    color: RED,
  })
  y -= 20
  page.drawText('Booking Reference:', {
    x: 40,
    y,
    size: 10,
    font: bold,
    color: INK,
  })
  page.drawText(d.booking.reference, {
    x: 40,
    y: y - 12,
    size: 11,
    font: bold,
    color: NAVY,
  })
  y -= 32
  page.drawText('Payment Status: PENDING PAYMENT', {
    x: 40,
    y,
    size: 10,
    font: bold,
    color: RED,
  })
  y -= 20
  page.drawText('Please wait for the M-Pesa payment prompt on your phone and complete payment.', {
    x: 40,
    y,
    size: 9,
    font,
    color: MUTED,
  })
  y -= 12
  page.drawText('For assistance, call', {
    x: 40,
    y,
    size: 9,
    font,
    color: MUTED,
  })
  page.drawText(SUPPORT_PHONE_FORMATTED, {
    x: 40,
    y: y - 12,
    size: 9,
    font: bold,
    color: NAVY,
  })
  y -= 20
  page.drawText(`Customer Support: ${SUPPORT_PHONE_FORMATTED}`, {
    x: 40,
    y,
    size: 9,
    font: bold,
    color: NAVY,
  })

  page.drawText(`Generated ${formatDateTime(new Date())} EAT`, { x: 40, y: 40, size: 9, font, color: MUTED })
  return Buffer.from(await pdf.save())
  } catch (error) {
    console.error('[provisionalTicketPdf] Error generating provisional ticket PDF:', error)
    throw new Error(`Provisional ticket PDF generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

export async function ticketPdf(d: BookingDetail) {
  try {
    if (d.booking.status !== 'paid' || !d.ticket) throw new Error('Ticket is only available for paid bookings')
    const pdf = await PDFDocument.create()
    const page = pdf.addPage([595, 842])
    const font = await pdf.embedFont(StandardFonts.Helvetica)
    const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
    header(page, bold, font, 'E-ticket. Present this QR code when boarding.')

    const verifyUrl = `${siteUrl()}/verify?code=${d.ticket.verificationCode}`
    const qrPng = await QRCode.toBuffer(verifyUrl, { margin: 1, width: 360, errorCorrectionLevel: 'M' })
    const qr = await pdf.embedPng(qrPng)
    page.drawImage(qr, { x: 395, y: 560, width: 160, height: 160 })
    page.drawText('Scan to verify', { x: 435, y: 545, size: 9, font, color: MUTED })

    page.drawText(`${d.originName}  to  ${d.destinationName}`, { x: 40, y: 700, size: 20, font: bold, color: INK, maxWidth: 340 })
    page.drawText(`${formatDate(d.booking.travelDate)}  |  ${formatTime(d.departureTime)}`, {
      x: 40,
      y: 674,
      size: 13,
      font,
      color: NAVY,
    })
    page.drawText(`Seats: ${d.items.filter((i) => i.active).map((i) => i.seatNumber).join(', ')}`, {
      x: 40,
      y: 648,
      size: 14,
      font: bold,
      color: INK,
    })
    let y = rows(page, bold, font, 610, [
      ['Ticket number', d.ticket.ticketNumber],
      ['Verification code', d.ticket.verificationCode],
      ...baseRows(d),
    ])
    y -= 10
    page.drawLine({ start: { x: 40, y }, end: { x: 555, y }, thickness: 1, color: rgb(0.88, 0.9, 0.93) })
    y -= 24

    page.drawText('PAID — VALID FOR TRAVEL', {
      x: 40,
      y,
      size: 16,
      font: bold,
      color: NAVY,
    })
    y -= 32
    page.drawText('This ticket has been verified and is valid for travel.', {
      x: 40,
      y,
      size: 10,
      font,
      color: NAVY,
    })
    y -= 20
    page.drawText(`Customer Support: ${SUPPORT_PHONE_FORMATTED}`, {
      x: 40,
      y: 95,
      size: 10,
      font,
      color: MUTED,
    })
    page.drawText(`Customer Support: ${SUPPORT_PHONE_FORMATTED}`, {
      x: 40,
      y: 75,
      size: 9,
      font: bold,
      color: NAVY,
    })
    page.drawText(`Issued ${formatDateTime(d.ticket.issuedAt)} EAT`, { x: 40, y: 50, size: 9, font, color: MUTED })
    return Buffer.from(await pdf.save())
  } catch (error) {
    console.error('[ticketPdf] Error generating ticket PDF:', error)
    throw new Error(`Ticket PDF generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}
