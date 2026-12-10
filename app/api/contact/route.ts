import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { contactMessages } from '@/lib/db/schema'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    const { name, email, phone, subject, message } = body

    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    await db.insert(contactMessages).values({
      name,
      email,
      phone: phone || null,
      subject,
      message,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[api/contact]', error)
    return NextResponse.json({ error: 'Failed to send message' }, { status: 500 })
  }
}
