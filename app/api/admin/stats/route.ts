import 'server-only'
import { NextResponse } from 'next/server'
import { eq, sql, and } from 'drizzle-orm'
import { db } from '@/lib/db'
import { bookings, payments, emailNotifications, schedules, routes, buses } from '@/lib/db/schema'
import { requireAdmin } from '@/lib/admin'

export async function GET() {
  try {
    await requireAdmin()

    const today = new Date().toISOString().slice(0, 10)

    const [
      totalBookings,
      paidBookings,
      pendingBookings,
      todayBookings,
      totalRevenue,
      todayRevenue,
      totalSchedules,
      activeSchedules,
      totalBuses,
      activeBuses,
      emailStats,
    ] = await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(bookings),
      db.select({ count: sql<number>`count(*)::int` }).from(bookings).where(eq(bookings.status, 'paid')),
      db.select({ count: sql<number>`count(*)::int` }).from(bookings).where(eq(bookings.status, 'pending_payment')),
      db.select({ count: sql<number>`count(*)::int` }).from(bookings).where(
        and(
          sql`${bookings.travelDate} >= ${today}`,
          sql`${bookings.travelDate} <= ${today}`
        )
      ),
      db.select({ total: sql<number>`sum(${bookings.totalFare})::int` }).from(bookings).where(eq(bookings.status, 'paid')),
      db.select({ total: sql<number>`sum(${bookings.totalFare})::int` }).from(bookings).where(
        and(
          eq(bookings.status, 'paid'),
          sql`${bookings.travelDate} >= ${today}`,
          sql`${bookings.travelDate} <= ${today}`
        )
      ),
      db.select({ count: sql<number>`count(*)::int` }).from(schedules),
      db.select({ count: sql<number>`count(*)::int` }).from(schedules).where(eq(schedules.active, true)),
      db.select({ count: sql<number>`count(*)::int` }).from(buses),
      db.select({ count: sql<number>`count(*)::int` }).from(buses).where(eq(buses.active, true)),
      db.select({
        sent: sql<number>`count(*) filter (where status = 'sent')::int`,
        failed: sql<number>`count(*) filter (where status = 'failed')::int`,
        total: sql<number>`count(*)::int`,
      }).from(emailNotifications),
    ])

    return NextResponse.json({
      bookings: {
        total: totalBookings[0]?.count || 0,
        paid: paidBookings[0]?.count || 0,
        pending: pendingBookings[0]?.count || 0,
        today: todayBookings[0]?.count || 0,
      },
      revenue: {
        total: totalRevenue[0]?.total || 0,
        today: todayRevenue[0]?.total || 0,
      },
      schedules: {
        total: totalSchedules[0]?.count || 0,
        active: activeSchedules[0]?.count || 0,
      },
      buses: {
        total: totalBuses[0]?.count || 0,
        active: activeBuses[0]?.count || 0,
      },
      emails: emailStats[0] || { sent: 0, failed: 0, total: 0 },
    })
  } catch (error) {
    console.error('[api/admin/stats]', error)
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}
