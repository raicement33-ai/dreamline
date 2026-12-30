import { routes } from '../lib/data/routes.js'
import { schedules } from '../lib/data/schedules.js'
import { buses } from '../lib/data/buses.js'

// Count routes by direction
const routePairs = new Map()
const routesByDirection = { outbound: 0, return: 0 }
const scheduleCounts = new Map()
const verifiedRoutes = routes.filter(r => r.fareVerified)
const unverifiedRoutes = routes.filter(r => !r.fareVerified)

// Analyze route pairs
for (const route of routes) {
  const key = `${route.originName}-${route.destinationName}`
  const reverseKey = `${route.destinationName}-${route.originName}`
  
  if (routePairs.has(reverseKey)) {
    routePairs.set(key, { outbound: route, return: routePairs.get(reverseKey).outbound })
    routePairs.set(reverseKey, { outbound: routePairs.get(reverseKey).outbound, return: route })
  } else {
    routePairs.set(key, { outbound: route, return: null })
  }
  
  if (route.originName < route.destinationName) {
    routesByDirection.outbound++
  } else {
    routesByDirection.return++
  }
}

// Count schedules per route
for (const schedule of schedules) {
  const route = routes.find(r => r.id === schedule.routeId)
  if (route) {
    const key = `${route.originName}-${route.destinationName}`
    scheduleCounts.set(key, (scheduleCounts.get(key) || 0) + 1)
  }
}

// Count Standard class buses
const standardBuses = buses.filter(b => b.seatClass === 'standard')
const businessBuses = buses.filter(b => b.seatClass === 'business')
const vipBuses = buses.filter(b => b.seatClass === 'vip')

// Generate report
console.log('\n=== DREAMLINE EXPRESS ROUTE NETWORK AUDIT REPORT ===\n')
console.log('Route Statistics:')
console.log(`  Total routes: ${routes.length}`)
console.log(`  Verified routes: ${verifiedRoutes.length}`)
console.log(`  Unverified routes: ${unverifiedRoutes.length}`)
console.log(`  Outbound routes: ${routesByDirection.outbound}`)
console.log(`  Return routes: ${routesByDirection.return}`)
console.log('')

console.log('Bus Fleet:')
console.log(`  Standard buses: ${standardBuses.length}`)
console.log(`  Business buses: ${businessBuses.length}`)
console.log(`  VIP buses: ${vipBuses.length}`)
console.log(`  Total buses: ${buses.length}`)
console.log('')

console.log('Schedule Coverage:')
let routesWith9Schedules = 0
let routesBelow9 = 0
const below9Routes = []

for (const [key, count] of scheduleCounts) {
  if (count >= 9) {
    routesWith9Schedules++
  } else {
    routesBelow9++
    below9Routes.push({ route: key, schedules: count })
  }
}

console.log(`  Routes with 9+ schedules: ${routesWith9Schedules}`)
console.log(`  Routes below 9 schedules: ${routesBelow9}`)
console.log('')

if (below9Routes.length > 0) {
  console.log('Routes below 9 schedules:')
  for (const { route, schedules } of below9Routes) {
    console.log(`  ${route}: ${schedules} schedules`)
  }
  console.log('')
}

console.log('Bidirectional Route Pairs:')
let bidirectionalPairs = 0
let unidirectionalRoutes = 0
const unidirectionalList = []

for (const [key, pair] of routePairs) {
  if (pair.return) {
    bidirectionalPairs++
  } else {
    unidirectionalRoutes++
    unidirectionalList.push(key)
  }
}

console.log(`  Bidirectional pairs: ${bidirectionalPairs}`)
console.log(`  Unidirectional routes: ${unidirectionalRoutes}`)
console.log('')

if (unidirectionalList.length > 0) {
  console.log('Unidirectional routes (missing return direction):')
  for (const route of unidirectionalList) {
    console.log(`  ${route}`)
  }
  console.log('')
}

console.log('Sample Key Route Pairs:')
const sampleRoutes = [
  'Nairobi-Mombasa',
  'Nairobi-Kisumu',
  'Nairobi-Kisii',
  'Nairobi-Eldoret',
  'Nairobi-Bungoma',
  'Mombasa-Kisumu',
  'Mombasa-Eldoret',
  'Mombasa-Kisii',
  'Kisii-Mombasa',
  'Eldoret-Mombasa',
  'Kapsabet-Mombasa',
]

for (const routeKey of sampleRoutes) {
  const pair = routePairs.get(routeKey)
  if (pair) {
    const outbound = pair.outbound
    const returnRoute = pair.return
    const outboundSchedules = scheduleCounts.get(routeKey) || 0
    const returnSchedules = returnRoute ? scheduleCounts.get(`${returnRoute.originName}-${returnRoute.destinationName}`) || 0 : 0
    
    console.log(`  ${routeKey}:`)
    console.log(`    Outbound: ${outboundSchedules} schedules, Verified: ${outbound.fareVerified}`)
    if (returnRoute) {
      console.log(`    Return (${returnRoute.originName}-${returnRoute.destinationName}): ${returnSchedules} schedules, Verified: ${returnRoute.fareVerified}`)
    } else {
      console.log(`    Return: MISSING`)
    }
  }
}

console.log('\n=== END OF REPORT ===\n')
