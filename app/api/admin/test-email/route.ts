import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'

// GET - Check email configuration without sending
export async function GET() {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.BOOKING_SENDER_EMAIL
  const to = process.env.BOOKING_RECEIVER_EMAIL

  const checks = {
    apiKey: !!apiKey,
    senderEmail: !!from,
    receiverEmail: !!to,
    apiKeyPrefix: apiKey ? `${apiKey.substring(0, 8)}...` : null,
    senderEmail: from || null,
    receiverEmail: to || null,
  }

  return NextResponse.json({
    configured: checks.apiKey && checks.senderEmail && checks.receiverEmail,
    checks,
  })
}

// POST - Send test email
export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.RESEND_API_KEY
    const from = process.env.BOOKING_SENDER_EMAIL
    const to = process.env.BOOKING_RECEIVER_EMAIL

    // Check configuration
    const checks = {
      apiKey: !!apiKey,
      senderEmail: !!from,
      receiverEmail: !!to,
    }

    if (!apiKey) {
      return NextResponse.json({
        success: false,
        error: 'RESEND_API_KEY not configured',
        checks,
      }, { status: 400 })
    }

    if (!from) {
      return NextResponse.json({
        success: false,
        error: 'BOOKING_SENDER_EMAIL not configured',
        checks,
      }, { status: 400 })
    }

    if (!to) {
      return NextResponse.json({
        success: false,
        error: 'BOOKING_RECEIVER_EMAIL not configured',
        checks,
      }, { status: 400 })
    }

    // Send test email
    const resend = new Resend(apiKey)
    const { data, error: err } = await resend.emails.send({
      from: from.includes('<') ? from : `Dreamline Express <${from}>`,
      to,
      subject: 'Dreamline Express - Email Configuration Test',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; background: #ffffff;">
          <div style="background: #0b3a6e; color: #ffffff; padding: 16px 20px; border-radius: 8px 8px 0 0; font-weight: 700; font-size: 18px;">
            Dreamline Express
          </div>
          <div style="border: 1px solid #e3e7ee; border-top: 0; padding: 20px; border-radius: 0 0 8px 8px;">
            <h1 style="font-size: 20px; color: #0f1b2d; margin: 0 0 12px;">Email Configuration Test</h1>
            <p style="font-size: 14px; color: #5b6472; margin: 0 0 8px;">
              This is a test email to verify that your Resend configuration is working correctly.
            </p>
            <p style="font-size: 14px; color: #5b6472; margin: 0 0 8px;">
              If you received this email, your email integration is properly configured.
            </p>
            <div style="background: #f0fdf4; border: 1px solid #22c55e; border-radius: 8px; padding: 16px; margin: 20px 0;">
              <p style="margin: 0; font-size: 14px; font-weight: 600; color: #15803d;">
                ✓ Email configuration successful
              </p>
            </div>
            <p style="font-size: 13px; color: #5b6472; margin: 20px 0 0;">
              Test sent at: ${new Date().toISOString()}
            </p>
          </div>
        </div>
      `,
    })

    if (err) {
      return NextResponse.json({
        success: false,
        error: err.message,
        checks,
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: 'Test email sent successfully',
      emailId: data?.id,
      checks,
    })
  } catch (error) {
    console.error('[api/admin/test-email]', error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 })
  }
}
