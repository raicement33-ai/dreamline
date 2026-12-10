import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { and, desc, eq, like } from 'drizzle-orm'
import { db } from '@/lib/db'
import { buses } from '@/lib/db/schema'
import { requireAdmin } from '@/lib/admin'

export async function GET(request: NextRequest) {
  try {
    await requireAdmin()

    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get('search') || ''
    const active = searchParams.get('active')

    const conditions = []

    if (search) {
      conditions.push(
        like(buses.name, `%${search}%`)
      )
    }

    if (active !== null && active !== undefined && active !== '') {
      conditions.push(eq(buses.active, active === 'true'))
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    const data = await db
      .select()
      .from(buses)
      .where(whereClause)
      .orderBy(desc(buses.createdAt))

    return NextResponse.json(data)
  } catch (error) {
    console.error('[api/admin/buses]', error)
    return NextResponse.json({ error: 'Failed to fetch buses' }, { status: 500 })
  }
}
