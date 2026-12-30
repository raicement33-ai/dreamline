import { towns } from './towns'

export interface Corridor {
  id: string
  name: string
  orderedStops: string[] // Town names in order along the corridor
  baseFarePerKm: number // KES per km for standard class
  vipMultiplier: number
  businessMultiplier: number
  minimumFare: number
}

export const corridors: Corridor[] = [
  // Western Corridor: Nairobi → Busia (via Nakuru, Kericho, Kisumu, Kakamega, Bungoma)
  {
    id: 'western',
    name: 'Western Corridor',
    orderedStops: ['Nairobi', 'Nakuru', 'Kericho', 'Kisumu', 'Maseno', 'Luanda', 'Mumias', 'Kakamega', 'Bungoma', 'Webuye', 'Busia', 'Malaba'],
    baseFarePerKm: 4,
    vipMultiplier: 1.5,
    businessMultiplier: 1.3,
    minimumFare: 200,
  },
  // Nyanza Corridor (from Kericho branching)
  {
    id: 'nyanza-kisumu',
    name: 'Nyanza Corridor (Kisumu branch)',
    orderedStops: ['Kericho', 'Kisii', 'Oyugis', 'Keroka', 'Kendu Bay', 'Homa Bay'],
    baseFarePerKm: 4,
    vipMultiplier: 1.4,
    businessMultiplier: 1.2,
    minimumFare: 150,
  },
  // Nyanza Corridor (from Kisumu)
  {
    id: 'nyanza-siaya',
    name: 'Nyanza Corridor (Siaya branch)',
    orderedStops: ['Kisumu', 'Maseno', 'Yala', 'Ugunja', 'Bondo', 'Siaya', 'Bumala', 'Ndori', 'Nyadorera'],
    baseFarePerKm: 3.5,
    vipMultiplier: 1.4,
    businessMultiplier: 1.2,
    minimumFare: 150,
  },
  // Nairobi-Mombasa Corridor
  {
    id: 'coast-highway',
    name: 'Nairobi-Mombasa Highway',
    orderedStops: ['Nairobi', 'Eastleigh', 'Mlolongo', 'Machakos Junction', 'Mtito Andei', 'Mariakani', 'Mombasa'],
    baseFarePerKm: 3,
    vipMultiplier: 1.4,
    businessMultiplier: 1.2,
    minimumFare: 200,
  },
  // Coast Corridor (North Coast)
  {
    id: 'coast-north',
    name: 'North Coast',
    orderedStops: ['Mombasa', 'Mtwapa', 'Kilifi', 'Mavueni', 'Gede', 'Malindi', 'Mambrui', 'Minjila', 'Witu', 'Mpeketoni', 'Kibaoni', 'Hindi', 'Mokowe', 'Lamu'],
    baseFarePerKm: 5,
    vipMultiplier: 1.3,
    businessMultiplier: 1.2,
    minimumFare: 100,
  },
  // Coast Corridor (South Coast)
  {
    id: 'coast-south',
    name: 'South Coast',
    orderedStops: ['Mombasa', 'Nyali', 'Diani', 'Ukunda'],
    baseFarePerKm: 4,
    vipMultiplier: 1.3,
    businessMultiplier: 1.2,
    minimumFare: 100,
  },
  // Meru and Mount Kenya Corridor
  {
    id: 'mount-kenya',
    name: 'Mount Kenya Corridor',
    orderedStops: ['Mombasa', 'Kibwezi', 'Machakos', 'Kitui', 'Embu', 'Chuka', 'Maua', 'Meru'],
    baseFarePerKm: 3.5,
    vipMultiplier: 1.3,
    businessMultiplier: 1.2,
    minimumFare: 150,
  },
  // Cross-border Corridor
  {
    id: 'cross-border',
    name: 'Cross-border Corridor',
    orderedStops: ['Nairobi', 'Nakuru', 'Eldoret', 'Malaba', 'Jinja', 'Kampala'],
    baseFarePerKm: 3,
    vipMultiplier: 1.5,
    businessMultiplier: 1.3,
    minimumFare: 500,
  },
  // Rift Valley (Nairobi to Nakuru branch)
  {
    id: 'rift-valley-nakuru',
    name: 'Rift Valley (Nakuru)',
    orderedStops: ['Nairobi', 'Naivasha', 'Nakuru'],
    baseFarePerKm: 4,
    vipMultiplier: 1.3,
    businessMultiplier: 1.2,
    minimumFare: 150,
  },
  // Rift Valley (Nairobi to Eldoret branch)
  {
    id: 'rift-valley-eldoret',
    name: 'Rift Valley (Eldoret)',
    orderedStops: ['Nairobi', 'Nakuru', 'Eldoret', 'Kapsabet', 'Kitale'],
    baseFarePerKm: 3.5,
    vipMultiplier: 1.4,
    businessMultiplier: 1.2,
    minimumFare: 200,
  },
  // Eastern (Nairobi to Meru)
  {
    id: 'eastern-meru',
    name: 'Eastern (Meru)',
    orderedStops: ['Nairobi', 'Thika', 'Sagana', 'Murang\'a', 'Karatina', 'Nyeri', 'Meru'],
    baseFarePerKm: 3.5,
    vipMultiplier: 1.3,
    businessMultiplier: 1.2,
    minimumFare: 150,
  },
  // Eastern (Nairobi to Embu)
  {
    id: 'eastern-embu',
    name: 'Eastern (Embu)',
    orderedStops: ['Nairobi', 'Thika', 'Sagana', 'Embu'],
    baseFarePerKm: 3.5,
    vipMultiplier: 1.3,
    businessMultiplier: 1.2,
    minimumFare: 150,
  },
  // Eastern (Nairobi to Kitui)
  {
    id: 'eastern-kitui',
    name: 'Eastern (Kitui)',
    orderedStops: ['Nairobi', 'Machakos', 'Kitui'],
    baseFarePerKm: 3,
    vipMultiplier: 1.3,
    businessMultiplier: 1.2,
    minimumFare: 150,
  },
  // Eastern (Nairobi to Mombasa via Kibwezi)
  {
    id: 'eastern-kibwezi',
    name: 'Eastern (Kibwezi)',
    orderedStops: ['Nairobi', 'Machakos', 'Kibwezi', 'Mtito Andei', 'Mariakani', 'Mombasa'],
    baseFarePerKm: 3,
    vipMultiplier: 1.3,
    businessMultiplier: 1.2,
    minimumFare: 200,
  },
]

