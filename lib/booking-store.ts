// Shared booking storage for serverless environment
// This single Map is imported by both the bookings API and queries module
// to ensure bookings are accessible across different API routes

export const bookingStore = new Map<string, any>()
export const bookingItemsStore = new Map<string, any[]>()
