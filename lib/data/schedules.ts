import { routes } from './routes'
import { buses } from './buses'

export interface Schedule {
  id: string
  routeId: string
  busId: string
  departureTime: string
  arrivalTime: string
  boardingPoints: string[]
  dropoffPoints: string[]
  scheduleVerified: boolean
}

// Specific departure times from requirements
const specificDepartures: Record<string, string[]> = {
  'Nairobi-Mombasa': ['08:30', '10:00', '19:30'],
  'Mombasa-Nairobi': ['08:30', '10:00', '13:30', '14:00', '14:30', '15:00', '15:30', '15:45'],
  'Nairobi-Malindi': ['19:00', '20:00'],
  'Malindi-Nairobi': ['19:15', '20:00'],
  'Nairobi-Voi': ['08:30', '10:00', '19:00', '19:30', '21:00'],
  'Voi-Nairobi': ['00:30', '00:40', '00:50', '01:00', '01:40', '01:50', '11:25', '13:00', '16:25', '17:00', '17:30'],
  'Nairobi-Kisii': ['15:30'],
  'Kisii-Nairobi': ['15:30'],
  'Nairobi-Homa Bay': ['23:45'],
  'Homa Bay-Nairobi': ['14:00'],
  'Nairobi-Busia': ['23:00'],
  'Busia-Nairobi': ['12:45', '13:30'],
  'Nairobi-Siaya': ['22:45', '23:40'],
  'Siaya-Nairobi': ['13:30'],
  'Nairobi-Kakamega': ['00:00'],
  'Kakamega-Nairobi': ['15:30'],
  'Bungoma-Nairobi': ['14:00'],
  'Nairobi-Kericho': ['01:00'],
  'Kericho-Nairobi': ['18:00'],
  'Eldoret-Nairobi': ['16:15', '16:30'],
  'Mombasa-Kisumu': ['13:30', '14:30', '15:00', '15:15', '16:30'],
  'Kisumu-Mombasa': ['15:15', '15:20', '16:10', '16:30'],
  'Mombasa-Eldoret': ['16:00'],
  'Eldoret-Mombasa': ['15:45'],
  'Kitale-Mombasa': ['15:00'],
  'Mombasa-Kitale': ['16:00'],
}

// Generate default departure times based on route distance
function generateDefaultDepartures(distanceKm: number): string[] {
  if (distanceKm < 150) {
    // Short routes: morning, afternoon, evening
    return ['08:00', '14:00', '18:00']
  } else if (distanceKm < 400) {
    // Medium routes: morning, afternoon, evening, night
    return ['07:00', '12:00', '16:00', '21:00']
  } else if (distanceKm < 700) {
    // Long routes: morning, evening, night
    return ['08:00', '15:00', '21:00']
  } else {
    // Very long routes: morning, night
    return ['08:00', '20:00']
  }
}

const schedules: Schedule[] = []

let scheduleIndex = 0
for (const route of routes) {
  const routeKey = `${route.originName}-${route.destinationName}`
  const departureTimes = specificDepartures[routeKey] || generateDefaultDepartures(route.distanceKm)
  
  for (const departureTime of departureTimes) {
    const [depHour, depMin] = departureTime.split(':').map(Number)
    const arrivalMin = depHour * 60 + depMin + route.durationMinutes
    const arrHour = Math.floor(arrivalMin / 60) % 24
    const arrMin = arrivalMin % 60
    const arrivalTime = `${String(arrHour).padStart(2, '0')}:${String(arrMin).padStart(2, '0')}`
    
    const bus = buses[scheduleIndex % buses.length]
    
    schedules.push({
      id: `s${scheduleIndex + 1}`,
      routeId: route.id,
      busId: bus.id,
      departureTime,
      arrivalTime,
      boardingPoints: [route.originName],
      dropoffPoints: [route.destinationName],
      scheduleVerified: specificDepartures[routeKey] !== undefined,
    })
    
    scheduleIndex++
  }
}

export { schedules }
