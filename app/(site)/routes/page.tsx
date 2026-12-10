import { PageHeader, VerifiedBadge } from '@/components/site/blocks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { listTowns } from '@/lib/queries'
import { MapPin, ArrowRight } from 'lucide-react'
import Image from 'next/image'

export const dynamic = 'force-dynamic'

export default async function RoutesPage() {
  const towns = await listTowns()

  const regions = Array.from(new Set(towns.map((t) => t.region))).sort()

  const popularRoutes = [
    { from: 'Nairobi', to: 'Mombasa', desc: '485 km via Mombasa Road' },
    { from: 'Nairobi', to: 'Kisumu', desc: '345 km via A1 Highway' },
    { from: 'Nairobi', to: 'Eldoret', desc: '310 km via A104 Highway' },
    { from: 'Mombasa', to: 'Lamu', desc: '330 km coastal route' },
    { from: 'Nairobi', to: 'Busia', desc: '445 km via Western Kenya' },
  ]

  return (
    <>
      <PageHeader
        title="Routes & Destinations"
        description="Travel across Kenya with Dreamline Express. We connect major towns and cities from the coast to the lake."
      />

      <section className="border-b bg-background py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <h2 className="font-heading text-2xl font-bold">Popular Routes</h2>
              <p className="mt-2 text-muted-foreground">Our most travelled destinations</p>

              <div className="mt-6 space-y-3">
                {popularRoutes.map((route) => (
                  <a
                    key={`${route.from}-${route.to}`}
                    href={`/book?from=${towns.find((t) => t.name === route.from)?.id}&to=${towns.find((t) => t.name === route.to)?.id}`}
                    className="flex items-center justify-between rounded-lg border bg-card p-4 transition-colors hover:bg-secondary"
                  >
                    <div className="flex items-center gap-3">
                      <MapPin className="size-5 text-muted-foreground" />
                      <div>
                        <p className="font-semibold">{route.from}</p>
                        <p className="text-sm text-muted-foreground">to {route.to}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">{route.desc}</p>
                      <ArrowRight className="ml-auto size-5 text-muted-foreground" />
                    </div>
                  </a>
                ))}
              </div>
            </div>

            <div className="relative h-80 rounded-lg overflow-hidden lg:h-auto">
              <Image
                src="/images/coast-road.png"
                alt="Scenic road route"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="border-b bg-background py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <h2 className="font-heading text-2xl font-bold">Destinations by Region</h2>
          <p className="mt-2 text-muted-foreground">Select a region to see available towns</p>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {regions.map((region) => {
              const regionTowns = towns.filter((t) => t.region === region)
              return (
                <Card key={region}>
                  <CardHeader>
                    <CardTitle>{region}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {regionTowns.map((town) => (
                        <li key={town.id}>
                          <a
                            href={`/book?from=${town.id}`}
                            className="text-sm text-muted-foreground hover:text-foreground"
                          >
                            {town.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      <section className="bg-primary py-16 text-primary-foreground">
        <div className="mx-auto max-w-3xl px-4 text-center md:px-6">
          <h2 className="font-heading text-3xl font-bold">Ready to Book?</h2>
          <p className="mt-4 text-lg text-primary-foreground/90">
            Search for your route and book your seat in minutes.
          </p>
          <a
            href="/book"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 font-semibold text-accent-foreground transition-colors hover:bg-accent/85"
          >
            Book Now
            <ArrowRight className="size-5" />
          </a>
        </div>
      </section>
    </>
  )
}
