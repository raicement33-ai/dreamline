import { PageHeader } from '@/components/site/blocks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Bus, Wifi, Shield, Armchair } from 'lucide-react'
import Image from 'next/image'

export default function FleetPage() {
  return (
    <>
      <PageHeader
        title="Our Fleet"
        description="Travel in comfort and safety with our modern, well-maintained bus fleet."
      />

      <section className="border-b bg-background py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <h2 className="font-heading text-2xl font-bold">Modern & Comfortable</h2>
              <p className="mt-4 text-muted-foreground">
                Dreamline Express operates a modern fleet of buses designed for your comfort and safety.
                Our vehicles undergo regular maintenance and safety inspections to ensure reliable service.
              </p>

              <div className="mt-8 space-y-4">
                <Card>
                  <CardContent className="flex items-start gap-4 pt-6">
                    <Bus className="size-6 text-primary" />
                    <div>
                      <h3 className="font-semibold">Standard Class Buses</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        2x2 seating configuration with 44 seats. Perfect for budget-conscious travelers who still want comfort.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="flex items-start gap-4 pt-6">
                    <Armchair className="size-6 text-primary" />
                    <div>
                      <h3 className="font-semibold">VIP Class Buses</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        2x1 seating configuration with 30 seats. Extra legroom and wider seats for premium comfort.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="flex items-start gap-4 pt-6">
                    <Shield className="size-6 text-primary" />
                    <div>
                      <h3 className="font-semibold">Safety First</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        All our buses are equipped with safety features and maintained to the highest standards.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="relative h-80 rounded-lg overflow-hidden lg:h-auto">
              <Image
                src="/images/fleet-depot.png"
                alt="Dreamline Express fleet"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="border-b bg-background py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <h2 className="font-heading text-2xl font-bold">Onboard Amenities</h2>
          <p className="mt-2 text-muted-foreground">
            Enjoy these amenities on select routes and bus classes.
          </p>

          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader>
                <Wifi className="mb-2 size-8 text-primary" />
                <CardTitle className="text-lg">Wi-Fi</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Stay connected with complimentary Wi-Fi on select buses.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Armchair className="mb-2 size-8 text-primary" />
                <CardTitle className="text-lg">Reclining Seats</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Adjustable seats for your comfort during long journeys.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Shield className="mb-2 size-8 text-primary" />
                <CardTitle className="text-lg">Air Conditioning</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Climate control for a comfortable journey in any weather.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Bus className="mb-2 size-8 text-primary" />
                <CardTitle className="text-lg">Power Outlets</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Keep your devices charged with available power outlets.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="bg-primary py-16 text-primary-foreground">
        <div className="mx-auto max-w-3xl px-4 text-center md:px-6">
          <h2 className="font-heading text-3xl font-bold">Experience Our Fleet</h2>
          <p className="mt-4 text-lg text-primary-foreground/90">
            Book your next journey and travel in comfort with Dreamline Express.
          </p>
          <a
            href="/book"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 font-semibold text-accent-foreground transition-colors hover:bg-accent/85"
          >
            Book Now
            <Bus className="size-5" />
          </a>
        </div>
      </section>
    </>
  )
}
