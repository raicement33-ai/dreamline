import 'server-only'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  return NextResponse.json({ error: 'Admin routes require PostgreSQL - currently using MongoDB' }, { status: 503 })
}
