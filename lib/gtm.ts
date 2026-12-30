'use client'

declare global {
  interface Window {
    dataLayer: any[]
  }
}

// Initialize dataLayer if it doesn't exist
if (typeof window !== 'undefined' && !window.dataLayer) {
  window.dataLayer = []
}

export interface GTMEvent {
  event: string
  ecommerce?: {
    transaction_id?: string
    value?: number
    currency?: string
    items?: Array<{
      item_id?: string
      item_name?: string
      price?: number
      quantity?: number
    }>
  }
  booking_reference?: string
  transaction_id?: string
  total_value?: number
  currency?: string
  passenger_count?: number
  // Custom booking-specific fields
  route?: string
  bus_class?: string
  seats?: string
}

export function trackGTMEvent(eventData: GTMEvent) {
  if (typeof window !== 'undefined' && window.dataLayer) {
    window.dataLayer.push(eventData)
  }
}

// Booking funnel events
export function trackViewRoutes() {
  trackGTMEvent({
    event: 'view_routes',
  })
}

export function trackSearchJourney(from: string, to: string, date: string) {
  trackGTMEvent({
    event: 'search_journey',
    route: `${from} to ${to}`,
    travel_date: date,
  })
}

export function trackSelectSchedule(scheduleId: string, departureTime: string) {
  trackGTMEvent({
    event: 'select_schedule',
    schedule_id: scheduleId,
    departure_time: departureTime,
  })
}

export function trackSelectSeats(seatCount: number, seatNumbers: string[]) {
  trackGTMEvent({
    event: 'select_seats',
    seat_count: seatCount,
    seats: seatNumbers.join(','),
  })
}

export function trackBeginCheckout(bookingReference: string, totalValue: number, passengerCount: number) {
  trackGTMEvent({
    event: 'begin_checkout',
    booking_reference: bookingReference,
    total_value: totalValue,
    currency: 'KES',
    passenger_count: passengerCount,
  })
}

export function trackSubmitBooking(bookingReference: string, totalValue: number, passengerCount: number) {
  trackGTMEvent({
    event: 'submit_booking',
    booking_reference: bookingReference,
    total_value: totalValue,
    currency: 'KES',
    passenger_count: passengerCount,
  })
}

export function trackInitiatePayment(bookingReference: string, totalValue: number) {
  trackGTMEvent({
    event: 'initiate_payment',
    booking_reference: bookingReference,
    total_value: totalValue,
    currency: 'KES',
  })
}

// Purchase event - ONLY fires after successful payment verification
export function trackPurchase(bookingReference: string, totalValue: number, passengerCount: number) {
  trackGTMEvent({
    event: 'purchase',
    ecommerce: {
      transaction_id: bookingReference,
      value: totalValue,
      currency: 'KES',
      items: [
        {
          item_id: bookingReference,
          item_name: 'Bus Ticket',
          price: totalValue / passengerCount,
          quantity: passengerCount,
        },
      ],
    },
    booking_reference: bookingReference,
    transaction_id: bookingReference,
    total_value: totalValue,
    currency: 'KES',
    passenger_count: passengerCount,
  })
}

// Helper to prevent duplicate purchase events
const processedPurchases = new Set<string>()

export function trackPurchaseOnce(bookingReference: string, totalValue: number, passengerCount: number) {
  if (!processedPurchases.has(bookingReference)) {
    trackPurchase(bookingReference, totalValue, passengerCount)
    processedPurchases.add(bookingReference)
  }
}

// Google Ads Conversion Tracking
// Configure Google Ads AW-18657597989 through GTM
// Conversion label should be configured in GTM container or obtained from Google Ads
const GOOGLE_ADS_CONVERSION_ID = 'AW-18657597989'
// Leave conversion label empty to be configured in GTM container
// Or obtain from Google Ads: https://ads.google.com/aw/conversions
const GOOGLE_ADS_CONVERSION_LABEL = '' // To be configured in GTM or provided by user

// Helper to prevent duplicate Google Ads conversions
const processedConversions = new Set<string>()

export function trackGoogleAdsConversion(bookingReference: string, totalValue: number) {
  if (typeof window !== 'undefined' && window.dataLayer && !processedConversions.has(bookingReference)) {
    // Push Google Ads conversion event to dataLayer
    // This will be picked up by GTM and sent to Google Ads
    const conversionData: any = {
      event: 'conversion',
      send_to: GOOGLE_ADS_CONVERSION_ID,
      value: totalValue,
      currency: 'KES',
      transaction_id: bookingReference,
    }
    
    // Add conversion label if configured
    if (GOOGLE_ADS_CONVERSION_LABEL) {
      conversionData.send_to = `${GOOGLE_ADS_CONVERSION_ID}/${GOOGLE_ADS_CONVERSION_LABEL}`
    }
    
    window.dataLayer.push(conversionData)
    processedConversions.add(bookingReference)
    
    console.log('[Google Ads] Conversion tracked:', {
      bookingReference,
      totalValue,
      currency: 'KES',
      conversionId: GOOGLE_ADS_CONVERSION_ID,
      hasLabel: !!GOOGLE_ADS_CONVERSION_LABEL,
    })
  }
}

// Track Google Ads conversion only once per booking
export function trackGoogleAdsConversionOnce(bookingReference: string, totalValue: number) {
  trackGoogleAdsConversion(bookingReference, totalValue)
}
