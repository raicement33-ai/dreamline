import 'server-only'
import { and, asc, desc, eq, inArray, isNull, or, sql } from 'drizzle-orm'
import { alias } from 'drizzle-orm/pg-core'
import { db } from '@/lib/db'
import {
  bookingItems,
  bookings,
  buses,
  passengers,
  payments,
  receipts,
  routes,
  schedules,
  seatBlocks,
  tickets,
  towns,
} from '@/lib/db/schema'
import type { SeatState } from '@/lib/seats'
import { nowMinutesInNairobi, timeToMinutes, todayInNairobi } from '@/lib/format'

export const origin = alias(towns, 'origin')
export const destination = alias(towns, 'destination')

export async function listTowns() {
  if (!process.env.DATABASE_URL) {
    return []
  }
  return db.select({ id: towns.id, name: towns.name, region: towns.region }).from(towns).orderBy(asc(towns.name))
}

/** Releases seats held by unpaid bookings whose hold has lapsed. */
export async function expireStaleBookings() {
  const expired = await db.execute<{ id: number }>(sql`
    UPDATE bookings SET status = 'expired', updated_at = now()
    WHERE status = 'pending_payment' AND expires_at < now()
      AND (payment_status <> 'processing' OR expires_at < now() - interval '15 minutes')
    RETURNING id`)
  const ids = expired.rows.map((r) => r.id)
  if (ids.length) {
    await db.update(bookingItems).set({ active: false }).where(inArray(bookingItems.bookingId, ids))
  }
}

export async function searchSchedules(opts: {
  fromId: number
  toId: number
  date: string
  seatClass?: 'standard' | 'vip' | 'any'
}) {
  await expireStaleBookings()
  const rows = await db
    .select({
      scheduleId: schedules.id,
      departureTime: schedules.departureTime,
      arrivalTime: schedules.arrivalTime,
      scheduleVerified: schedules.scheduleVerified,
      boardingPoints: schedules.boardingPoints,
      routeId: routes.id,
      corridor: routes.corridor,
      via: routes.via,
      durationMinutes: routes.durationMinutes,
      distanceKm: routes.distanceKm,
      fareStandard: routes.fareStandard,
      fareVip: routes.fareVip,
      fareVerified: routes.fareVerified,
      originName: origin.name,
      destinationName: destination.name,
      busName: buses.name,
      seatClass: buses.seatClass,
      seatLayout: buses.seatLayout,
      seatCount: buses.seatCount,
      amenities: buses.amenities,
    })
    .from(schedules)
    .innerJoin(routes, eq(routes.id, schedules.routeId))
    .innerJoin(buses, eq(buses.id, schedules.busId))
    .innerJoin(origin, eq(origin.id, routes.originId))
    .innerJoin(destination, eq(destination.id, routes.destinationId))
    .where(
      and(
        eq(routes.originId, opts.fromId),
        eq(routes.destinationId, opts.toId),
        eq(routes.active, true),
        eq(schedules.active, true),
        eq(buses.active, true),
        opts.seatClass && opts.seatClass !== 'any' ? eq(buses.seatClass, opts.seatClass) : undefined,
      ),
    )
    .orderBy(asc(schedules.departureTime))

  const isToday = opts.date === todayInNairobi()
  const nowMin = nowMinutesInNairobi()
  const upcoming = rows.filter((r) => !isToday || timeToMinutes(r.departureTime) > nowMin + 30)
  if (!upcoming.length) return []

  const ids = upcoming.map((r) => r.scheduleId)
  const taken = await db
    .select({ scheduleId: bookingItems.scheduleId, n: sql<number>`count(*)::int` })
    .from(bookingItems)
    .where(and(inArray(bookingItems.scheduleId, ids), eq(bookingItems.travelDate, opts.date), eq(bookingItems.active, true)))
    .groupBy(bookingItems.scheduleId)
  const blocked = await db
    .select({ scheduleId: seatBlocks.scheduleId, n: sql<number>`count(distinct ${seatBlocks.seatNumber})::int` })
    .from(seatBlocks)
    .where(and(inArray(seatBlocks.scheduleId, ids), or(isNull(seatBlocks.travelDate), eq(seatBlocks.travelDate, opts.date))))
    .groupBy(seatBlocks.scheduleId)
  const takenMap = new Map(taken.map((t) => [t.scheduleId, t.n]))
  const blockedMap = new Map(blocked.map((t) => [t.scheduleId, t.n]))

  return upcoming.map((r) => ({
    ...r,
    fare: r.seatClass === 'vip' ? r.fareVip : r.fareStandard,
    seatsLeft: Math.max(0, r.seatCount - (takenMap.get(r.scheduleId) ?? 0) - (blockedMap.get(r.scheduleId) ?? 0)),
  }))
}

