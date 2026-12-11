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

const times = ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00']

const schedules: Schedule[] = []

let i = 0
for (const route of routes) {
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
    
    schedules.push({
      id: `s${schedules.length + 1}`,
      routeId: route.id,
      busId: bus.id,
      departureTime,
      arrivalTime,
      boardingPoints: [route.originName],
      dropoffPoints: [route.destinationName],
      scheduleVerified: false,
    })
  }
  i++
}

export { schedules }
