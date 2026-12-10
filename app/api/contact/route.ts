import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/db/mongodb'
import { ContactMessage } from '@/lib/db/schema-mongodb'

const useMongoDB = !!process.env.MONGODB_URI

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, phone, subject, message } = body

    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    if (useMongoDB) {
      await connectToDatabase()
      await ContactMessage.create({
        name,
        email,
        phone: phone || '',
        subject,
        message,
        status: 'new',
      })
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'PostgreSQL fallback not implemented - use MongoDB' }, { status: 500 })
  } catch (error) {
    console.error('[api/contact]', error)
    return NextResponse.json({ error: 'Failed to submit contact form' }, { status: 500 })
  }
}
