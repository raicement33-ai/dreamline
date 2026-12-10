import mongoose, { Schema, Model, Document } from 'mongoose'

// Town Schema
export interface ITown extends Document {
  name: string
  region: string
  createdAt: Date
  updatedAt: Date
}

const TownSchema = new Schema<ITown>(
  {
    name: { type: String, required: true, unique: true },
    region: { type: String, required: true },
  },
  { timestamps: true }
)

export const Town = mongoose.models.Town || mongoose.model<ITown>('Town', TownSchema)

// Route Schema
export interface IRoute extends Document {
  originId: number
  destinationId: number
  corridor: string
  via: string
  distanceKm: number
  durationMinutes: number
  fareStandard: number
  fareVip: number
  fareVerified: boolean
  active: boolean
  createdAt: Date
  updatedAt: Date
}

const RouteSchema = new Schema<IRoute>(
  {
    originId: { type: Number, required: true },
    destinationId: { type: Number, required: true },
    corridor: { type: String, required: true },
    via: { type: String, default: '' },
    distanceKm: { type: Number, required: true },
    durationMinutes: { type: Number, required: true },
    fareStandard: { type: Number, required: true },
    fareVip: { type: Number, required: true },
    fareVerified: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export const Route = mongoose.models.Route || mongoose.model<IRoute>('Route', RouteSchema)

// Bus Schema
export interface IBus extends Document {
  name: string
  fleetCode: string
  seatClass: 'standard' | 'vip'
  seatLayout: string
  seatCount: number
  amenities: string[]
  active: boolean
  createdAt: Date
  updatedAt: Date
}

const BusSchema = new Schema<IBus>(
  {
    name: { type: String, required: true },
    fleetCode: { type: String, required: true },
    seatClass: { type: String, enum: ['standard', 'vip'], required: true },
    seatLayout: { type: String, required: true },
    seatCount: { type: Number, required: true },
    amenities: [{ type: String }],
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export const Bus = mongoose.models.Bus || mongoose.model<IBus>('Bus', BusSchema)

// Schedule Schema
export interface ISchedule extends Document {
  routeId: number
  busId: number
  departureTime: string
  arrivalTime: string
  boardingPoints: string[]
  dropoffPoints: string[]
  scheduleVerified: boolean
  active: boolean
  createdAt: Date
  updatedAt: Date
}

const ScheduleSchema = new Schema<ISchedule>(
  {
    routeId: { type: Number, required: true },
    busId: { type: Number, required: true },
    departureTime: { type: String, required: true },
    arrivalTime: { type: String, required: true },
    boardingPoints: [{ type: String }],
    dropoffPoints: [{ type: String }],
    scheduleVerified: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export const Schedule = mongoose.models.Schedule || mongoose.model<ISchedule>('Schedule', ScheduleSchema)

// Seat Block Schema
export interface ISeatBlock extends Document {
  scheduleId: number
  seatNumber: string
  travelDate: string | null
  reason: string
  createdAt: Date
  updatedAt: Date
}

const SeatBlockSchema = new Schema<ISeatBlock>(
  {
    scheduleId: { type: Number, required: true },
    seatNumber: { type: String, required: true },
    travelDate: { type: String, default: null },
    reason: { type: String, required: true },
  },
  { timestamps: true }
)

export const SeatBlock = mongoose.models.SeatBlock || mongoose.model<ISeatBlock>('SeatBlock', SeatBlockSchema)

// Passenger Schema
export interface IPassenger extends Document {
  fullName: string
  phone: string
  email: string
  createdAt: Date
  updatedAt: Date
}

const PassengerSchema = new Schema<IPassenger>(
  {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
  },
  { timestamps: true }
)

export const Passenger = mongoose.models.Passenger || mongoose.model<IPassenger>('Passenger', PassengerSchema)

// Booking Schema
export interface IBooking extends Document {
  reference: string
  passengerId: mongoose.Types.ObjectId
  routeId: number
  scheduleId: number
  travelDate: string
  seatClass: 'standard' | 'vip'
  boardingPoint: string
  dropoffPoint: string
  passengerCount: number
  farePerPassenger: number
  totalFare: number
  status: 'pending_payment' | 'paid' | 'cancelled' | 'expired'
  paymentStatus: 'pending' | 'processing' | 'paid' | 'failed'
  expiresAt: Date
  createdAt: Date
  updatedAt: Date
}

const BookingSchema = new Schema<IBooking>(
  {
    reference: { type: String, required: true, unique: true },
    passengerId: { type: Schema.Types.ObjectId, ref: 'Passenger', required: true },
    routeId: { type: Number, required: true },
    scheduleId: { type: Number, required: true },
    travelDate: { type: String, required: true },
    seatClass: { type: String, enum: ['standard', 'vip'], required: true },
    boardingPoint: { type: String, required: true },
    dropoffPoint: { type: String, required: true },
    passengerCount: { type: Number, required: true },
    farePerPassenger: { type: Number, required: true },
    totalFare: { type: Number, required: true },
    status: { type: String, enum: ['pending_payment', 'paid', 'cancelled', 'expired'], default: 'pending_payment' },
    paymentStatus: { type: String, enum: ['pending', 'processing', 'paid', 'failed'], default: 'pending' },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
)

export const Booking = mongoose.models.Booking || mongoose.model<IBooking>('Booking', BookingSchema)

// Booking Item Schema
export interface IBookingItem extends Document {
  bookingId: mongoose.Types.ObjectId
  scheduleId: number
  travelDate: string
  seatNumber: string
  passengerName: string
  fare: number
  active: boolean
  createdAt: Date
  updatedAt: Date
}

const BookingItemSchema = new Schema<IBookingItem>(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
    scheduleId: { type: Number, required: true },
    travelDate: { type: String, required: true },
    seatNumber: { type: String, required: true },
    passengerName: { type: String, required: true },
    fare: { type: Number, required: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
)

export const BookingItem = mongoose.models.BookingItem || mongoose.model<IBookingItem>('BookingItem', BookingItemSchema)

// Payment Schema
export interface IPayment extends Document {
  bookingId: mongoose.Types.ObjectId
  amount: number
  currency: string
  method: 'mpesa'
  status: 'pending' | 'processing' | 'paid' | 'failed'
  mpesaRequestId: string
  mpesaReceipt: string | null
  mpesaPhoneNumber: string
  callbackToken: string
  resultData: any
  verifiedAt: Date | null
  createdAt: Date
  updatedAt: Date
}

const PaymentSchema = new Schema<IPayment>(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'KES' },
    method: { type: String, enum: ['mpesa'], required: true },
    status: { type: String, enum: ['pending', 'processing', 'paid', 'failed'], default: 'pending' },
    mpesaRequestId: { type: String },
    mpesaReceipt: { type: String, default: null },
    mpesaPhoneNumber: { type: String },
    callbackToken: { type: String },
    resultData: { type: Schema.Types.Mixed },
    verifiedAt: { type: Date, default: null },
  },
  { timestamps: true }
)

export const Payment = mongoose.models.Payment || mongoose.model<IPayment>('Payment', PaymentSchema)

// Receipt Schema
export interface IReceipt extends Document {
  bookingId: mongoose.Types.ObjectId
  paymentId: mongoose.Types.ObjectId
  receiptNumber: string
  issuedAt: Date
  createdAt: Date
  updatedAt: Date
}

const ReceiptSchema = new Schema<IReceipt>(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
    paymentId: { type: Schema.Types.ObjectId, ref: 'Payment', required: true },
    receiptNumber: { type: String, required: true, unique: true },
    issuedAt: { type: Date, required: true },
  },
  { timestamps: true }
)

export const Receipt = mongoose.models.Receipt || mongoose.model<IReceipt>('Receipt', ReceiptSchema)

// Ticket Schema
export interface ITicket extends Document {
  bookingId: mongoose.Types.ObjectId
  ticketNumber: string
  verificationCode: string
  issuedAt: Date
  createdAt: Date
  updatedAt: Date
}

const TicketSchema = new Schema<ITicket>(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
    ticketNumber: { type: String, required: true, unique: true },
    verificationCode: { type: String, required: true, unique: true },
    issuedAt: { type: Date, required: true },
  },
  { timestamps: true }
)

export const Ticket = mongoose.models.Ticket || mongoose.model<ITicket>('Ticket', TicketSchema)

// Email Notification Schema
export interface IEmailNotification extends Document {
  bookingId: mongoose.Types.ObjectId
  type: string
  to: string
  subject: string
  status: 'sent' | 'failed'
  error: string | null
  sentAt: Date | null
  createdAt: Date
  updatedAt: Date
}

const EmailNotificationSchema = new Schema<IEmailNotification>(
  {
    bookingId: { type: Schema.Types.ObjectId, ref: 'Booking' },
    type: { type: String, required: true },
    to: { type: String, required: true },
    subject: { type: String, required: true },
    status: { type: String, enum: ['sent', 'failed'], default: 'sent' },
    error: { type: String, default: null },
    sentAt: { type: Date, default: null },
  },
  { timestamps: true }
)

export const EmailNotification = mongoose.models.EmailNotification || mongoose.model<IEmailNotification>('EmailNotification', EmailNotificationSchema)

// Contact Message Schema
export interface IContactMessage extends Document {
  name: string
  email: string
  phone: string
  subject: string
  message: string
  status: 'new' | 'read' | 'replied'
  createdAt: Date
  updatedAt: Date
}

const ContactMessageSchema = new Schema<IContactMessage>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ['new', 'read', 'replied'], default: 'new' },
  },
  { timestamps: true }
)

export const ContactMessage = mongoose.models.ContactMessage || mongoose.model<IContactMessage>('ContactMessage', ContactMessageSchema)

// Site Content Schema
export interface ISiteContent extends Document {
  key: string
  value: string
  createdAt: Date
  updatedAt: Date
}

const SiteContentSchema = new Schema<ISiteContent>(
  {
    key: { type: String, required: true, unique: true },
    value: { type: String, required: true },
  },
  { timestamps: true }
)

export const SiteContent = mongoose.models.SiteContent || mongoose.model<ISiteContent>('SiteContent', SiteContentSchema)
