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
  // Standard Class buses - expanded fleet for better coverage
  { id: 'bus1', name: 'Dreamline Coach 1', fleetCode: 'DL001', seatClass: 'standard', seatLayout: '2-2', seatCount: 52, amenities: ['AC', 'WiFi', 'USB', 'Television'] },
  { id: 'bus2', name: 'Dreamline Coach 2', fleetCode: 'DL002', seatClass: 'standard', seatLayout: '2-2', seatCount: 54, amenities: ['AC', 'WiFi', 'USB', 'Television'] },
  { id: 'bus3', name: 'Dreamline Coach 3', fleetCode: 'DL003', seatClass: 'standard', seatLayout: '2-2', seatCount: 56, amenities: ['AC', 'WiFi', 'USB', 'Television'] },
  { id: 'bus4', name: 'Dreamline Coach 4', fleetCode: 'DL004', seatClass: 'standard', seatLayout: '2-2', seatCount: 50, amenities: ['AC', 'WiFi', 'USB', 'Television'] },
  { id: 'bus8', name: 'Dreamline Coach 5', fleetCode: 'DL005', seatClass: 'standard', seatLayout: '2-2', seatCount: 52, amenities: ['AC', 'WiFi', 'USB', 'Television'] },
  { id: 'bus9', name: 'Dreamline Coach 6', fleetCode: 'DL006', seatClass: 'standard', seatLayout: '2-2', seatCount: 54, amenities: ['AC', 'WiFi', 'USB', 'Television'] },
  { id: 'bus10', name: 'Dreamline Coach 7', fleetCode: 'DL007', seatClass: 'standard', seatLayout: '2-2', seatCount: 56, amenities: ['AC', 'WiFi', 'USB', 'Television'] },
  { id: 'bus11', name: 'Dreamline Coach 8', fleetCode: 'DL008', seatClass: 'standard', seatLayout: '2-2', seatCount: 50, amenities: ['AC', 'WiFi', 'USB', 'Television'] },
  { id: 'bus12', name: 'Dreamline Coach 9', fleetCode: 'DL009', seatClass: 'standard', seatLayout: '2-2', seatCount: 52, amenities: ['AC', 'WiFi', 'USB', 'Television'] },
  { id: 'bus13', name: 'Dreamline Coach 10', fleetCode: 'DL010', seatClass: 'standard', seatLayout: '2-2', seatCount: 54, amenities: ['AC', 'WiFi', 'USB', 'Television'] },
  { id: 'bus14', name: 'Dreamline Coach 11', fleetCode: 'DL011', seatClass: 'standard', seatLayout: '2-2', seatCount: 56, amenities: ['AC', 'WiFi', 'USB', 'Television'] },
  { id: 'bus15', name: 'Dreamline Coach 12', fleetCode: 'DL012', seatClass: 'standard', seatLayout: '2-2', seatCount: 50, amenities: ['AC', 'WiFi', 'USB', 'Television'] },
  // VIP Class buses
  { id: 'bus5', name: 'Dreamline VIP 1', fleetCode: 'DLV01', seatClass: 'vip', seatLayout: '1-2', seatCount: 36, amenities: ['AC', 'WiFi', 'USB', 'Reclining Seats', 'Snacks', 'Television'] },
  { id: 'bus6', name: 'Dreamline VIP 2', fleetCode: 'DLV02', seatClass: 'vip', seatLayout: '1-2', seatCount: 36, amenities: ['AC', 'WiFi', 'USB', 'Reclining Seats', 'Snacks', 'Television'] },
  // Business Class buses
  { id: 'bus7', name: 'Dreamline Business 1', fleetCode: 'DLB01', seatClass: 'business', seatLayout: '2-2', seatCount: 48, amenities: ['AC', 'WiFi', 'USB', 'Reclining Seats', 'Television'] },
  { id: 'bus16', name: 'Dreamline Business 2', fleetCode: 'DLB02', seatClass: 'business', seatLayout: '2-2', seatCount: 48, amenities: ['AC', 'WiFi', 'USB', 'Reclining Seats', 'Television'] },
]

export const busMap = new Map(buses.map(b => [b.fleetCode, b]))
