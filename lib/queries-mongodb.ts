import 'server-only'
import { connectToDatabase } from '@/lib/db/mongodb'
import {
  Town,
  Route,
  Bus,
  Schedule,
  SeatBlock,
  Booking,
  BookingItem,
  Passenger,
  Payment,
  Receipt,
  Ticket,
} from '@/lib/db/schema-mongodb'
import type { SeatState } from '@/lib/seats'
import { nowMinutesInNairobi, timeToMinutes, todayInNairobi } from '@/lib/format'

export async function listTowns() {
  if (!process.env.MONGODB_URI && !process.env.DATABASE_URL) {
    console.log('[listTownsMongo] No database configured')
    return []
  }
  try {
    await connectToDatabase()
    const towns = await Town.find().sort({ name: 1 }).lean()
    console.log(`[listTownsMongo] Loaded ${towns.length} towns`)
    return towns.map((t: any) => ({
      id: t._id.toString(),
      name: t.name,
      region: t.region,
    }))
  } catch (error) {
    console.error('[listTownsMongo] error:', error)
    return []
  }
}

export async function getTownById(id: string) {
  try {
    await connectToDatabase()
    const town = await Town.findById(id).lean()
    if (!town) return null
    return {
      id: town._id.toString(),
      name: town.name,
      region: town.region,
    }
  } catch (error) {
    console.error('[getTownByIdMongo] error:', error)
    return null
  }
}

export async function getTownByName(name: string) {
  try {
    await connectToDatabase()
    const town = await Town.findOne({ name }).lean()
    if (!town) return null
    return {
      id: town._id.toString(),
      name: town.name,
      region: town.region,
    }
  } catch (error) {
    console.error('[getTownByNameMongo] error:', error)
    return null
  }
}

/** Releases seats held by unpaid bookings whose hold has lapsed. */
export async function expireStaleBookings() {
  await connectToDatabase()
  const now = new Date()
  const expired = await Booking.updateMany(
    {
      status: 'pending_payment',
      expiresAt: { $lt: now },
      $or: [
        { paymentStatus: { $ne: 'processing' } },
        { expiresAt: { $lt: new Date(now.getTime() - 15 * 60 * 1000) } },
      ],
    },
    { status: 'expired' }
  )
  if (expired.modifiedCount > 0) {
    await BookingItem.updateMany(
      { bookingId: { $in: expired.map((b: any) => b._id) } },
      { active: false }
    )
  }
}

export async function searchSchedules(opts: {
  fromId: string
  toId: string
  date: string
  seatClass?: 'standard' | 'vip' | 'any'
}) {
  await connectToDatabase()
  await expireStaleBookings()

  const fromTown = await getTownById(opts.fromId)
  const toTown = await getTownById(opts.toId)
  if (!fromTown || !toTown) return []

  const routes = await Route.find({
    originId: fromTown.id,
    destinationId: toTown.id,
    active: true,
  }).lean()

  if (!routes.length) return []

  const routeIds = routes.map((r: any) => r._id.toString())
  const schedules = await Schedule.find({
    routeId: { $in: routeIds },
    active: true,
  }).lean()

  const scheduleIds = schedules.map((s: any) => s._id.toString())
  const buses = await Bus.find({
    _id: { $in: schedules.map((s: any) => s.busId) },
    active: true,
  }).lean()

  const busMap = new Map(buses.map((b: any) => [b._id.toString(), b]))

  const results = []
  for (const schedule of schedules) {
    const bus = busMap.get(schedule.busId.toString())
    if (!bus) continue

    if (opts.seatClass && opts.seatClass !== 'any' && bus.seatClass !== opts.seatClass) continue

    const route = routes.find((r: any) => r._id.toString() === schedule.routeId.toString())
    if (!route) continue

    // Count taken seats
    const takenCount = await BookingItem.countDocuments({
      scheduleId: schedule._id.toString(),
      travelDate: opts.date,
      active: true,
    })

    // Count blocked seats
    const blockedCount = await SeatBlock.countDocuments({
      scheduleId: schedule._id.toString(),
      $or: [{ travelDate: null }, { travelDate: opts.date }],
    })

    const seatsLeft = Math.max(0, bus.seatCount - takenCount - blockedCount)

    const isToday = opts.date === todayInNairobi()
    const nowMin = nowMinutesInNairobi()
    const departureMin = timeToMinutes(schedule.departureTime)

    if (isToday && departureMin <= nowMin + 30) continue

    results.push({
      scheduleId: schedule._id.toString(),
      departureTime: schedule.departureTime,
      arrivalTime: schedule.arrivalTime,
      scheduleVerified: schedule.scheduleVerified,
      boardingPoints: schedule.boardingPoints,
      routeId: route._id.toString(),
      corridor: route.corridor,
      via: route.via,
      durationMinutes: route.durationMinutes,
      distanceKm: route.distanceKm,
      fareStandard: route.fareStandard,
      fareVip: route.fareVip,
      fareVerified: route.fareVerified,
      originName: fromTown.name,
      destinationName: toTown.name,
      busName: bus.name,
      seatClass: bus.seatClass,
      seatLayout: bus.seatLayout,
      seatCount: bus.seatCount,
      amenities: bus.amenities,
      fare: bus.seatClass === 'vip' ? route.fareVip : route.fareStandard,
      seatsLeft,
    })
  }

  return results.sort((a, b) => a.departureTime.localeCompare(b.departureTime))
}