export type SearchResult = Awaited<ReturnType<typeof searchSchedules>>[number]

export async function getSchedule(scheduleId: number) {
  const [row] = await db
    .select({
      scheduleId: schedules.id,
      departureTime: schedules.departureTime,
      arrivalTime: schedules.arrivalTime,
      scheduleVerified: schedules.scheduleVerified,
      boardingPoints: schedules.boardingPoints,
      dropoffPoints: schedules.dropoffPoints,
      scheduleActive: schedules.active,
      routeId: routes.id,
      routeActive: routes.active,
      corridor: routes.corridor,
      via: routes.via,
      durationMinutes: routes.durationMinutes,
      fareStandard: routes.fareStandard,
      fareVip: routes.fareVip,
      fareVerified: routes.fareVerified,
      originName: origin.name,
      destinationName: destination.name,
      busId: buses.id,
      busName: buses.name,
      busActive: buses.active,
      seatClass: buses.seatClass,
      seatLayout: buses.seatLayout,
      seatCount: buses.seatCount,
      amenities: buses.amenities,
    })
    .from(schedules)
    .innerJoin(routes, eq(routes.id, schedules.routeId))
    .innerJoin(buses, eq(buses.id, schedules.busId))
    .innerJoin(origin, eq(origin.id, routes.originId))
    .innerJoin(destination, eq(destination.id, routes.destinationId))
    .where(eq(schedules.id, scheduleId))
    .limit(1)
  if (!row) return null
  return { ...row, fare: row.seatClass === 'vip' ? row.fareVip : row.fareStandard }
}

export type ScheduleDetail = NonNullable<Awaited<ReturnType<typeof getSchedule>>>

export async function getSeatStates(scheduleId: number, date: string) {
  await expireStaleBookings()
  const states: Record<string, SeatState> = {}
  const blocks = await db
    .select({ seat: seatBlocks.seatNumber })
    .from(seatBlocks)
    .where(and(eq(seatBlocks.scheduleId, scheduleId), or(isNull(seatBlocks.travelDate), eq(seatBlocks.travelDate, date))))
  for (const b of blocks) states[b.seat] = 'blocked'
  const items = await db
    .select({ seat: bookingItems.seatNumber, status: bookings.status })
    .from(bookingItems)
    .innerJoin(bookings, eq(bookings.id, bookingItems.bookingId))
    .where(and(eq(bookingItems.scheduleId, scheduleId), eq(bookingItems.travelDate, date), eq(bookingItems.active, true)))
  for (const i of items) states[i.seat] = i.status === 'paid' ? 'occupied' : 'reserved'
  return states
}

export async function getBookingDetail(reference: string) {
  const [b] = await db
    .select({
      booking: bookings,
      passenger: passengers,
      originName: origin.name,
      destinationName: destination.name,
      corridor: routes.corridor,
      fareVerified: routes.fareVerified,
      departureTime: schedules.departureTime,
      arrivalTime: schedules.arrivalTime,
      scheduleVerified: schedules.scheduleVerified,
      busName: buses.name,
      busCode: buses.fleetCode,
    })
    .from(bookings)
    .innerJoin(passengers, eq(passengers.id, bookings.passengerId))
    .innerJoin(routes, eq(routes.id, bookings.routeId))
    .innerJoin(schedules, eq(schedules.id, bookings.scheduleId))
    .innerJoin(buses, eq(buses.id, schedules.busId))
    .innerJoin(origin, eq(origin.id, routes.originId))
    .innerJoin(destination, eq(destination.id, routes.destinationId))
    .where(eq(bookings.reference, reference))
    .limit(1)
  if (!b) return null
  const items = await db
    .select()
    .from(bookingItems)
    .where(eq(bookingItems.bookingId, b.booking.id))
    .orderBy(asc(sql`${bookingItems.seatNumber}::int`))
  const [payment] = await db
    .select()
    .from(payments)
    .where(eq(payments.bookingId, b.booking.id))
    .orderBy(desc(payments.createdAt))
    .limit(1)
  const [receipt] = await db.select().from(receipts).where(eq(receipts.bookingId, b.booking.id)).limit(1)
  const [ticket] = await db.select().from(tickets).where(eq(tickets.bookingId, b.booking.id)).limit(1)
  const paidPayment = receipt
    ? (await db.select().from(payments).where(eq(payments.id, receipt.paymentId)).limit(1))[0]
    : undefined
  return { ...b, items, payment: payment ?? null, paidPayment: paidPayment ?? null, receipt: receipt ?? null, ticket: ticket ?? null }
}

export type BookingDetail = NonNullable<Awaited<ReturnType<typeof getBookingDetail>>>
