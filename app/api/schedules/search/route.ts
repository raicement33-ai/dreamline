import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { searchSchedules } from '@/lib/queries'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const fromId = searchParams.get('from')
    const toId = searchParams.get('to')
    const date = searchParams.get('date')
    const seatClass = (searchParams.get('cls') || searchParams.get('seatClass')) as 'standard' | 'vip' | 'business' | 'any' | null

    if (!fromId || !toId || !date) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 })
    }

    const results = await searchSchedules({
      fromId,
      toId,
      date,
      seatClass: seatClass || undefined,
    })

    return NextResponse.json(results)
  } catch (error) {
    console.error('[api/schedules/search]', error)
    return NextResponse.json({ error: 'Failed to search schedules' }, { status: 500 })
  }
}
