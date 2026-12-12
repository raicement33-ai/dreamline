import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { getSchedule } from '@/lib/queries'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log('[api/schedules/[id]] Request for scheduleId:', params.id)
    const schedule = await getSchedule(params.id)
    if (!schedule) {
      console.log('[api/schedules/[id]] Schedule not found for id:', params.id)
      return NextResponse.json({ error: 'Schedule not found' }, { status: 404 })
    }
    console.log('[api/schedules/[id]] Schedule found:', schedule.scheduleId)
    return NextResponse.json(schedule)
  } catch (error) {
    console.error('[api/schedules/[id]] Error:', error)
    return NextResponse.json({ error: 'Failed to fetch schedule' }, { status: 500 })
  }
}
