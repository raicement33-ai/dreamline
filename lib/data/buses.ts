import { towns } from './towns'

export interface Bus {
  id: string
  name: string
  fleetCode: string
  seatClass: 'standard' | 'vip' | 'business'
  seatLayout: string
  seatCount: number
  amenities: string[]
}

export const buses: Bus[] = [
  { id: 'bus1', name: 'Dreamline Coach 1', fleetCode: 'DL001', seatClass: 'standard', seatLayout: '2-2', seatCount: 52, amenities: ['AC', 'WiFi', 'USB', 'Television'] },
  { id: 'bus2', name: 'Dreamline Coach 2', fleetCode: 'DL002', seatClass: 'standard', seatLayout: '2-2', seatCount: 54, amenities: ['AC', 'WiFi', 'USB', 'Television'] },
  { id: 'bus3', name: 'Dreamline Coach 3', fleetCode: 'DL003', seatClass: 'standard', seatLayout: '2-2', seatCount: 56, amenities: ['AC', 'WiFi', 'USB', 'Television'] },
  { id: 'bus4', name: 'Dreamline Coach 4', fleetCode: 'DL004', seatClass: 'standard', seatLayout: '2-2', seatCount: 50, amenities: ['AC', 'WiFi', 'USB', 'Television'] },
  { id: 'bus5', name: 'Dreamline VIP 1', fleetCode: 'DLV01', seatClass: 'vip', seatLayout: '1-2', seatCount: 36, amenities: ['AC', 'WiFi', 'USB', 'Reclining Seats', 'Snacks', 'Television'] },
  { id: 'bus6', name: 'Dreamline VIP 2', fleetCode: 'DLV02', seatClass: 'vip', seatLayout: '1-2', seatCount: 36, amenities: ['AC', 'WiFi', 'USB', 'Reclining Seats', 'Snacks', 'Television'] },
  { id: 'bus7', name: 'Dreamline Business 1', fleetCode: 'DLB01', seatClass: 'business', seatLayout: '2-2', seatCount: 48, amenities: ['AC', 'WiFi', 'USB', 'Reclining Seats', 'Television'] },
]

export const busMap = new Map(buses.map(b => [b.fleetCode, b]))
