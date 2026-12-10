import mongoose from 'mongoose'
import {
  Town,
  Route,
  Bus,
  Schedule,
} from '../lib/db/schema-mongodb.js'

const MONGODB_URI = process.env.MONGODB_URI || process.env.DATABASE_URL

if (!MONGODB_URI) {
  console.error('Please set MONGODB_URI environment variable')
  process.exit(1)
}

await mongoose.connect(MONGODB_URI)
console.log('Connected to MongoDB')

// Clear existing data
await Town.deleteMany({})
await Route.deleteMany({})
await Bus.deleteMany({})
await Schedule.deleteMany({})
console.log('Cleared existing data')

// Towns
const towns = [
  // Coast
  { name: 'Mombasa', region: 'Coast' },
  { name: 'Malindi', region: 'Coast' },
  { name: 'Lamu', region: 'Coast' },
  { name: 'Diani', region: 'Coast' },
  { name: 'Kilifi', region: 'Coast' },
  { name: 'Voi', region: 'Coast' },
  { name: 'Mariakani', region: 'Coast' },
  { name: 'Kwale', region: 'Coast' },
  
  // Nairobi area
  { name: 'Nairobi', region: 'Nairobi' },
  { name: 'Thika', region: 'Nairobi' },
  { name: 'Juja', region: 'Nairobi' },
  { name: 'Ruiru', region: 'Nairobi' },
  { name: 'Kikuyu', region: 'Nairobi' },
  { name: 'Limuru', region: 'Nairobi' },
  { name: 'Athi River', region: 'Nairobi' },
  { name: 'Kitengela', region: 'Nairobi' },
  
  // Rift Valley
  { name: 'Nakuru', region: 'Rift Valley' },
  { name: 'Naivasha', region: 'Rift Valley' },
  { name: 'Eldoret', region: 'Rift Valley' },
  { name: 'Kericho', region: 'Rift Valley' },
  { name: 'Bomet', region: 'Rift Valley' },
  { name: 'Narok', region: 'Rift Valley' },
  { name: 'Kisii', region: 'Rift Valley' },
  { name: 'Kisumu', region: 'Rift Valley' },
  { name: 'Migori', region: 'Rift Valley' },
  { name: 'Homa Bay', region: 'Rift Valley' },
  { name: 'Kakamega', region: 'Rift Valley' },
  { name: 'Bungoma', region: 'Rift Valley' },
  { name: 'Webuye', region: 'Rift Valley' },
  { name: 'Kitale', region: 'Rift Valley' },
  { name: 'Eldama Ravine', region: 'Rift Valley' },
  { name: 'Kabarnet', region: 'Rift Valley' },
  { name: 'Moi\'s Bridge', region: 'Rift Valley' },
  
  // Eastern
  { name: 'Meru', region: 'Eastern' },
  { name: 'Embu', region: 'Eastern' },
  { name: 'Nyeri', region: 'Eastern' },
  { name: 'Karatina', region: 'Eastern' },
  { name: 'Murang\'a', region: 'Eastern' },
  { name: 'Sagana', region: 'Eastern' },
  { name: 'Machakos', region: 'Eastern' },
  { name: 'Makindu', region: 'Eastern' },
  { name: 'Mtito Andei', region: 'Eastern' },
  { name: 'Kibwezi', region: 'Eastern' },
  { name: 'Wote', region: 'Eastern' },
  { name: 'Garissa', region: 'Eastern' },
  { name: 'Mandera', region: 'Eastern' },
  { name: 'Wajir', region: 'Eastern' },
  { name: 'Isiolo', region: 'Eastern' },
  { name: 'Marsabit', region: 'Eastern' },
  { name: 'Lodwar', region: 'Eastern' },
  { name: 'Kakuma', region: 'Eastern' },
]

const townMap = new Map()
for (const town of towns) {
  const created = await Town.create(town)
  townMap.set(town.name, created._id.toString())
}
console.log(`Created ${towns.length} towns`)

// Buses
const buses = [
  { name: 'Dreamline Coach 1', fleetCode: 'DL001', seatClass: 'standard', seatLayout: '2-2', seatCount: 44, amenities: ['AC', 'WiFi', 'USB'] },
  { name: 'Dreamline Coach 2', fleetCode: 'DL002', seatClass: 'standard', seatLayout: '2-2', seatCount: 44, amenities: ['AC', 'WiFi', 'USB'] },
  { name: 'Dreamline Coach 3', fleetCode: 'DL003', seatClass: 'standard', seatLayout: '2-2', seatCount: 44, amenities: ['AC', 'WiFi', 'USB'] },
  { name: 'Dreamline VIP 1', fleetCode: 'DLV01', seatClass: 'vip', seatLayout: '1-2', seatCount: 33, amenities: ['AC', 'WiFi', 'USB', 'Reclining Seats', 'Snacks'] },
  { name: 'Dreamline VIP 2', fleetCode: 'DLV02', seatClass: 'vip', seatLayout: '1-2', seatCount: 33, amenities: ['AC', 'WiFi', 'USB', 'Reclining Seats', 'Snacks'] },
]

