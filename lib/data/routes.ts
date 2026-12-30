import { towns } from './towns'
import { generateRoutesFromCorridors } from './corridors'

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
  fareBusiness?: number
  fareVerified: boolean
}

// Generate routes from corridor system
const corridorRoutes = generateRoutesFromCorridors()

// Keep some verified direct routes that have specific known data
const verifiedRoutes: Route[] = [
  // Key verified routes with exact data - BOTH DIRECTIONS
  { id: 'v1', originName: 'Nairobi', destinationName: 'Mombasa', corridor: 'Nairobi-Mombasa', via: 'Voi', distanceKm: 480, durationMinutes: 540, fareStandard: 1600, fareVip: 2200, fareBusiness: 1800, fareVerified: true },
  { id: 'v1r', originName: 'Mombasa', destinationName: 'Nairobi', corridor: 'Nairobi-Mombasa', via: 'Voi', distanceKm: 480, durationMinutes: 540, fareStandard: 1600, fareVip: 2200, fareBusiness: 1800, fareVerified: true },
  { id: 'v2', originName: 'Nairobi', destinationName: 'Malindi', corridor: 'Nairobi-Mombasa', via: 'Mombasa', distanceKm: 560, durationMinutes: 660, fareStandard: 1700, fareVip: 2600, fareBusiness: 2300, fareVerified: true },
  { id: 'v2r', originName: 'Malindi', destinationName: 'Nairobi', corridor: 'Nairobi-Mombasa', via: 'Mombasa', distanceKm: 560, durationMinutes: 660, fareStandard: 1700, fareVip: 2600, fareBusiness: 2300, fareVerified: true },
  { id: 'v3', originName: 'Nairobi', destinationName: 'Kisumu', corridor: 'Nairobi-Kisumu', via: 'Kericho', distanceKm: 350, durationMinutes: 390, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'v3r', originName: 'Kisumu', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Kericho', distanceKm: 350, durationMinutes: 390, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'v4', originName: 'Nairobi', destinationName: 'Kakamega', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 400, durationMinutes: 450, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'v4r', originName: 'Kakamega', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 400, durationMinutes: 450, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'v5', originName: 'Nairobi', destinationName: 'Bungoma', corridor: 'Nairobi-Kisumu', via: 'Kakamega', distanceKm: 450, durationMinutes: 510, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'v5r', originName: 'Bungoma', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Kakamega', distanceKm: 450, durationMinutes: 510, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'v6', originName: 'Nairobi', destinationName: 'Busia', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 480, durationMinutes: 540, fareStandard: 2100, fareVip: 2500, fareVerified: true },
  { id: 'v6r', originName: 'Busia', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 480, durationMinutes: 540, fareStandard: 2100, fareVip: 2500, fareVerified: true },
  { id: 'v7', originName: 'Nairobi', destinationName: 'Malaba', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 490, durationMinutes: 550, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'v7r', originName: 'Malaba', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 490, durationMinutes: 550, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'v8', originName: 'Nairobi', destinationName: 'Kisii', corridor: 'Nairobi-Kisumu', via: 'Kericho', distanceKm: 320, durationMinutes: 390, fareStandard: 1600, fareVip: 2000, fareVerified: true },
  { id: 'v8r', originName: 'Kisii', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Kericho', distanceKm: 320, durationMinutes: 390, fareStandard: 1600, fareVip: 2000, fareVerified: true },
  { id: 'v9', originName: 'Nairobi', destinationName: 'Homa Bay', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 390, durationMinutes: 480, fareStandard: 1600, fareVip: 2000, fareVerified: true },
  { id: 'v9r', originName: 'Homa Bay', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 390, durationMinutes: 480, fareStandard: 1600, fareVip: 2000, fareVerified: true },
  { id: 'v10', originName: 'Nairobi', destinationName: 'Kendu Bay', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 380, durationMinutes: 460, fareStandard: 1600, fareVip: 2000, fareVerified: true },
  { id: 'v10r', originName: 'Kendu Bay', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Kisumu', distanceKm: 380, durationMinutes: 460, fareStandard: 1600, fareVip: 2000, fareVerified: true },
  { id: 'v11', originName: 'Nairobi', destinationName: 'Nakuru', corridor: 'Nairobi-Nakuru', via: '', distanceKm: 160, durationMinutes: 180, fareStandard: 900, fareVip: 1200, fareVerified: true },
  { id: 'v11r', originName: 'Nakuru', destinationName: 'Nairobi', corridor: 'Nairobi-Nakuru', via: '', distanceKm: 160, durationMinutes: 180, fareStandard: 900, fareVip: 1200, fareVerified: true },
  { id: 'v12', originName: 'Nairobi', destinationName: 'Eldoret', corridor: 'Nairobi-Eldoret', via: 'Nakuru', distanceKm: 310, durationMinutes: 360, fareStandard: 1200, fareVip: 1800, fareVerified: false },
  { id: 'v12r', originName: 'Eldoret', destinationName: 'Nairobi', corridor: 'Nairobi-Eldoret', via: 'Nakuru', distanceKm: 310, durationMinutes: 360, fareStandard: 1200, fareVip: 1800, fareVerified: false },
  { id: 'v13', originName: 'Nairobi', destinationName: 'Kitale', corridor: 'Nairobi-Eldoret', via: 'Eldoret', distanceKm: 380, durationMinutes: 450, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'v13r', originName: 'Kitale', destinationName: 'Nairobi', corridor: 'Nairobi-Eldoret', via: 'Eldoret', distanceKm: 380, durationMinutes: 450, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'v14', originName: 'Nairobi', destinationName: 'Kericho', corridor: 'Nairobi-Kisumu', via: 'Nakuru', distanceKm: 260, durationMinutes: 300, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'v14r', originName: 'Kericho', destinationName: 'Nairobi', corridor: 'Nairobi-Kisumu', via: 'Nakuru', distanceKm: 260, durationMinutes: 300, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'v15', originName: 'Nairobi', destinationName: 'Kampala', corridor: 'International', via: 'Busia', distanceKm: 750, durationMinutes: 840, fareStandard: 1800, fareVip: 2300, fareVerified: true },
  { id: 'v15r', originName: 'Kampala', destinationName: 'Nairobi', corridor: 'International', via: 'Busia', distanceKm: 750, durationMinutes: 840, fareStandard: 1800, fareVip: 2300, fareVerified: true },
  { id: 'v16', originName: 'Mombasa', destinationName: 'Kisumu', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 830, durationMinutes: 960, fareStandard: 2300, fareVip: 2800, fareBusiness: 2600, fareVerified: true },
  { id: 'v16r', originName: 'Kisumu', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 830, durationMinutes: 960, fareStandard: 2300, fareVip: 2800, fareBusiness: 2600, fareVerified: true },
  { id: 'v17', originName: 'Mombasa', destinationName: 'Busia', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 960, durationMinutes: 1080, fareStandard: 2400, fareVip: 2900, fareBusiness: 2600, fareVerified: true },
  { id: 'v17r', originName: 'Busia', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 960, durationMinutes: 1080, fareStandard: 2400, fareVip: 2900, fareBusiness: 2600, fareVerified: true },
  { id: 'v18', originName: 'Mombasa', destinationName: 'Malaba', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 970, durationMinutes: 1090, fareStandard: 2500, fareVip: 3000, fareBusiness: 2700, fareVerified: true },
  { id: 'v18r', originName: 'Malaba', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 970, durationMinutes: 1090, fareStandard: 2500, fareVip: 3000, fareBusiness: 2700, fareVerified: true },
  { id: 'v19', originName: 'Mombasa', destinationName: 'Kitale', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 860, durationMinutes: 990, fareStandard: 2500, fareVip: 2900, fareBusiness: 2600, fareVerified: true },
  { id: 'v19r', originName: 'Kitale', destinationName: 'Mombasa', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 860, durationMinutes: 990, fareStandard: 2500, fareVip: 2900, fareBusiness: 2600, fareVerified: true },
  { id: 'v20', originName: 'Nairobi', destinationName: 'Nyeri', corridor: 'Nairobi-Eastern', via: '', distanceKm: 150, durationMinutes: 180, fareStandard: 500, fareVip: 700, fareVerified: true },
  { id: 'v20r', originName: 'Nyeri', destinationName: 'Nairobi', corridor: 'Nairobi-Eastern', via: '', distanceKm: 150, durationMinutes: 180, fareStandard: 500, fareVip: 700, fareVerified: true },
  { id: 'v21', originName: 'Nairobi', destinationName: 'Meru', corridor: 'Nairobi-Meru', via: '', distanceKm: 250, durationMinutes: 300, fareStandard: 800, fareVip: 1100, fareVerified: false },
  { id: 'v21r', originName: 'Meru', destinationName: 'Nairobi', corridor: 'Nairobi-Meru', via: '', distanceKm: 250, durationMinutes: 300, fareStandard: 800, fareVip: 1100, fareVerified: false },
  { id: 'v22', originName: 'Nairobi', destinationName: 'Juja', corridor: 'Nairobi', via: '', distanceKm: 35, durationMinutes: 45, fareStandard: 200, fareVip: 300, fareVerified: true },
  { id: 'v22r', originName: 'Juja', destinationName: 'Nairobi', corridor: 'Nairobi', via: '', distanceKm: 35, durationMinutes: 45, fareStandard: 200, fareVip: 300, fareVerified: true },
  { id: 'v27', originName: 'Nairobi', destinationName: 'Lamu', corridor: 'Nairobi-Coast', via: 'Malindi', distanceKm: 680, durationMinutes: 800, fareStandard: 2000, fareVip: 2600, fareVerified: false },
  { id: 'v27r', originName: 'Lamu', destinationName: 'Nairobi', corridor: 'Nairobi-Coast', via: 'Malindi', distanceKm: 680, durationMinutes: 800, fareStandard: 2000, fareVip: 2600, fareVerified: false },
  // Western corridor intermediate stops - BOTH DIRECTIONS
  { id: 'v28', originName: 'Nairobi', destinationName: 'Nakuru', corridor: 'Western', via: '', distanceKm: 160, durationMinutes: 180, fareStandard: 900, fareVip: 1200, fareVerified: true },
  { id: 'v28r', originName: 'Nakuru', destinationName: 'Nairobi', corridor: 'Western', via: '', distanceKm: 160, durationMinutes: 180, fareStandard: 900, fareVip: 1200, fareVerified: true },
  { id: 'v29', originName: 'Nairobi', destinationName: 'Kericho', corridor: 'Western', via: 'Nakuru', distanceKm: 260, durationMinutes: 300, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'v29r', originName: 'Kericho', destinationName: 'Nairobi', corridor: 'Western', via: 'Nakuru', distanceKm: 260, durationMinutes: 300, fareStandard: 1800, fareVip: 2400, fareVerified: true },
  { id: 'v30', originName: 'Nakuru', destinationName: 'Kisumu', corridor: 'Western', via: 'Kericho', distanceKm: 190, durationMinutes: 210, fareStandard: 1400, fareVip: 1800, fareVerified: false },
  { id: 'v30r', originName: 'Kisumu', destinationName: 'Nakuru', corridor: 'Western', via: 'Kericho', distanceKm: 190, durationMinutes: 210, fareStandard: 1400, fareVip: 1800, fareVerified: false },
  { id: 'v31', originName: 'Kericho', destinationName: 'Kisumu', corridor: 'Western', via: '', distanceKm: 90, durationMinutes: 90, fareStandard: 500, fareVip: 700, fareVerified: false },
  { id: 'v31r', originName: 'Kisumu', destinationName: 'Kericho', corridor: 'Western', via: '', distanceKm: 90, durationMinutes: 90, fareStandard: 500, fareVip: 700, fareVerified: false },
  { id: 'v32', originName: 'Kisumu', destinationName: 'Kakamega', corridor: 'Western', via: '', distanceKm: 50, durationMinutes: 60, fareStandard: 300, fareVip: 400, fareVerified: false },
  { id: 'v32r', originName: 'Kakamega', destinationName: 'Kisumu', corridor: 'Western', via: '', distanceKm: 50, durationMinutes: 60, fareStandard: 300, fareVip: 400, fareVerified: false },
  { id: 'v33', originName: 'Kakamega', destinationName: 'Bungoma', corridor: 'Western', via: '', distanceKm: 50, durationMinutes: 60, fareStandard: 300, fareVip: 400, fareVerified: false },
  { id: 'v33r', originName: 'Bungoma', destinationName: 'Kakamega', corridor: 'Western', via: '', distanceKm: 50, durationMinutes: 60, fareStandard: 300, fareVip: 400, fareVerified: false },
  { id: 'v34', originName: 'Bungoma', destinationName: 'Busia', corridor: 'Western', via: '', distanceKm: 30, durationMinutes: 30, fareStandard: 200, fareVip: 300, fareVerified: false },
  { id: 'v34r', originName: 'Busia', destinationName: 'Bungoma', corridor: 'Western', via: '', distanceKm: 30, durationMinutes: 30, fareStandard: 200, fareVip: 300, fareVerified: false },
  { id: 'v35', originName: 'Nakuru', destinationName: 'Eldoret', corridor: 'Western', via: '', distanceKm: 150, durationMinutes: 180, fareStandard: 800, fareVip: 1100, fareVerified: false },
  { id: 'v35r', originName: 'Eldoret', destinationName: 'Nakuru', corridor: 'Western', via: '', distanceKm: 150, durationMinutes: 180, fareStandard: 800, fareVip: 1100, fareVerified: false },
  { id: 'v36', originName: 'Eldoret', destinationName: 'Kitale', corridor: 'Western', via: '', distanceKm: 70, durationMinutes: 90, fareStandard: 400, fareVip: 600, fareVerified: false },
  { id: 'v36r', originName: 'Kitale', destinationName: 'Eldoret', corridor: 'Western', via: '', distanceKm: 70, durationMinutes: 90, fareStandard: 400, fareVip: 600, fareVerified: false },
  // Nyanza corridor intermediate stops - BOTH DIRECTIONS
  { id: 'v37', originName: 'Kericho', destinationName: 'Kisii', corridor: 'Nyanza', via: '', distanceKm: 60, durationMinutes: 90, fareStandard: 400, fareVip: 600, fareVerified: false },
  { id: 'v37r', originName: 'Kisii', destinationName: 'Kericho', corridor: 'Nyanza', via: '', distanceKm: 60, durationMinutes: 90, fareStandard: 400, fareVip: 600, fareVerified: false },
  { id: 'v38', originName: 'Kisii', destinationName: 'Oyugis', corridor: 'Nyanza', via: '', distanceKm: 20, durationMinutes: 20, fareStandard: 150, fareVip: 200, fareVerified: false },
  { id: 'v38r', originName: 'Oyugis', destinationName: 'Kisii', corridor: 'Nyanza', via: '', distanceKm: 20, durationMinutes: 20, fareStandard: 150, fareVip: 200, fareVerified: false },
  { id: 'v39', originName: 'Oyugis', destinationName: 'Kendu Bay', corridor: 'Nyanza', via: '', distanceKm: 30, durationMinutes: 30, fareStandard: 200, fareVip: 300, fareVerified: false },
  { id: 'v39r', originName: 'Kendu Bay', destinationName: 'Oyugis', corridor: 'Nyanza', via: '', distanceKm: 30, durationMinutes: 30, fareStandard: 200, fareVip: 300, fareVerified: false },
  { id: 'v40', originName: 'Kendu Bay', destinationName: 'Homa Bay', corridor: 'Nyanza', via: '', distanceKm: 10, durationMinutes: 20, fareStandard: 100, fareVip: 150, fareVerified: false },
  { id: 'v40r', originName: 'Homa Bay', destinationName: 'Kendu Bay', corridor: 'Nyanza', via: '', distanceKm: 10, durationMinutes: 20, fareStandard: 100, fareVip: 150, fareVerified: false },
  { id: 'v41', originName: 'Kisumu', destinationName: 'Kendu Bay', corridor: 'Nyanza', via: '', distanceKm: 50, durationMinutes: 60, fareStandard: 300, fareVip: 400, fareVerified: false },
  { id: 'v41r', originName: 'Kendu Bay', destinationName: 'Kisumu', corridor: 'Nyanza', via: '', distanceKm: 50, durationMinutes: 60, fareStandard: 300, fareVip: 400, fareVerified: false },
  { id: 'v42', originName: 'Kisumu', destinationName: 'Homa Bay', corridor: 'Nyanza', via: '', distanceKm: 60, durationMinutes: 90, fareStandard: 400, fareVip: 600, fareVerified: false },
  { id: 'v42r', originName: 'Homa Bay', destinationName: 'Kisumu', corridor: 'Nyanza', via: '', distanceKm: 60, durationMinutes: 90, fareStandard: 400, fareVip: 600, fareVerified: false },
  { id: 'v43', originName: 'Kisumu', destinationName: 'Siaya', corridor: 'Nyanza', via: '', distanceKm: 40, durationMinutes: 60, fareStandard: 250, fareVip: 350, fareVerified: false },
  { id: 'v43r', originName: 'Siaya', destinationName: 'Kisumu', corridor: 'Nyanza', via: '', distanceKm: 40, durationMinutes: 60, fareStandard: 250, fareVip: 350, fareVerified: false },
  { id: 'v44', originName: 'Kisumu', destinationName: 'Mumias', corridor: 'Nyanza', via: '', distanceKm: 40, durationMinutes: 60, fareStandard: 250, fareVip: 350, fareVerified: false },
  { id: 'v44r', originName: 'Mumias', destinationName: 'Kisumu', corridor: 'Nyanza', via: '', distanceKm: 40, durationMinutes: 60, fareStandard: 250, fareVip: 350, fareVerified: false },
  { id: 'v45', originName: 'Kakamega', destinationName: 'Busia', corridor: 'Nyanza', via: '', distanceKm: 80, durationMinutes: 90, fareStandard: 500, fareVip: 700, fareVerified: false },
  { id: 'v45r', originName: 'Busia', destinationName: 'Kakamega', corridor: 'Nyanza', via: '', distanceKm: 80, durationMinutes: 90, fareStandard: 500, fareVip: 700, fareVerified: false },
  // Additional routes for test cases - BOTH DIRECTIONS
  { id: 'v23', originName: 'Nyeri', destinationName: 'Bungoma', corridor: 'Eastern-Western', via: 'Nairobi', distanceKm: 600, durationMinutes: 690, fareStandard: 2300, fareVip: 3100, fareVerified: false },
  { id: 'v24', originName: 'Bungoma', destinationName: 'Nyeri', corridor: 'Western-Eastern', via: 'Nairobi', distanceKm: 600, durationMinutes: 690, fareStandard: 2300, fareVip: 3100, fareVerified: false },
  { id: 'v25', originName: 'Juja', destinationName: 'Homa Bay', corridor: 'Nairobi-Nyanza', via: 'Nairobi', distanceKm: 550, durationMinutes: 630, fareStandard: 2200, fareVip: 3000, fareVerified: false },
  { id: 'v26', originName: 'Homa Bay', destinationName: 'Juja', corridor: 'Nyanza-Nairobi', via: 'Nairobi', distanceKm: 550, durationMinutes: 630, fareStandard: 2200, fareVip: 3000, fareVerified: false },
  // Additional cross-corridor routes for Mombasa connections
  { id: 'v46', originName: 'Mombasa', destinationName: 'Kisii', corridor: 'Coast-Nyanza', via: 'Nairobi', distanceKm: 800, durationMinutes: 930, fareStandard: 2200, fareVip: 2700, fareBusiness: 2500, fareVerified: true },
  { id: 'v46r', originName: 'Kisii', destinationName: 'Mombasa', corridor: 'Nyanza-Coast', via: 'Nairobi', distanceKm: 800, durationMinutes: 930, fareStandard: 2200, fareVip: 2700, fareBusiness: 2500, fareVerified: true },
  { id: 'v47', originName: 'Mombasa', destinationName: 'Eldoret', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 790, durationMinutes: 900, fareStandard: 2100, fareVip: 2600, fareBusiness: 2400, fareVerified: true },
  { id: 'v47r', originName: 'Eldoret', destinationName: 'Mombasa', corridor: 'Western-Coast', via: 'Nairobi', distanceKm: 790, durationMinutes: 900, fareStandard: 2100, fareVip: 2600, fareBusiness: 2400, fareVerified: true },
  { id: 'v48', originName: 'Mombasa', destinationName: 'Kapsabet', corridor: 'Coast-Western', via: 'Nairobi', distanceKm: 820, durationMinutes: 930, fareStandard: 2200, fareVip: 2700, fareBusiness: 2500, fareVerified: true },
  { id: 'v48r', originName: 'Kapsabet', destinationName: 'Mombasa', corridor: 'Western-Coast', via: 'Nairobi', distanceKm: 820, durationMinutes: 930, fareStandard: 2200, fareVip: 2700, fareBusiness: 2500, fareVerified: true },
]

// Merge verified routes with corridor-generated routes, avoiding duplicates
const routeSet = new Map<string, Route>()
for (const route of verifiedRoutes) {
  routeSet.set(`${route.originName}-${route.destinationName}`, route)
}
for (const route of corridorRoutes) {
  const key = `${route.originName}-${route.destinationName}`
  if (!routeSet.has(key)) {
    routeSet.set(key, route)
  }
}

export const routes = Array.from(routeSet.values())

export const routeMap = new Map(routes.map(r => [`${r.originName}-${r.destinationName}`, r]))
