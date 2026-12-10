import 'server-only'
import { Resend } from 'resend'
import { db } from '@/lib/db'
import { emailNotifications } from '@/lib/db/schema'

type Attachment = { filename: string; content: Buffer }

export async function sendEmail(opts: {
  bookingId?: number | null
  type: string
  to: string
  subject: string
  html: string
  replyTo?: string
  attachments?: Attachment[]
}) {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.BOOKING_SENDER_EMAIL
  let status: 'sent' | 'failed' | 'not_configured' = 'not_configured'
  let providerId: string | null = null
  let error: string | null = null

  if (apiKey && from) {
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
      } else {
        status = 'sent'
        providerId = data?.id ?? null
      }
    } catch (e) {
      status = 'failed'
      error = e instanceof Error ? e.message : 'Unknown error'
    }
  } else {
    error = 'RESEND_API_KEY or BOOKING_SENDER_EMAIL not configured'
  }

  if (error) console.error('[email]', opts.type, error)
  await db.insert(emailNotifications).values({
    bookingId: opts.bookingId ?? null,
    type: opts.type,
    recipient: opts.to,
    subject: opts.subject,
    status,
    providerId,
    error: error?.slice(0, 500) ?? null,
  })
  return status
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
  </div></div>`
}
