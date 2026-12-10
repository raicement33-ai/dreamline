import { SearchForm } from '@/components/booking/search-form'
import { listTowns } from '@/lib/queries'
import { getSiteContent } from '@/lib/content'
import { todayInNairobi, addDays, MAX_ADVANCE_DAYS } from '@/lib/format'
import { ArrowRight, Bus, Shield, Wifi } from 'lucide-react'
import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  let towns = []
  let content = null
  let dbError = null

  try {
    towns = await listTowns()
  } catch (error) {
    console.error('[HomePage] Error loading towns:', error)
    dbError = error instanceof Error ? error.message : String(error)
  }

  try {
    content = await getSiteContent()
  } catch (error) {
    console.error('[HomePage] Error loading site content:', error)
    content = {
      announcement: '',
      hero_title: 'Travel Kenya in comfort, from the coast to the lake.',
      hero_subtitle: 'Book Dreamline Express seats online, pick your seat, and pay securely with M-Pesa.',
      phone: '',
      email: '',
      address: '',
    }
  }

  const today = todayInNairobi()
  const maxDate = addDays(today, MAX_ADVANCE_DAYS)

  // Show setup message if database is not configured
  let hasDb = !!process.env.DATABASE_URL || !!process.env.MONGODB_URI
  if (!hasDb || towns.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 md:px-6">
        <Card>
          <CardContent className="pt-6">
            <h1 className="mb-4 text-2xl font-bold">Database Configuration Required</h1>
            <p className="mb-4 text-muted-foreground">
              The Dreamline Express booking system requires a MongoDB database to function.
            </p>
            <p className="mb-4 text-sm text-muted-foreground">
              Please configure the following environment variables:
            </p>
            <ul className="mb-4 list-inside list-disc space-y-1 text-sm text-muted-foreground">
              <li>MONGODB_URI - MongoDB connection string</li>
              <li>BETTER_AUTH_SECRET - Secret key for authentication</li>
              <li>BETTER_AUTH_URL - Base URL for your application</li>
            </ul>
            <p className="mb-4 text-sm text-muted-foreground">
              After setting up the database, run the seed script to populate routes and towns:
            </p>
            <code className="block rounded bg-muted p-3 text-sm">
              npm run seed:mongodb
            </code>
            {dbError && (
              <div className="mt-4 rounded bg-destructive/10 p-3 text-sm text-destructive">
                <p className="font-semibold">Database Error:</p>
                <p>{dbError}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-primary text-primary-foreground">
        <div className="absolute inset-0">
          <Image
            src="/images/hero-bus.png"
            alt="Dreamline Express Bus"
            fill
            className="object-cover opacity-30"
            priority
          />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-20 md:px-6 md:py-32 lg:py-40">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="font-heading text-4xl font-extrabold tracking-tight md:text-5xl lg:text-6xl">
              {content.hero_title}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-primary-foreground/90 md:text-xl">
              {content.hero_subtitle}
            </p>
          </div>

          {/* Search Form */}
          <div className="mt-10 rounded-2xl bg-card p-6 shadow-xl md:p-8">
            <SearchForm towns={towns} today={today} maxDate={maxDate} />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-b bg-background py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Bus className="size-8" aria-hidden />
              </div>
              <h3 className="font-heading text-xl font-bold">Modern Fleet</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Travel in comfort with our well-maintained, air-conditioned buses across Kenya.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Shield className="size-8" aria-hidden />
              </div>
              <h3 className="font-heading text-xl font-bold">Safe Travel</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Professional drivers, regular maintenance, and 24/7 support for your peace of mind.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Wifi className="size-8" aria-hidden />
              </div>
              <h3 className="font-heading text-xl font-bold">Onboard Amenities</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Wi-Fi, power outlets, reclining seats, and more on select routes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Routes Section */}
      <section className="border-b bg-background py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <h2 className="font-heading text-3xl font-bold">Popular Routes</h2>
          <p className="mt-2 text-muted-foreground">Book our most travelled destinations</p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { from: 'Nairobi', to: 'Mombasa', desc: 'Coastal highway' },
              { from: 'Nairobi', to: 'Kisumu', desc: 'Via Western Kenya' },
              { from: 'Nairobi', to: 'Eldoret', desc: 'North Rift corridor' },
              { from: 'Mombasa', to: 'Lamu', desc: 'Coastal route' },
              { from: 'Nairobi', to: 'Busia', desc: 'Western Kenya' },
              { from: 'Nairobi', to: 'Malindi', desc: 'Via Mombasa' },
            ].map((route) => (
              <a
                key={`${route.from}-${route.to}`}
                href={`/book?from=${towns.find((t) => t.name === route.from)?.id}&to=${towns.find((t) => t.name === route.to)?.id}&date=${today}`}
                className="flex items-center justify-between rounded-lg border bg-card p-4 transition-colors hover:bg-secondary"
              >
                <div>
                  <p className="font-semibold">{route.from}</p>
                  <p className="text-sm text-muted-foreground">to {route.to}</p>
                </div>
                <ArrowRight className="size-5 text-muted-foreground" aria-hidden />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary py-16 text-primary-foreground">
        <div className="mx-auto max-w-3xl px-4 text-center md:px-6">
          <h2 className="font-heading text-3xl font-bold">Ready to travel?</h2>
          <p className="mt-4 text-lg text-primary-foreground/90">
            Book your seat online in minutes and pay securely with M-Pesa.
          </p>
          <a
            href="/book"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 font-semibold text-accent-foreground transition-colors hover:bg-accent/85"
          >
            Book Now
            <ArrowRight className="size-5" aria-hidden />
          </a>
        </div>
      </section>
    </>
  )
}
