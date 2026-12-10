import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { getSchedule } from '@/lib/queries'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const schedule = await getSchedule(params.id)
    if (!schedule) {
      return NextResponse.json({ error: 'Schedule not found' }, { status: 404 })
    }
    return NextResponse.json(schedule)
  } catch (error) {
    console.error('[api/schedules/[id]]', error)
    return NextResponse.json({ error: 'Failed to fetch schedule' }, { status: 500 })
  }
}
