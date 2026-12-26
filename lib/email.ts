import 'server-only'
import { Resend } from 'resend'

const SUPPORT_PHONE = '0733376508'
const SUPPORT_PHONE_FORMATTED = '0733 376 508'
const WHATSAPP_URL = 'https://wa.me/254733376508'

type Attachment = { filename: string; content: Buffer }

export async function sendEmail(opts: {
  bookingId?: string | null
  type: string
  to: string
  subject: string
  html: string
  replyTo?: string
  attachments?: Attachment[]
}) {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.BOOKING_SENDER_EMAIL || 'noreply@dreamline-express.co.ke'
  let status: 'sent' | 'failed' | 'not_configured' = 'not_configured'
  let providerId: string | null = null
  let error: string | null = null

  console.log('[email] Attempting to send email:', { type: opts.type, to: opts.to, from, hasApiKey: !!apiKey })

  if (apiKey) {
    try {
      const resend = new Resend(apiKey)
      const { data, error: err } = await resend.emails.send({
        from: from.includes('<') ? from : `Dreamline Express <${from}>`,
        to: opts.to,
        subject: opts.subject,
        html: opts.html,
        replyTo: opts.replyTo,
        attachments: opts.attachments?.map((a) => ({ filename: a.filename, content: a.content })),
      })
      if (err) {
        status = 'failed'
        error = err.message
        console.error('[email] Resend API error:', { type: opts.type, to: opts.to, error: err })
      } else {
        status = 'sent'
        providerId = data?.id ?? null
        console.log('[email] Email sent successfully:', { type: opts.type, to: opts.to, providerId, data })
      }
    } catch (e) {
      status = 'failed'
      error = e instanceof Error ? e.message : 'Unknown error'
      console.error('[email] Exception sending email:', { type: opts.type, to: opts.to, error: e })
    }
  } else {
    error = 'RESEND_API_KEY not configured'
    console.error('[email]', error)
  }

  // Log email status instead of storing in database
  console.log('[email log]', { bookingId: opts.bookingId, type: opts.type, to: opts.to, from, status, providerId, error })
  return { status, error, providerId }
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
}

export function emailLayout(title: string, rows: [string, string][], footer = '') {
  const body = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#5b6472;font-size:13px">${escapeHtml(k)}</td><td style="padding:6px 0;font-size:14px;color:#0f1b2d;font-weight:600">${escapeHtml(v)}</td></tr>`,
    )
    .join('')
  return `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#ffffff">
  <div style="background:#0b3a6e;color:#ffffff;padding:16px 20px;border-radius:8px 8px 0 0;font-weight:700;font-size:18px">Dreamline Express</div>
  <div style="border:1px solid #e3e7ee;border-top:0;padding:20px;border-radius:0 0 8px 8px">
  <h1 style="font-size:20px;color:#0f1b2d;margin:0 0 12px">${escapeHtml(title)}</h1>
  <table style="border-collapse:collapse">${body}</table>
  ${footer ? `<p style="font-size:13px;color:#5b6472;margin-top:16px">${footer}</p>` : ''}
  <div style="margin-top:20px;padding-top:16px;border-top:1px solid #e3e7ee">
    <p style="font-size:13px;color:#5b6472;margin:0 0 8px">Need Help? Call ${SUPPORT_PHONE_FORMATTED}</p>
    <p style="font-size:13px;color:#5b6472;margin:0"><a href="${WHATSAPP_URL}" style="color:#0b3a6e;text-decoration:none">WhatsApp Us</a></p>
  </div>
  </div></div>`
}

export function paymentWarningHtml() {
  return `<div style="background:#fff7ed;border:1px solid #fdba74;border-radius:8px;padding:16px;margin:20px 0">
    <p style="margin:0 0 8px;font-size:14px;font-weight:600;color:#c2410c">IMPORTANT: Payment Required</p>
    <p style="margin:0 0 8px;font-size:13px;color:#5b6472">Your booking has been received successfully. Please wait for the M-Pesa payment prompt on your phone and complete payment.</p>
    <p style="margin:0 0 8px;font-size:13px;font-weight:600;color:#c2410c">This is a provisional ticket and is NOT valid for travel until payment has been successfully completed and verified. Once payment is confirmed, your ticket will be marked PAID and VALID FOR TRAVEL.</p>
    <p style="margin:0;font-size:13px;color:#5b6472">For assistance, call ${SUPPORT_PHONE_FORMATTED}</p>
  </div>`
}
