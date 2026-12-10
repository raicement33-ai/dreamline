import { NextRequest, NextResponse } from 'next/server'
import { searchSchedules } from '@/lib/queries'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const fromId = Number(searchParams.get('from'))
    const toId = Number(searchParams.get('to'))
    const date = searchParams.get('date')
    const seatClass = searchParams.get('cls') as 'standard' | 'vip' | 'any' | null

    if (!fromId || !toId || !date) {
      return NextResponse.json({ error: 'Missing required parameters: from, to, date' }, { status: 400 })
    }

    const results = await searchSchedules({
      fromId,
      toId,
      date,
      seatClass: seatClass ?? 'any',
    })

    return NextResponse.json(results)
  } catch (error) {
    console.error('[api/schedules/search]', error)
    return NextResponse.json({ error: 'Failed to search schedules' }, { status: 500 })
  }
}
