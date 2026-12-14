import { towns } from './data/towns'
import { routes } from './data/routes'
import { schedules } from './data/schedules'
import { buses } from './data/buses'
import type { SeatState } from '@/lib/seats'
import { nowMinutesInNairobi, timeToMinutes, todayInNairobi } from '@/lib/format'
import { bookingStore, bookingItemsStore } from './booking-store'
import { getBookingByReference } from './db/booking-operations'
import { isDbConnected } from './db'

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
  const fromTown = towns.find(t => t.id === opts.fromId)
  const toTown = towns.find(t => t.id === opts.toId)
  if (!fromTown || !toTown) return []

  const route = routes.find(r => r.originName === fromTown.name && r.destinationName === toTown.name)
  if (!route) return []

  const scheduleList = schedules.filter(s => s.routeId === route.id)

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

    results.push({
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
      distanceKm: route.distanceKm,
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

  // Try database first if connected
  if (isDbConnected()) {
    console.log('[getBookingDetail] Checking database for booking')
    try {
      const dbBooking = await getBookingByReference(ref)
      if (dbBooking) {
        console.log('[getBookingDetail] Booking found in database:', dbBooking.reference)
        
        const route = routes.find(r => r.id === String(dbBooking.routeId))
        const schedule = schedules.find(s => s.id === String(dbBooking.scheduleId))
        const bus = buses.find(b => b.id === String(dbBooking.busId || 0))

        if (!route || !schedule || !bus) {
          console.log('[getBookingDetail] Missing route/schedule/bus data')
          return null
        }

        return {
          booking: {
            id: String(dbBooking.id),
            reference: dbBooking.reference,
            passengerId: String(dbBooking.passengerId),
            scheduleId: String(dbBooking.scheduleId),
            routeId: String(dbBooking.routeId),
            busId: String(dbBooking.busId || 0),
            travelDate: dbBooking.travelDate,
            seatClass: dbBooking.seatClass,
            boardingPoint: dbBooking.boardingPoint,
            dropoffPoint: dbBooking.dropoffPoint,
            passengerCount: dbBooking.passengerCount,
            farePerPassenger: dbBooking.farePerPassenger,
            totalFare: dbBooking.totalFare,
            status: dbBooking.status,
            paymentStatus: dbBooking.paymentStatus,
            expiresAt: dbBooking.expiresAt,
            createdAt: dbBooking.createdAt,
            updatedAt: dbBooking.updatedAt,
          },
          passenger: {
            id: String(dbBooking.passenger.id),
            fullName: dbBooking.passenger.fullName,
            phone: dbBooking.passenger.phone,
            email: dbBooking.passenger.email,
          },
          originName: route.originName,
          destinationName: route.destinationName,
          corridor: route.corridor,
          fareVerified: route.fareVerified,
          departureTime: schedule.departureTime,
          arrivalTime: schedule.arrivalTime,
          scheduleVerified: schedule.scheduleVerified,
          busName: bus.name,
          busCode: bus.fleetCode || bus.name.split(' ')[0],
          items: dbBooking.items.map(item => ({
            id: String(item.id),
            bookingId: String(item.bookingId),
            scheduleId: String(item.scheduleId),
            travelDate: item.travelDate,
            seatNumber: item.seatNumber,
            passengerName: item.passengerName,
            fare: item.fare,
            active: item.active,
          })),
          payment: null,
          paidPayment: null,
          receipt: null,
          ticket: null,
        }
      }
    } catch (dbError) {
      console.error('[getBookingDetail] Database error, falling back to in-memory:', dbError)
    }
  }

  // Fall back to in-memory storage
  console.log('[getBookingDetail] Checking in-memory storage')
  console.log('[getBookingDetail] Current bookingStore size:', bookingStore.size)
  console.log('[getBookingDetail] BookingStore keys:', Array.from(bookingStore.keys()))
  
  const booking = bookingStore.get(ref)
  if (!booking) {
    console.log('[getBookingDetail] Booking not found for reference:', ref)
    return null
  }
  console.log('[getBookingDetail] Booking found in memory:', booking.reference)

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

