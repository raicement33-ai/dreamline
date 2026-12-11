import { towns } from './towns'

export interface Route {
  id: string
  originName: string
  destinationName: string
  corridor: string
  via: string
  distanceKm: number
  durationMinutes: number
  fareStandard: number
  fareVip: number
  fareVerified: boolean
}

export const routes: Route[] = [
  // Nairobi to Coast
  { id: 'r1', originName: 'Nairobi', destinationName: 'Mombasa', corridor: 'Nairobi-Mombasa', via: 'Voi', distanceKm: 480, durationMinutes: 480, fareStandard: 1200, fareVip: 1800, fareVerified: false },
  { id: 'r2', originName: 'Nairobi', destinationName: 'Malindi', corridor: 'Nairobi-Mombasa', via: 'Mombasa', distanceKm: 560, durationMinutes: 540, fareStandard: 1400, fareVip: 2100, fareVerified: false },
  { id: 'r3', originName: 'Nairobi', destinationName: 'Diani', corridor: 'Nairobi-Mombasa', via: 'Mombasa', distanceKm: 520, durationMinutes: 500, fareStandard: 1300, fareVip: 1950, fareVerified: false },
  { id: 'r4', originName: 'Nairobi', destinationName: 'Kilifi', corridor: 'Nairobi-Mombasa', via: 'Mombasa', distanceKm: 500, durationMinutes: 490, fareStandard: 1250, fareVip: 1875, fareVerified: false },
  
  // Nairobi to Western
  { id: 'r5', originName: 'Nairobi', destinationName: 'Kisumu', corridor: 'Nairobi-Kisumu', via: 'Kericho', distanceKm: 350, durationMinutes: 360, fareStandard: 1000, fareVip: 1500, fareVerified: false },
  { id: 'r6', originName: 'Nairobi', destinationName: 'Kakamega', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 400, durationMinutes: 420, fareStandard: 1100, fareVip: 1650, fareVerified: false },
  { id: 'r7', originName: 'Nairobi', destinationName: 'Bungoma', corridor: 'Nairobi-Kisumu', via: 'Kakamega', distanceKm: 450, durationMinutes: 480, fareStandard: 1200, fareVip: 1800, fareVerified: false },
  { id: 'r8', originName: 'Nairobi', destinationName: 'Webuye', corridor: 'Nairobi-Kisumu', via: 'Bungoma', distanceKm: 470, durationMinutes: 500, fareStandard: 1250, fareVip: 1875, fareVerified: false },
  { id: 'r9', originName: 'Nairobi', destinationName: 'Eldoret', corridor: 'Nairobi-Eldoret', via: 'Nakuru', distanceKm: 310, durationMinutes: 330, fareStandard: 900, fareVip: 1350, fareVerified: false },
  { id: 'r10', originName: 'Nairobi', destinationName: 'Kitale', corridor: 'Nairobi-Eldoret', via: 'Eldoret', distanceKm: 380, durationMinutes: 420, fareStandard: 1000, fareVip: 1500, fareVerified: false },
  
  // Nairobi to Rift Valley
  { id: 'r11', originName: 'Nairobi', destinationName: 'Nakuru', corridor: 'Nairobi-Nakuru', via: '', distanceKm: 160, durationMinutes: 180, fareStandard: 500, fareVip: 750, fareVerified: false },
  { id: 'r12', originName: 'Nairobi', destinationName: 'Naivasha', corridor: 'Nairobi-Nakuru', via: '', distanceKm: 130, durationMinutes: 150, fareStandard: 400, fareVip: 600, fareVerified: false },
  { id: 'r13', originName: 'Nairobi', destinationName: 'Kericho', corridor: 'Nairobi-Kisumu', via: 'Nakuru', distanceKm: 260, durationMinutes: 300, fareStandard: 750, fareVip: 1125, fareVerified: false },
  { id: 'r14', originName: 'Nairobi', destinationName: 'Narok', corridor: 'Nairobi-Maasai Mara', via: '', distanceKm: 150, durationMinutes: 180, fareStandard: 450, fareVip: 675, fareVerified: false },
  
  // Nairobi to Nyanza
  { id: 'r15', originName: 'Nairobi', destinationName: 'Kisii', corridor: 'Nairobi-Kisumu', via: 'Kericho', distanceKm: 320, durationMinutes: 360, fareStandard: 950, fareVip: 1425, fareVerified: false },
  { id: 'r16', originName: 'Nairobi', destinationName: 'Migori', corridor: 'Nairobi-Kisumu', via: 'Kisii', distanceKm: 380, durationMinutes: 420, fareStandard: 1100, fareVip: 1650, fareVerified: false },
  { id: 'r17', originName: 'Nairobi', destinationName: 'Homa Bay', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 390, durationMinutes: 440, fareStandard: 1150, fareVip: 1725, fareVerified: false },
  
  // Nairobi to Eastern
  { id: 'r18', originName: 'Nairobi', destinationName: 'Meru', corridor: 'Nairobi-Meru', via: '', distanceKm: 250, durationMinutes: 300, fareStandard: 700, fareVip: 1050, fareVerified: false },
  { id: 'r19', originName: 'Nairobi', destinationName: 'Embu', corridor: 'Nairobi-Meru', via: '', distanceKm: 120, durationMinutes: 150, fareStandard: 350, fareVip: 525, fareVerified: false },
  { id: 'r20', originName: 'Nairobi', destinationName: 'Nyeri', corridor: 'Nairobi-Nyeri', via: '', distanceKm: 150, durationMinutes: 180, fareStandard: 450, fareVip: 675, fareVerified: false },
  { id: 'r21', originName: 'Nairobi', destinationName: 'Machakos', corridor: 'Nairobi-Machakos', via: '', distanceKm: 60, durationMinutes: 90, fareStandard: 200, fareVip: 300, fareVerified: false },
  { id: 'r22', originName: 'Nairobi', destinationName: 'Makindu', corridor: 'Nairobi-Mombasa', via: '', distanceKm: 180, durationMinutes: 210, fareStandard: 500, fareVip: 750, fareVerified: false },
  
  // Mombasa to other Coast towns
  { id: 'r23', originName: 'Mombasa', destinationName: 'Malindi', corridor: 'Coast', via: '', distanceKm: 120, durationMinutes: 150, fareStandard: 350, fareVip: 525, fareVerified: false },
  { id: 'r24', originName: 'Mombasa', destinationName: 'Lamu', corridor: 'Coast', via: 'Malindi', distanceKm: 200, durationMinutes: 240, fareStandard: 550, fareVip: 825, fareVerified: false },
  { id: 'r25', originName: 'Mombasa', destinationName: 'Diani', corridor: 'Coast', via: '', distanceKm: 35, durationMinutes: 60, fareStandard: 150, fareVip: 225, fareVerified: false },
  { id: 'r26', originName: 'Mombasa', destinationName: 'Kilifi', corridor: 'Coast', via: '', distanceKm: 55, durationMinutes: 75, fareStandard: 200, fareVip: 300, fareVerified: false },
  { id: 'r27', originName: 'Mombasa', destinationName: 'Voi', corridor: 'Nairobi-Mombasa', via: '', distanceKm: 160, durationMinutes: 180, fareStandard: 450, fareVip: 675, fareVerified: false },
  
  // Kisumu to surrounding
  { id: 'r28', originName: 'Kisumu', destinationName: 'Kakamega', corridor: 'Western', via: '', distanceKm: 60, durationMinutes: 90, fareStandard: 200, fareVip: 300, fareVerified: false },
  { id: 'r29', originName: 'Kisumu', destinationName: 'Bungoma', corridor: 'Western', via: 'Kakamega', distanceKm: 140, durationMinutes: 180, fareStandard: 400, fareVip: 600, fareVerified: false },
  { id: 'r30', originName: 'Kisumu', destinationName: 'Kisii', corridor: 'Nyanza', via: '', distanceKm: 90, durationMinutes: 120, fareStandard: 250, fareVip: 375, fareVerified: false },
  { id: 'r31', originName: 'Kisumu', destinationName: 'Homa Bay', corridor: 'Nyanza', via: '', distanceKm: 50, durationMinutes: 75, fareStandard: 150, fareVip: 225, fareVerified: false },
  
  // Nakuru to surrounding
  { id: 'r32', originName: 'Nakuru', destinationName: 'Naivasha', corridor: 'Rift Valley', via: '', distanceKm: 70, durationMinutes: 90, fareStandard: 200, fareVip: 300, fareVerified: false },
  { id: 'r33', originName: 'Nakuru', destinationName: 'Kericho', corridor: 'Rift Valley', via: '', distanceKm: 100, durationMinutes: 120, fareStandard: 300, fareVip: 450, fareVerified: false },
  { id: 'r34', originName: 'Nakuru', destinationName: 'Eldoret', corridor: 'Rift Valley', via: '', distanceKm: 150, durationMinutes: 180, fareStandard: 450, fareVip: 675, fareVerified: false },
  
  // Return routes
  { id: 'r35', originName: 'Mombasa', destinationName: 'Nairobi', corridor: 'Nairobi-Mombasa', via: 'Voi', distanceKm: 480, durationMinutes: 480, fareStandard: 1200, fareVip: 1800, fareVerified: false },
  { id: 'r36', originName: 'Kisumu', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Kericho', distanceKm: 350, durationMinutes: 360, fareStandard: 1000, fareVip: 1500, fareVerified: false },
  { id: 'r37', originName: 'Eldoret', destinationName: 'Nairobi', corridor: 'Nairobi-Eldoret', via: 'Nakuru', distanceKm: 310, durationMinutes: 330, fareStandard: 900, fareVip: 1350, fareVerified: false },
  { id: 'r38', originName: 'Meru', destinationName: 'Nairobi', corridor: 'Nairobi-Meru', via: '', distanceKm: 250, durationMinutes: 300, fareStandard: 700, fareVip: 1050, fareVerified: false },
  { id: 'r39', originName: 'Nyeri', destinationName: 'Nairobi', corridor: 'Nairobi-Nyeri', via: '', distanceKm: 150, durationMinutes: 180, fareStandard: 450, fareVip: 675, fareVerified: false },
]

export const routeMap = new Map(routes.map(r => [`${r.originName}-${r.destinationName}`, r]))
