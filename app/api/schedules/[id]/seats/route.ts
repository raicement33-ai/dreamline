import { NextRequest, NextResponse } from 'next/server'
import { getSeatStates } from '@/lib/queries'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const scheduleId = Number(params.id)
    const date = request.nextUrl.searchParams.get('date')

    if (!scheduleId || !date) {
      return NextResponse.json({ error: 'Missing schedule id or date' }, { status: 400 })
    }

    const states = await getSeatStates(scheduleId, date)
    return NextResponse.json(states)
  } catch (error) {
    console.error('[api/schedules/[id]/seats]', error)
    return NextResponse.json({ error: 'Failed to fetch seat states' }, { status: 500 })
  }
}
