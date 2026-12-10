import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { getSeatStates } from '@/lib/queries'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const searchParams = request.nextUrl.searchParams
    const date = searchParams.get('date')

    if (!date) {
      return NextResponse.json({ error: 'Missing date parameter' }, { status: 400 })
    }

    const states = await getSeatStates(params.id, date)
    return NextResponse.json(states)
  } catch (error) {
    console.error('[api/schedules/[id]/seats]', error)
    return NextResponse.json({ error: 'Failed to fetch seat states' }, { status: 500 })
  }
}