// Calculate fare between two stops on a corridor
export function calculateFare(corridor: Corridor, originName: string, destinationName: string, seatClass: 'standard' | 'vip' | 'business'): number {
  const originIndex = corridor.orderedStops.indexOf(originName)
  const destIndex = corridor.orderedStops.indexOf(destinationName)
  
  if (originIndex === -1 || destIndex === -1 || originIndex >= destIndex) {
    return corridor.minimumFare
  }
  
  // Calculate number of segments between stops
  const segments = destIndex - originIndex
  // Approximate distance: 50km per segment (this is simplified - in production use actual distances)
  const approximateDistance = segments * 50
  
  const baseFare = approximateDistance * corridor.baseFarePerKm
  let finalFare = baseFare
  
  if (seatClass === 'vip') {
    finalFare = baseFare * corridor.vipMultiplier
  } else if (seatClass === 'business') {
    finalFare = baseFare * corridor.businessMultiplier
  }
  
  return Math.max(Math.round(finalFare), corridor.minimumFare)
}

// Find all corridors that serve both origin and destination in the correct order
export function findCorridorsForJourney(originName: string, destinationName: string): Corridor[] {
  return corridors.filter(corridor => {
    const originIndex = corridor.orderedStops.indexOf(originName)
    const destIndex = corridor.orderedStops.indexOf(destinationName)
    return originIndex !== -1 && destIndex !== -1 && originIndex < destIndex
  })
}

// Get ordered stops between origin and destination
export function getJourneyStops(corridor: Corridor, originName: string, destinationName: string): string[] {
  const originIndex = corridor.orderedStops.indexOf(originName)
  const destIndex = corridor.orderedStops.indexOf(destinationName)
  if (originIndex === -1 || destIndex === -1 || originIndex >= destIndex) {
    return []
  }
  return corridor.orderedStops.slice(originIndex, destIndex + 1)
}

// Generate all possible route combinations from corridors (BOTH DIRECTIONS)
export function generateRoutesFromCorridors() {
  const generatedRoutes: Route[] = []
  let routeId = 1

  for (const corridor of corridors) {
    const stops = corridor.orderedStops
    
    // Generate all combinations of stops in FORWARD direction
    for (let i = 0; i < stops.length; i++) {
      for (let j = i + 1; j < stops.length; j++) {
        const origin = stops[i]
        const destination = stops[j]
        
        // Calculate approximate distance and duration
        const segments = j - i
        const distanceKm = segments * 50 // Simplified: 50km per segment
        const durationMinutes = segments * 60 // Simplified: 1 hour per segment
        
        // Calculate fares
        const fareStandard = Math.max(Math.round(distanceKm * corridor.baseFarePerKm), corridor.minimumFare)
        const fareVip = Math.round(fareStandard * corridor.vipMultiplier)
        const fareBusiness = Math.round(fareStandard * corridor.businessMultiplier)
        
        generatedRoutes.push({
          id: `c${routeId++}`,
          originName: origin,
          destinationName: destination,
          corridor: corridor.name,
          via: segments > 1 ? stops.slice(i + 1, j).join(', ') : (segments === 1 ? stops[i + 1] : ''),
          distanceKm,
          durationMinutes,
          fareStandard,
          fareVip,
          fareBusiness,
          fareVerified: false, // Generated routes are not verified
        })
      }
    }
    
    // Generate all combinations of stops in REVERSE direction
    for (let i = stops.length - 1; i > 0; i--) {
      for (let j = i - 1; j >= 0; j--) {
        const origin = stops[i]
        const destination = stops[j]
        
        // Calculate approximate distance and duration
        const segments = i - j
        const distanceKm = segments * 50 // Simplified: 50km per segment
        const durationMinutes = segments * 60 // Simplified: 1 hour per segment
        
        // Calculate fares
        const fareStandard = Math.max(Math.round(distanceKm * corridor.baseFarePerKm), corridor.minimumFare)
        const fareVip = Math.round(fareStandard * corridor.vipMultiplier)
        const fareBusiness = Math.round(fareStandard * corridor.businessMultiplier)
        
        // For reverse direction, via stops are in reverse order
        const viaStops = segments > 1 ? stops.slice(j + 1, i).reverse().join(', ') : (segments === 1 ? stops[j + 1] : '')
        
        generatedRoutes.push({
          id: `c${routeId++}`,
          originName: origin,
          destinationName: destination,
          corridor: corridor.name,
          via: viaStops,
          distanceKm,
          durationMinutes,
          fareStandard,
          fareVip,
          fareBusiness,
          fareVerified: false, // Generated routes are not verified
        })
      }
    }
  }
  
  return generatedRoutes
}

// Route interface for generated routes
interface Route {
  id: string
  originName: string
  destinationName: string
  corridor: string
  via: string
  distanceKm: number
  durationMinutes: number
  fareStandard: number
  fareVip: number
  fareBusiness?: number
  fareVerified: boolean
}
