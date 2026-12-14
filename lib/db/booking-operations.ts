import { db } from './index'
import { bookings, bookingItems, passengers } from './schema'
import { eq } from 'drizzle-orm'

export async function createBooking(data: {
  reference: string
  accessTokenHash: string
  passenger: { fullName: string; phone: string; email: string }
  scheduleId: number
  routeId: number
  travelDate: string
  seatClass: string
  boardingPoint: string
  dropoffPoint: string
  passengerCount: number
  farePerPassenger: number
  totalFare: number
  status: string
  paymentStatus: string
  expiresAt: Date
}) {
  if (!db) throw new Error('Database not connected')

  // Insert passenger first
  const [passenger] = await db.insert(passengers).values({
    fullName: data.passenger.fullName,
    phone: data.passenger.phone,
    email: data.passenger.email,
  }).returning()

  // Insert booking
  const [booking] = await db.insert(bookings).values({
    reference: data.reference,
    accessTokenHash: data.accessTokenHash,
    passengerId: passenger.id,
    scheduleId: data.scheduleId,
    routeId: data.routeId,
    travelDate: data.travelDate,
    seatClass: data.seatClass,
    boardingPoint: data.boardingPoint,
    dropoffPoint: data.dropoffPoint,
    passengerCount: data.passengerCount,
    farePerPassenger: data.farePerPassenger,
    totalFare: data.totalFare,
    status: data.status,
    paymentStatus: data.paymentStatus,
    expiresAt: data.expiresAt,
  }).returning()

  return { booking, passenger }
}

export async function createBookingItems(bookingId: number, items: Array<{
  scheduleId: number
  travelDate: string
  seatNumber: string
  passengerName: string
  fare: number
}>) {
  if (!db) throw new Error('Database not connected')

  await db.insert(bookingItems).values(
    items.map(item => ({
      bookingId,
      scheduleId: item.scheduleId,
      travelDate: item.travelDate,
      seatNumber: item.seatNumber,
      passengerName: item.passengerName,
      fare: item.fare,
    }))
  )
}

export async function getBookingByReference(reference: string) {
  if (!db) return null

  const result = await db.query.bookings.findFirst({
    where: eq(bookings.reference, reference.toUpperCase()),
    with: {
      passenger: true,
      items: true,
    },
  })

  return result
}