const busMap = new Map()
for (const bus of buses) {
  const created = await Bus.create(bus)
  busMap.set(bus.fleetCode, created._id.toString())
}
console.log(`Created ${buses.length} buses`)

// Routes (Indicative fares and times - marked as unverified)
const routes = [
  // Nairobi to Coast
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Mombasa'), corridor: 'Nairobi-Mombasa', via: 'Voi', distanceKm: 480, durationMinutes: 480, fareStandard: 1200, fareVip: 1800 },
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Malindi'), corridor: 'Nairobi-Mombasa', via: 'Mombasa', distanceKm: 560, durationMinutes: 540, fareStandard: 1400, fareVip: 2100 },
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Diani'), corridor: 'Nairobi-Mombasa', via: 'Mombasa', distanceKm: 520, durationMinutes: 500, fareStandard: 1300, fareVip: 1950 },
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Kilifi'), corridor: 'Nairobi-Mombasa', via: 'Mombasa', distanceKm: 500, durationMinutes: 490, fareStandard: 1250, fareVip: 1875 },
  
  // Nairobi to Western
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Kisumu'), corridor: 'Nairobi-Kisumu', via: 'Kericho', distanceKm: 350, durationMinutes: 360, fareStandard: 1000, fareVip: 1500 },
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Kakamega'), corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 400, durationMinutes: 420, fareStandard: 1100, fareVip: 1650 },
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Bungoma'), corridor: 'Nairobi-Kisumu', via: 'Kakamega', distanceKm: 450, durationMinutes: 480, fareStandard: 1200, fareVip: 1800 },
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Webuye'), corridor: 'Nairobi-Kisumu', via: 'Bungoma', distanceKm: 470, durationMinutes: 500, fareStandard: 1250, fareVip: 1875 },
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Eldoret'), corridor: 'Nairobi-Eldoret', via: 'Nakuru', distanceKm: 310, durationMinutes: 330, fareStandard: 900, fareVip: 1350 },
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Kitale'), corridor: 'Nairobi-Eldoret', via: 'Eldoret', distanceKm: 380, durationMinutes: 420, fareStandard: 1000, fareVip: 1500 },
  
  // Nairobi to Rift Valley
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Nakuru'), corridor: 'Nairobi-Nakuru', via: '', distanceKm: 160, durationMinutes: 180, fareStandard: 500, fareVip: 750 },
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Naivasha'), corridor: 'Nairobi-Nakuru', via: '', distanceKm: 130, durationMinutes: 150, fareStandard: 400, fareVip: 600 },
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Kericho'), corridor: 'Nairobi-Kisumu', via: 'Nakuru', distanceKm: 260, durationMinutes: 300, fareStandard: 750, fareVip: 1125 },
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Narok'), corridor: 'Nairobi-Maasai Mara', via: '', distanceKm: 150, durationMinutes: 180, fareStandard: 450, fareVip: 675 },
  
  // Nairobi to Nyanza
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Kisii'), corridor: 'Nairobi-Kisumu', via: 'Kericho', distanceKm: 320, durationMinutes: 360, fareStandard: 950, fareVip: 1425 },
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Migori'), corridor: 'Nairobi-Kisumu', via: 'Kisii', distanceKm: 380, durationMinutes: 420, fareStandard: 1100, fareVip: 1650 },
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Homa Bay'), corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 390, durationMinutes: 440, fareStandard: 1150, fareVip: 1725 },
  
  // Nairobi to Eastern
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Meru'), corridor: 'Nairobi-Meru', via: '', distanceKm: 250, durationMinutes: 300, fareStandard: 700, fareVip: 1050 },
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Embu'), corridor: 'Nairobi-Meru', via: '', distanceKm: 120, durationMinutes: 150, fareStandard: 350, fareVip: 525 },
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Nyeri'), corridor: 'Nairobi-Nyeri', via: '', distanceKm: 150, durationMinutes: 180, fareStandard: 450, fareVip: 675 },
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Machakos'), corridor: 'Nairobi-Machakos', via: '', distanceKm: 60, durationMinutes: 90, fareStandard: 200, fareVip: 300 },
  { originId: townMap.get('Nairobi'), destinationId: townMap.get('Makindu'), corridor: 'Nairobi-Mombasa', via: '', distanceKm: 180, durationMinutes: 210, fareStandard: 500, fareVip: 750 },
  
  // Mombasa to other Coast towns
  { originId: townMap.get('Mombasa'), destinationId: townMap.get('Malindi'), corridor: 'Coast', via: '', distanceKm: 120, durationMinutes: 150, fareStandard: 350, fareVip: 525 },
  { originId: townMap.get('Mombasa'), destinationId: townMap.get('Lamu'), corridor: 'Coast', via: 'Malindi', distanceKm: 200, durationMinutes: 240, fareStandard: 550, fareVip: 825 },
  { originId: townMap.get('Mombasa'), destinationId: townMap.get('Diani'), corridor: 'Coast', via: '', distanceKm: 35, durationMinutes: 60, fareStandard: 150, fareVip: 225 },
  { originId: townMap.get('Mombasa'), destinationId: townMap.get('Kilifi'), corridor: 'Coast', via: '', distanceKm: 55, durationMinutes: 75, fareStandard: 200, fareVip: 300 },
  { originId: townMap.get('Mombasa'), destinationId: townMap.get('Voi'), corridor: 'Nairobi-Mombasa', via: '', distanceKm: 160, durationMinutes: 180, fareStandard: 450, fareVip: 675 },
  
  // Kisumu to surrounding
  { originId: townMap.get('Kisumu'), destinationId: townMap.get('Kakamega'), corridor: 'Western', via: '', distanceKm: 60, durationMinutes: 90, fareStandard: 200, fareVip: 300 },
  { originId: townMap.get('Kisumu'), destinationId: townMap.get('Bungoma'), corridor: 'Western', via: 'Kakamega', distanceKm: 140, durationMinutes: 180, fareStandard: 400, fareVip: 600 },
  { originId: townMap.get('Kisumu'), destinationId: townMap.get('Kisii'), corridor: 'Nyanza', via: '', distanceKm: 90, durationMinutes: 120, fareStandard: 250, fareVip: 375 },
  { originId: townMap.get('Kisumu'), destinationId: townMap.get('Homa Bay'), corridor: 'Nyanza', via: '', distanceKm: 50, durationMinutes: 75, fareStandard: 150, fareVip: 225 },
  
  // Nakuru to surrounding
  { originId: townMap.get('Nakuru'), destinationId: townMap.get('Naivasha'), corridor: 'Rift Valley', via: '', distanceKm: 70, durationMinutes: 90, fareStandard: 200, fareVip: 300 },
  { originId: townMap.get('Nakuru'), destinationId: townMap.get('Kericho'), corridor: 'Rift Valley', via: '', distanceKm: 100, durationMinutes: 120, fareStandard: 300, fareVip: 450 },
  { originId: townMap.get('Nakuru'), destinationId: townMap.get('Eldoret'), corridor: 'Rift Valley', via: '', distanceKm: 150, durationMinutes: 180, fareStandard: 450, fareVip: 675 },
  
  // Return routes
  { originId: townMap.get('Mombasa'), destinationId: townMap.get('Nairobi'), corridor: 'Nairobi-Mombasa', via: 'Voi', distanceKm: 480, durationMinutes: 480, fareStandard: 1200, fareVip: 1800 },
  { originId: townMap.get('Kisumu'), destinationId: townMap.get('Nairobi'), corridor: 'Nairobi-Kisumu', via: 'Kericho', distanceKm: 350, durationMinutes: 360, fareStandard: 1000, fareVip: 1500 },
  { originId: townMap.get('Eldoret'), destinationId: townMap.get('Nairobi'), corridor: 'Nairobi-Eldoret', via: 'Nakuru', distanceKm: 310, durationMinutes: 330, fareStandard: 900, fareVip: 1350 },
  { originId: townMap.get('Meru'), destinationId: townMap.get('Nairobi'), corridor: 'Nairobi-Meru', via: '', distanceKm: 250, durationMinutes: 300, fareStandard: 700, fareVip: 1050 },
  { originId: townMap.get('Nyeri'), destinationId: townMap.get('Nairobi'), corridor: 'Nairobi-Nyeri', via: '', distanceKm: 150, durationMinutes: 180, fareStandard: 450, fareVip: 675 },
]

