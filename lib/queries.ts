import { towns } from './data/towns'
import { routes } from './data/routes'
import { schedules } from './data/schedules'
import { buses } from './data/buses'
import type { SeatState } from '@/lib/seats'
import { nowMinutesInNairobi, timeToMinutes, todayInNairobi } from '@/lib/format'

// In-memory booking storage (shared with bookings route)
const bookingStore = new Map<string, any>()
const bookingItemsStore = new Map<string, any[]>()

export function setBookingStore(store: Map<string, any>) {
  for (const [key, value] of store.entries()) {
    bookingStore.set(key, value)
  }
}

export function setBookingItemsStore(store: Map<string, any[]>) {
  for (const [key, value] of store.entries()) {
    bookingItemsStore.set(key, value)
  }
}

export async function listTowns() {
  return towns
}

export async function getTownById(id: string) {
  return towns.find(t => t.id === id) || null
}

export async function getTownByName(name: string) {
  return towns.find(t => t.name === name) || null
}

export async function searchSchedules(opts: {
  fromId: string
  toId: string
  date: string
  seatClass?: 'standard' | 'vip' | 'any'
}) {
  console.log('[searchSchedules] opts:', opts)
  const fromTown = towns.find(t => t.id === opts.fromId)
  const toTown = towns.find(t => t.id === opts.toId)
  console.log('[searchSchedules] fromTown:', fromTown?.name, 'toTown:', toTown?.name)
  if (!fromTown || !toTown) {
    console.log('[searchSchedules] Towns not found')
    return []
  }

  const route = routes.find(r => r.originName === fromTown.name && r.destinationName === toTown.name)
  console.log('[searchSchedules] route:', route?.id)
  if (!route) {
    console.log('[searchSchedules] Route not found for:', fromTown.name, 'to', toTown.name)
    return []
  }

  const scheduleList = schedules.filter(s => s.routeId === route.id)
  console.log('[searchSchedules] scheduleList length:', scheduleList.length)

  const results = []
  for (const schedule of scheduleList) {
    const bus = buses.find(b => b.id === schedule.busId)
    if (!bus) {
      console.log('[searchSchedules] Bus not found:', schedule.busId)
      continue
    }

    if (opts.seatClass && opts.seatClass !== 'any' && bus.seatClass !== opts.seatClass) continue

    const isToday = opts.date === todayInNairobi()
    const nowMin = nowMinutesInNairobi()
    const departureMin = timeToMinutes(schedule.departureTime)

    if (isToday && departureMin <= nowMin + 30) continue

    results.push({
      scheduleId: schedule.id,
      departureTime: schedule.departureTime,
      arrivalTime: schedule.arrivalTime,
      scheduleVerified: schedule.scheduleVerified,
      boardingPoints: schedule.boardingPoints,
      routeId: route.id,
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
      seatsLeft: bus.seatCount, // Simplified - all seats available
    })
    console.log('[searchSchedules] Added result with scheduleId:', schedule.id, 'type:', typeof schedule.id)
  }

  console.log('[searchSchedules] results length:', results.length)
  return results.sort((a, b) => a.departureTime.localeCompare(b.departureTime))
}

export type SearchResult = Awaited<ReturnType<typeof searchSchedules>>[number]

