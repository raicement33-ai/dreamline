import 'server-only'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  return NextResponse.json({ error: 'Admin routes require database - using frontend-only mode' }, { status: 503 })
}
