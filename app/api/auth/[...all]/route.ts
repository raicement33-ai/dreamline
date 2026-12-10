import { auth } from '@/lib/auth'
import { toNextJsHandler } from 'better-auth/next-js'
import { NextResponse } from 'next/server'

// If auth is not configured (no PostgreSQL), return a simple response
const handler = auth ? toNextJsHandler(auth) : {
  GET: async () => NextResponse.json({ error: 'Authentication not configured - requires PostgreSQL' }, { status: 503 }),
  POST: async () => NextResponse.json({ error: 'Authentication not configured - requires PostgreSQL' }, { status: 503 }),
}

export const { GET, POST } = handler
