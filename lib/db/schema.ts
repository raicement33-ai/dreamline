import {
  boolean,
  date,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  time,
  timestamp,
} from 'drizzle-orm/pg-core'

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified').notNull().default(false),
  image: text('image'),
  role: text('role').notNull().default('user'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const session = pgTable('session', {
  id: text('id').primaryKey(),
  expiresAt: timestamp('expiresAt').notNull(),
  token: text('token').notNull().unique(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
})

export const account = pgTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: timestamp('accessTokenExpiresAt'),
  refreshTokenExpiresAt: timestamp('refreshTokenExpiresAt'),
  scope: text('scope'),
  password: text('password'),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const verification = pgTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expiresAt').notNull(),
  createdAt: timestamp('createdAt').notNull().defaultNow(),
  updatedAt: timestamp('updatedAt').notNull().defaultNow(),
})

export const towns = pgTable('towns', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  region: text('region').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const routes = pgTable('routes', {
  id: serial('id').primaryKey(),
  originId: integer('origin_id').notNull(),
  destinationId: integer('destination_id').notNull(),
  corridor: text('corridor').notNull(),
  via: text('via').array().notNull().default([]),
  distanceKm: integer('distance_km'),
  durationMinutes: integer('duration_minutes'),
  fareStandard: integer('fare_standard').notNull(),
  fareVip: integer('fare_vip').notNull(),
  fareVerified: boolean('fare_verified').notNull().default(false),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const buses = pgTable('buses', {
  id: serial('id').primaryKey(),
  fleetCode: text('fleet_code').notNull().unique(),
  name: text('name').notNull(),
  registration: text('registration'),
  seatClass: text('seat_class').notNull(),
  seatLayout: text('seat_layout').notNull(),
  seatCount: integer('seat_count').notNull(),
  amenities: text('amenities').array().notNull().default([]),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const schedules = pgTable('schedules', {
  id: serial('id').primaryKey(),
  routeId: integer('route_id').notNull(),
  busId: integer('bus_id').notNull(),
  departureTime: time('departure_time').notNull(),
  arrivalTime: time('arrival_time'),
  scheduleVerified: boolean('schedule_verified').notNull().default(false),
  boardingPoints: text('boarding_points').array().notNull().default([]),
  dropoffPoints: text('dropoff_points').array().notNull().default([]),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const passengers = pgTable('passengers', {
  id: serial('id').primaryKey(),
  fullName: text('full_name').notNull(),
  phone: text('phone').notNull(),
  email: text('email').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const bookings = pgTable('bookings', {
  id: serial('id').primaryKey(),
  reference: text('reference').notNull().unique(),
  accessTokenHash: text('access_token_hash').notNull(),
  passengerId: integer('passenger_id').notNull(),
  scheduleId: integer('schedule_id').notNull(),
  routeId: integer('route_id').notNull(),
  travelDate: date('travel_date').notNull(),
  seatClass: text('seat_class').notNull(),
  boardingPoint: text('boarding_point').notNull(),
  dropoffPoint: text('dropoff_point').notNull(),
  passengerCount: integer('passenger_count').notNull(),
  farePerPassenger: integer('fare_per_passenger').notNull(),
  totalFare: integer('total_fare').notNull(),
  specialRequests: text('special_requests'),
  status: text('status').notNull().default('pending_payment'),
  paymentStatus: text('payment_status').notNull().default('unpaid'),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const bookingItems = pgTable('booking_items', {
  id: serial('id').primaryKey(),
  bookingId: integer('booking_id').notNull(),
  scheduleId: integer('schedule_id').notNull(),
  travelDate: date('travel_date').notNull(),
  seatNumber: text('seat_number').notNull(),
  passengerName: text('passenger_name').notNull(),
  fare: integer('fare').notNull(),
  active: boolean('active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const seatBlocks = pgTable('seat_blocks', {
  id: serial('id').primaryKey(),
  scheduleId: integer('schedule_id').notNull(),
  travelDate: date('travel_date'),
  seatNumber: text('seat_number').notNull(),
  reason: text('reason').notNull().default('Reserved by operator'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const payments = pgTable('payments', {
  id: serial('id').primaryKey(),
  bookingId: integer('booking_id').notNull(),
  method: text('method').notNull().default('mpesa'),
  amount: integer('amount').notNull(),
  phone: text('phone').notNull(),
  callbackToken: text('callback_token').notNull().unique(),
  merchantRequestId: text('merchant_request_id'),
  checkoutRequestId: text('checkout_request_id').unique(),
  mpesaReceipt: text('mpesa_receipt').unique(),
  status: text('status').notNull().default('initiated'),
  resultCode: text('result_code'),
  resultDesc: text('result_desc'),
  rawCallback: jsonb('raw_callback'),
  verifiedBy: text('verified_by'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  verifiedAt: timestamp('verified_at', { withTimezone: true }),
})

export const receipts = pgTable('receipts', {
  id: serial('id').primaryKey(),
  bookingId: integer('booking_id').notNull().unique(),
  paymentId: integer('payment_id').notNull(),
  receiptNumber: text('receipt_number').notNull().unique(),
  issuedAt: timestamp('issued_at', { withTimezone: true }).notNull().defaultNow(),
})

export const tickets = pgTable('tickets', {
  id: serial('id').primaryKey(),
  bookingId: integer('booking_id').notNull().unique(),
  ticketNumber: text('ticket_number').notNull().unique(),
  verificationCode: text('verification_code').notNull().unique(),
  issuedAt: timestamp('issued_at', { withTimezone: true }).notNull().defaultNow(),
  checkedInAt: timestamp('checked_in_at', { withTimezone: true }),
})

export const emailNotifications = pgTable('email_notifications', {
  id: serial('id').primaryKey(),
  bookingId: integer('booking_id'),
  type: text('type').notNull(),
  recipient: text('recipient').notNull(),
  subject: text('subject').notNull(),
  status: text('status').notNull(),
  providerId: text('provider_id'),
  error: text('error'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  kind: text('kind').notNull().default('contact'),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const siteContent = pgTable('site_content', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})