export type SearchResult = Awaited<ReturnType<typeof searchSchedules>>[number]

export async function getSchedule(scheduleId: string) {
  await connectToDatabase()
  const schedule = await Schedule.findById(scheduleId).lean()
  if (!schedule) return null

  const route = await Route.findById(schedule.routeId).lean()
  if (!route) return null

  const bus = await Bus.findById(schedule.busId).lean()
  if (!bus) return null

  const fromTown = await getTownById(route.originId.toString())
  const toTown = await getTownById(route.destinationId.toString())
  if (!fromTown || !toTown) return null

  return {
    scheduleId: schedule._id.toString(),
    departureTime: schedule.departureTime,
    arrivalTime: schedule.arrivalTime,
    scheduleVerified: schedule.scheduleVerified,
    boardingPoints: schedule.boardingPoints,
    dropoffPoints: schedule.dropoffPoints,
    scheduleActive: schedule.active,
    routeId: route._id.toString(),
    routeActive: route.active,
    corridor: route.corridor,
    via: route.via,
    durationMinutes: route.durationMinutes,
    fareStandard: route.fareStandard,
    fareVip: route.fareVip,
    fareVerified: route.fareVerified,
    originName: fromTown.name,
    destinationName: toTown.name,
    busId: bus._id.toString(),
    busName: bus.name,
    busActive: bus.active,
    seatClass: bus.seatClass,
    seatLayout: bus.seatLayout,
    seatCount: bus.seatCount,
    amenities: bus.amenities,
    fare: bus.seatClass === 'vip' ? route.fareVip : route.fareStandard,
  }
}

export type ScheduleDetail = NonNullable<Awaited<ReturnType<typeof getSchedule>>>

export async function getSeatStates(scheduleId: string, date: string) {
  await connectToDatabase()
  await expireStaleBookings()

  const states: Record<string, SeatState> = {}

  const blocks = await SeatBlock.find({
    scheduleId,
    $or: [{ travelDate: null }, { travelDate: date }],
  }).lean()

  for (const b of blocks) {
    states[b.seatNumber] = 'blocked'
  }

  const items = await BookingItem.find({
    scheduleId,
    travelDate: date,
    active: true,
  }).lean()

  for (const item of items) {
    const booking = await Booking.findById(item.bookingId).lean()
    if (booking) {
      states[item.seatNumber] = booking.status === 'paid' ? 'occupied' : 'reserved'
    }
  }

  return states
}

export async function getBookingDetail(reference: string) {
  await connectToDatabase()
  const booking = await Booking.findOne({ reference: reference.toUpperCase() }).lean()
  if (!booking) return null

  const passenger = await Passenger.findById(booking.passengerId).lean()
  if (!passenger) return null

  const route = await Route.findById(booking.routeId).lean()
  if (!route) return null

  const schedule = await Schedule.findById(booking.scheduleId).lean()
  if (!schedule) return null

  const bus = await Bus.findById(schedule.busId).lean()
  if (!bus) return null

  const fromTown = await getTownById(route.originId.toString())
  const toTown = await getTownById(route.destinationId.toString())
  if (!fromTown || !toTown) return null

  const items = await BookingItem.find({ bookingId: booking._id })
    .sort({ seatNumber: 1 })
    .lean()

  const payment = await Payment.findOne({ bookingId: booking._id })
    .sort({ createdAt: -1 })
    .lean()

  const receipt = await Receipt.findOne({ bookingId: booking._id }).lean()
  const ticket = await Ticket.findOne({ bookingId: booking._id }).lean()

  let paidPayment = null
  if (receipt) {
    paidPayment = await Payment.findById(receipt.paymentId).lean()
  }

  return {
    booking: {
      ...booking,
      id: booking._id.toString(),
      passengerId: booking.passengerId.toString(),
    },
    passenger: {
      ...passenger,
      id: passenger._id.toString(),
    },
    originName: fromTown.name,
    destinationName: toTown.name,
    corridor: route.corridor,
    fareVerified: route.fareVerified,
    departureTime: schedule.departureTime,
    arrivalTime: schedule.arrivalTime,
    scheduleVerified: schedule.scheduleVerified,
    busName: bus.name,
    busCode: bus.fleetCode,
    items: items.map((i: any) => ({
      ...i,
      id: i._id.toString(),
      bookingId: i.bookingId.toString(),
    })),
    payment: payment ? { ...payment, id: payment._id.toString(), bookingId: payment.bookingId.toString() } : null,
    paidPayment: paidPayment ? { ...paidPayment, id: paidPayment._id.toString(), bookingId: paidPayment.bookingId.toString() } : null,
    receipt: receipt ? { ...receipt, id: receipt._id.toString(), bookingId: receipt.bookingId.toString(), paymentId: receipt.paymentId.toString() } : null,
    ticket: ticket ? { ...ticket, id: ticket._id.toString(), bookingId: ticket.bookingId.toString() } : null,
  }
}

export type BookingDetail = NonNullable<Awaited<ReturnType<typeof getBookingDetail>>>
