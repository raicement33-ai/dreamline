import 'server-only'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, phone, subject, message } = body

    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Log the contact message (in production, you might want to send an email instead)
    console.log('[Contact Form]', { name, email, phone, subject, message })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[api/contact]', error)
    return NextResponse.json({ error: 'Failed to submit contact form' }, { status: 500 })
  }
}
