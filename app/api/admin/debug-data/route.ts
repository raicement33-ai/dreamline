import 'server-only'
import { NextRequest, NextResponse } from 'next/server'
import { towns } from '@/lib/data/towns'
import { routes } from '@/lib/data/routes'
import { buses } from '@/lib/data/buses'
import { schedules } from '@/lib/data/schedules'

export async function GET() {
  return NextResponse.json({
    townsCount: towns.length,
    routesCount: routes.length,
    busesCount: buses.length,
    schedulesCount: schedules.length,
    sampleTowns: towns.slice(0, 5).map(t => ({ id: t.id, name: t.name })),
    sampleRoutes: routes.slice(0, 5).map(r => ({ id: r.id, origin: r.originName, destination: r.destinationName })),
    sampleBuses: buses.slice(0, 5).map(b => ({ id: b.id, name: b.name })),
    sampleSchedules: schedules.slice(0, 5).map(s => ({ id: s.id, routeId: s.routeId, busId: s.busId })),
  })
}
