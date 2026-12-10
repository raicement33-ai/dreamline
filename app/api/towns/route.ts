import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { listTowns } from '@/lib/queries'

export async function GET() {
  try {
    const towns = await listTowns()
    return NextResponse.json(towns)
  } catch (error) {
    console.error('[api/towns]', error)
    return NextResponse.json({ error: 'Failed to fetch towns' }, { status: 500 })
  }
}
