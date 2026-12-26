import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { sendEmail, emailLayout } from '@/lib/email'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { to } = body

    if (!to) {
      return NextResponse.json({ error: 'Missing "to" email address' }, { status: 400 })
    }

    const apiKey = process.env.RESEND_API_KEY
    const sender = process.env.BOOKING_SENDER_EMAIL || 'noreply@dreamline-express.co.ke'
    const receiver = process.env.BOOKING_RECEIVER_EMAIL

    const config = {
      hasApiKey: !!apiKey,
      apiKeyPrefix: apiKey ? `${apiKey.substring(0, 10)}...` : 'none',
      sender,
      receiver,
    }

    console.log('[api/admin/test-email] Configuration:', config)

    const rows: [string, string][] = [
      ['Test type', 'Email configuration test'],
      ['Sender', sender],
      ['Receiver configured', receiver || 'none'],
      ['API Key configured', apiKey ? 'Yes' : 'No'],
      ['Timestamp', new Date().toISOString()],
    ]

    const html = emailLayout('Email Configuration Test', rows, 'If you receive this email, the Resend integration is working correctly.')

    const result = await sendEmail({
      type: 'test',
      to,
      subject: 'Dreamline Express Email Test',
      html,
    })

    return NextResponse.json({
      config,
      result,
      message: result.status === 'sent' ? 'Email sent successfully' : 'Email failed to send',
    })
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    console.error('[api/admin/test-email] Error:', errorMessage, error)
    return NextResponse.json({ error: 'Failed to send test email', details: errorMessage }, { status: 500 })
  }
}