export async function getSchedule(scheduleId: string) {
  console.log('[getSchedule] Looking up scheduleId:', scheduleId, 'type:', typeof scheduleId)
  console.log('[getSchedule] Total schedules available:', schedules.length)
  console.log('[getSchedule] First 5 schedule IDs:', schedules.slice(0, 5).map(s => s.id))

  const schedule = schedules.find(s => s.id === scheduleId)
  if (!schedule) {
    console.log('[getSchedule] Schedule not found. Looking for:', scheduleId)
    console.log('[getSchedule] All available schedule IDs:', schedules.map(s => s.id))
    return null
  }

  console.log('[getSchedule] Schedule found:', schedule.id)
  console.log('[getSchedule] Route ID:', schedule.routeId, 'Bus ID:', schedule.busId)

  const route = routes.find(r => r.id === schedule.routeId)
  if (!route) {
    console.log('[getSchedule] Route not found:', schedule.routeId)
    console.log('[getSchedule] Available route IDs:', routes.map(r => r.id).slice(0, 10))
    return null
  }

  const bus = buses.find(b => b.id === schedule.busId)
  if (!bus) {
    console.log('[getSchedule] Bus not found:', schedule.busId)
    console.log('[getSchedule] Available bus IDs:', buses.map(b => b.id))
    return null
  }

  const fromTown = towns.find(t => t.name === route.originName)
  const toTown = towns.find(t => t.name === route.destinationName)
  if (!fromTown || !toTown) {
    console.log('[getSchedule] Town not found:', route.originName, route.destinationName)
    return null
  }

  return {
    scheduleId: schedule.id,
    departureTime: schedule.departureTime,
    arrivalTime: schedule.arrivalTime,
    scheduleVerified: schedule.scheduleVerified,
    boardingPoints: schedule.boardingPoints,
    dropoffPoints: schedule.dropoffPoints,
    scheduleActive: true,
    routeId: route.id,
    routeActive: true,
    corridor: route.corridor,
    via: route.via,
    durationMinutes: route.durationMinutes,
    fareStandard: route.fareStandard,
    fareVip: route.fareVip,
    fareVerified: route.fareVerified,
    originName: fromTown.name,
    destinationName: toTown.name,
    busId: bus.id,
    busName: bus.name,
    busActive: true,
    seatClass: bus.seatClass,
    seatLayout: bus.seatLayout,
    seatCount: bus.seatCount,
    amenities: bus.amenities,
    fare: bus.seatClass === 'vip' ? route.fareVip : route.fareStandard,
  }
}

export type ScheduleDetail = NonNullable<Awaited<ReturnType<typeof getSchedule>>>

export async function getSeatStates(scheduleId: string, date: string) {
  // Simplified - all seats available
  const schedule = schedules.find(s => s.id === scheduleId)
  if (!schedule) return {}

  const bus = buses.find(b => b.id === schedule.busId)
  if (!bus) return {}

  const states: Record<string, SeatState> = {}
  const seatRows = bus.seatLayout === '2-2' ? 11 : 8
  const seatsPerRow = bus.seatLayout === '2-2' ? 4 : 3

  for (let row = 1; row <= seatRows; row++) {
    for (let col = 1; col <= seatsPerRow; col++) {
      const seat = `${row}${String.fromCharCode(64 + col)}`
      states[seat] = 'available'
    }
  }

  return states
}

export async function getBookingDetail(reference: string) {
  const booking = bookingStore.get(reference.toUpperCase())
  if (!booking) return null

  const route = routes.find(r => r.id === booking.routeId)
  const schedule = schedules.find(s => s.id === booking.scheduleId)
  const bus = buses.find(b => b.id === booking.busId)

  if (!route || !schedule || !bus) return null

  const items = bookingItemsStore.get(booking.id) || []

  return {
    booking: {
      ...booking,
      id: booking.id,
      passengerId: booking.passengerId,
    },
    passenger: booking.passenger,
    originName: route.originName,
    destinationName: route.destinationName,
    corridor: route.corridor,
    fareVerified: route.fareVerified,
    departureTime: schedule.departureTime,
    arrivalTime: schedule.arrivalTime,
    scheduleVerified: schedule.scheduleVerified,
    busName: bus.name,
    busCode: bus.fleetCode || bus.name.split(' ')[0],
    items,
    payment: booking.payment || null,
    paidPayment: booking.paidPayment || null,
    receipt: booking.receipt || null,
    ticket: booking.ticket || null,
  }
}

export type BookingDetail = NonNullable<Awaited<ReturnType<typeof getBookingDetail>>>

