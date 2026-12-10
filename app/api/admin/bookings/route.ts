import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { and, desc, eq, like, or, sql } from 'drizzle-orm'
import { db } from '@/lib/db'
import { bookings, passengers, payments, emailNotifications } from '@/lib/db/schema'
import { requireAdmin } from '@/lib/admin'

export async function GET(request: NextRequest) {
  try {
    await requireAdmin()

    const searchParams = request.nextUrl.searchParams
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status') || ''
    const paymentStatus = searchParams.get('paymentStatus') || ''
    const page = Number(searchParams.get('page')) || 1
    const limit = Number(searchParams.get('limit')) || 20
    const offset = (page - 1) * limit

    const conditions = []

    if (search) {
      conditions.push(
        or(
          like(bookings.reference, `%${search}%`),
          like(passengers.fullName, `%${search}%`),
          like(passengers.phone, `%${search}%`),
          like(passengers.email, `%${search}%`)
        )
      )
    }

    if (status) {
      conditions.push(eq(bookings.status, status))
    }

    if (paymentStatus) {
      conditions.push(eq(bookings.paymentStatus, paymentStatus))
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined

    const [data, totalResult] = await Promise.all([
      db
        .select({
          booking: bookings,
          passenger: passengers,
          payment: payments,
        })
        .from(bookings)
        .innerJoin(passengers, eq(passengers.id, bookings.passengerId))
        .leftJoin(payments, eq(payments.bookingId, bookings.id))
        .where(whereClause)
        .orderBy(desc(bookings.createdAt))
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(bookings)
        .innerJoin(passengers, eq(passengers.id, bookings.passengerId))
        .where(whereClause),
    ])

    const total = totalResult[0]?.count || 0

    return NextResponse.json({
      data,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    })
  } catch (error) {
    console.error('[api/admin/bookings]', error)
    return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 })
  }
}
