import { towns } from './data/towns'
import { routes } from './data/routes'
import { schedules } from './data/schedules'
import { buses } from './data/buses'
import { findCorridorsForJourney, calculateFare, getJourneyStops } from './data/corridors'
import type { SeatState } from '@/lib/seats'
import { nowMinutesInNairobi, timeToMinutes, todayInNairobi } from '@/lib/format'
import { bookingStore, bookingItemsStore } from './booking-store'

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
  seatClass?: 'standard' | 'vip' | 'business' | 'any'
}) {
  const fromTown = towns.find(t => t.id === opts.fromId)
  const toTown = towns.find(t => t.id === opts.toId)
  if (!fromTown || !toTown) return []

  // First try direct routes
  const route = routes.find(r => r.originName === fromTown.name && r.destinationName === toTown.name)
  
  const scheduleList = route ? schedules.filter(s => s.routeId === route.id) : []

  const results = []
  for (const schedule of scheduleList) {
    const bus = buses.find(b => b.id === schedule.busId)
    if (!bus) continue

    if (opts.seatClass && opts.seatClass !== 'any' && bus.seatClass !== opts.seatClass) continue

    const isToday = opts.date === todayInNairobi()
    const nowMin = nowMinutesInNairobi()
    const departureMin = timeToMinutes(schedule.departureTime)

    // Only filter out departures that have already passed (plus 30 min buffer)
    if (isToday && departureMin <= nowMin + 30) continue

    // Calculate fare - prioritize verified route fares over corridor calculation
    // Only use corridor calculation for unverified routes
    let farePerPassenger
    if (route.fareVerified) {
      // Use verified route fares - preserve company-approved prices
      farePerPassenger = bus.seatClass === 'vip' ? route.fareVip : (bus.seatClass === 'business' ? (route.fareBusiness || route.fareStandard) : route.fareStandard)
    } else {
      // Use corridor calculation for unverified routes
      const corridors = findCorridorsForJourney(fromTown.name, toTown.name)
      farePerPassenger = corridors.length > 0 
        ? calculateFare(corridors[0], fromTown.name, toTown.name, bus.seatClass as 'standard' | 'vip' | 'business')
        : (bus.seatClass === 'vip' ? route.fareVip : (bus.seatClass === 'business' ? (route.fareBusiness || route.fareStandard) : route.fareStandard))
    }

    results.push({
      scheduleId: schedule.id,
      departureTime: schedule.departureTime,
      arrivalTime: schedule.arrivalTime,
      scheduleVerified: schedule.scheduleVerified,
      boardingPoints: [fromTown.name],
      dropoffPoints: [toTown.name],
      scheduleActive: true,
      routeId: route.id,
      routeActive: true,
      corridor: route.corridor,
      via: route.via,
      durationMinutes: route.durationMinutes,
      distanceKm: route.distanceKm,
      fareStandard: route.fareStandard,
      fareVip: route.fareVip,
      fareBusiness: route.fareBusiness,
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
      fare: farePerPassenger,
      seatsLeft: bus.seatCount,
    })
  }

  return results.sort((a, b) => a.departureTime.localeCompare(b.departureTime))
}

export type SearchResult = Awaited<ReturnType<typeof searchSchedules>>[number]

export async function getSchedule(scheduleId: string) {
  const schedule = schedules.find(s => s.id === scheduleId)
  if (!schedule) return null

  const route = routes.find(r => r.id === schedule.routeId)
  if (!route) return null

  const bus = buses.find(b => b.id === schedule.busId)
  if (!bus) return null

  const fromTown = towns.find(t => t.name === route.originName)
  const toTown = towns.find(t => t.name === route.destinationName)
  if (!fromTown || !toTown) return null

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
    fare: bus.seatClass === 'vip' ? route.fareVip : (bus.seatClass === 'business' ? (route.fareBusiness || route.fareStandard) : route.fareStandard),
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

  // Generate numeric seat IDs to match frontend
  let seatNum = 1
  for (let row = 1; row <= seatRows; row++) {
    for (let col = 1; col <= seatsPerRow; col++) {
      const seat = String(seatNum++)
      states[seat] = 'available'
    }
  }

  return states
}

export async function getBookingDetail(reference: string) {
  const ref = reference.toUpperCase()
  console.log('[getBookingDetail] Looking up booking with reference:', ref)
  console.log('[getBookingDetail] Current bookingStore size:', bookingStore.size)
  console.log('[getBookingDetail] BookingStore keys:', Array.from(bookingStore.keys()))
  
  const booking = bookingStore.get(ref)
  if (!booking) {
    console.log('[getBookingDetail] Booking not found for reference:', ref)
    return null
  }
  console.log('[getBookingDetail] Booking found:', booking.reference)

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