const routeMap = new Map()
for (const route of routes) {
  const created = await Route.create({
    ...route,
    fareVerified: false, // Mark as unverified
  })
  routeMap.set(`${route.originId}-${route.destinationId}`, created._id.toString())
}
console.log(`Created ${routes.length} routes`)

// Schedules (Indicative times - marked as unverified)
const schedules = []
const times = ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00']

let i = 0
for (const [routeKey, routeId] of routeMap.entries()) {
  const [originId, destId] = routeKey.split('-')
  const fromTown = towns.find(t => t._id.toString() === originId)
  const toTown = towns.find(t => t._id.toString() === destId)
  const route = routes.find(r => r.originId === originId && r.destinationId === destId)
  
  if (!fromTown || !toTown || !route) continue
  
  // Add 2-3 schedules per route
  const numSchedules = 2 + (i % 2)
  for (let j = 0; j < numSchedules; j++) {
    const departureTime = times[(i + j * 6) % times.length]
    const [depHour, depMin] = departureTime.split(':').map(Number)
    const arrivalMin = depHour * 60 + depMin + route.durationMinutes
    const arrHour = Math.floor(arrivalMin / 60) % 24
    const arrMin = arrivalMin % 60
    const arrivalTime = `${String(arrHour).padStart(2, '0')}:${String(arrMin).padStart(2, '0')}`
    
    const bus = buses[i % buses.length]
    const busId = busMap.get(bus.fleetCode)
    
    schedules.push({
      routeId,
      busId,
      departureTime,
      arrivalTime,
      boardingPoints: [fromTown.name],
      dropoffPoints: [toTown.name],
      scheduleVerified: false, // Mark as unverified
    })
  }
  i++
}

const createdSchedules = await Schedule.insertMany(schedules)
console.log(`Created ${createdSchedules.length} schedules`)

console.log('MongoDB seed completed successfully!')
process.exit(0)
