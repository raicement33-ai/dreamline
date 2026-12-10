import 'server-only'
import type { SeatState } from '@/lib/seats'
import { nowMinutesInNairobi, timeToMinutes, todayInNairobi } from '@/lib/format'

// MongoDB imports - this is the only database now
import {
  listTowns as listTownsMongo,
  searchSchedules as searchSchedulesMongo,
  getSchedule as getScheduleMongo,
  getSeatStates as getSeatStatesMongo,
  getBookingDetail as getBookingDetailMongo,
  expireStaleBookings as expireStaleBookingsMongo,
  getTownById as getTownByIdMongo,
  getTownByName as getTownByNameMongo,
} from './queries-mongodb'

// Re-export MongoDB functions as the primary interface
export async function listTowns() {
  try {
    return await listTownsMongo()
  } catch (error) {
    console.error('[listTowns] MongoDB error:', error)
    return []
  }
}

export async function getTownById(id: string) {
  try {
    return await getTownByIdMongo(id)
  } catch (error) {
    console.error('[getTownById] MongoDB error:', error)
    return null
  }
}

export async function getTownByName(name: string) {
  try {
    return await getTownByNameMongo(name)
  } catch (error) {
    console.error('[getTownByName] MongoDB error:', error)
    return null
  }
}

export async function expireStaleBookings() {
  try {
    return await expireStaleBookingsMongo()
  } catch (error) {
    console.error('[expireStaleBookings] MongoDB error:', error)
  }
}

export async function searchSchedules(opts: {
  fromId: string
  toId: string
  date: string
  seatClass?: 'standard' | 'vip' | 'any'
}) {
  try {
    return await searchSchedulesMongo(opts)
  } catch (error) {
    console.error('[searchSchedules] MongoDB error:', error)
    return []
  }
}

export type SearchResult = Awaited<ReturnType<typeof searchSchedules>>[number]

export async function getSchedule(scheduleId: string) {
  try {
    return await getScheduleMongo(scheduleId)
  } catch (error) {
    console.error('[getSchedule] MongoDB error:', error)
    return null
  }
}

export type ScheduleDetail = NonNullable<Awaited<ReturnType<typeof getSchedule>>>

export async function getSeatStates(scheduleId: string, date: string) {
  try {
    return await getSeatStatesMongo(scheduleId, date)
  } catch (error) {
    console.error('[getSeatStates] MongoDB error:', error)
    return {}
  }
}

export async function getBookingDetail(reference: string) {
  try {
    return await getBookingDetailMongo(reference)
  } catch (error) {
    console.error('[getBookingDetail] MongoDB error:', error)
    return null
  }
}

export type BookingDetail = NonNullable<Awaited<ReturnType<typeof getBookingDetail>>>
