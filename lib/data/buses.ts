import { towns } from './towns'

export interface Bus {
  id: string
  name: string
  fleetCode: string
  seatClass: 'standard' | 'vip'
  seatLayout: string
  seatCount: number
  amenities: string[]
}

export const buses: Bus[] = [
  { id: 'bus1', name: 'Dreamline Coach 1', fleetCode: 'DL001', seatClass: 'standard', seatLayout: '2-2', seatCount: 44, amenities: ['AC', 'WiFi', 'USB'] },
  { id: 'bus2', name: 'Dreamline Coach 2', fleetCode: 'DL002', seatClass: 'standard', seatLayout: '2-2', seatCount: 44, amenities: ['AC', 'WiFi', 'USB'] },
  { id: 'bus3', name: 'Dreamline Coach 3', fleetCode: 'DL003', seatClass: 'standard', seatLayout: '2-2', seatCount: 44, amenities: ['AC', 'WiFi', 'USB'] },
  { id: 'bus4', name: 'Dreamline VIP 1', fleetCode: 'DLV01', seatClass: 'vip', seatLayout: '1-2', seatCount: 33, amenities: ['AC', 'WiFi', 'USB', 'Reclining Seats', 'Snacks'] },
  { id: 'bus5', name: 'Dreamline VIP 2', fleetCode: 'DLV02', seatClass: 'vip', seatLayout: '1-2', seatCount: 33, amenities: ['AC', 'WiFi', 'USB', 'Reclining Seats', 'Snacks'] },
]

export const busMap = new Map(buses.map(b => [b.fleetCode, b]))
