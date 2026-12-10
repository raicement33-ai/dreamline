import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { and, desc, eq, like, or } from 'drizzle-orm'
import { db } from '@/lib/db'
import { routes, towns, schedules, buses } from '@/lib/db/schema'
import { origin, destination } from '@/lib/queries'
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
        or(
          like(routes.corridor, `%${search}%`),
          like(origin.name, `%${search}%`),
          like(destination.name, `%${search}%`)
        )
      )
    }

    if (active !== null && active !== undefined && active !== '') {
      conditions.push(eq(routes.active, active === 'true'))
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    const data = await db
      .select({
        route: routes,
        originName: origin.name,
        destinationName: destination.name,
      })
      .from(routes)
      .innerJoin(origin, eq(origin.id, routes.originId))
      .innerJoin(destination, eq(destination.id, routes.destinationId))
      .where(whereClause)
      .orderBy(desc(routes.createdAt))

    return NextResponse.json(data)
  } catch (error) {
    console.error('[api/admin/routes]', error)
    return NextResponse.json({ error: 'Failed to fetch routes' }, { status: 500 })
  }
}
