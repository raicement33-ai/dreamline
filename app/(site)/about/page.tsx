import { PageHeader } from '@/components/site/blocks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Bus, Target, Shield, Users } from 'lucide-react'
import Image from 'next/image'

export default function AboutPage() {
  return (
    <>
      <PageHeader
        title="About Dreamline Express"
        description="Your trusted partner for intercity travel across Kenya."
      />

      <section className="border-b bg-background py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <h2 className="font-heading text-2xl font-bold">Our Story</h2>
              <p className="mt-4 text-muted-foreground">
                Dreamline Express has been serving travelers across Kenya for years, connecting communities
                from the coast to the lake. We are committed to providing safe, reliable, and comfortable
                transportation for all our passengers.
              </p>
              <p className="mt-4 text-muted-foreground">
                Our extensive route network covers major towns and cities across Kenya, including Nairobi,
                Mombasa, Kisumu, Eldoret, Busia, and many more. Whether you're traveling for business or leisure,
                Dreamline Express gets you there safely and on time.
              </p>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <Card>
                  <CardHeader>
                    <Bus className="mb-2 size-8 text-primary" />
                    <CardTitle className="text-lg">Extensive Network</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Routes connecting major towns across Kenya.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <Shield className="mb-2 size-8 text-primary" />
                    <CardTitle className="text-lg">Safety First</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Professional drivers and well-maintained fleet.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <Target className="mb-2 size-8 text-primary" />
                    <CardTitle className="text-lg">On-Time Service</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Reliable departures and arrival times.
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <Users className="mb-2 size-8 text-primary" />
                    <CardTitle className="text-lg">Customer Focus</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Friendly service and support for all passengers.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="relative h-80 rounded-lg overflow-hidden lg:h-auto">
              <Image
                src="/images/passengers.png"
                alt="Dreamline Express passengers"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="border-b bg-background py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <h2 className="font-heading text-2xl font-bold">Our Mission</h2>
          <p className="mt-4 max-w-3xl text-muted-foreground">
            To provide safe, reliable, and affordable intercity transportation across Kenya,
            connecting communities and enabling travel for everyone. We are committed to excellence
            in service, safety, and customer satisfaction.
          </p>

          <h2 className="mt-8 font-heading text-2xl font-bold">Our Values</h2>
          <div className="mt-4 grid gap-6 md:grid-cols-3">
            <div>
              <h3 className="font-semibold">Safety</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                We prioritize the safety of our passengers through regular maintenance,
                trained drivers, and adherence to safety regulations.
              </p>
            </div>
            <div>
              <h3 className="font-semibold">Reliability</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                We strive to maintain consistent schedules and provide dependable service
                that our customers can count on.
              </p>
            </div>
            <div>
              <h3 className="font-semibold">Customer Service</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                We treat every passenger with respect and aim to provide a comfortable
                and pleasant travel experience.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-primary py-16 text-primary-foreground">
        <div className="mx-auto max-w-3xl px-4 text-center md:px-6">
          <h2 className="font-heading text-3xl font-bold">Travel With Us</h2>
          <p className="mt-4 text-lg text-primary-foreground/90">
            Experience the Dreamline Express difference on your next journey.
          </p>
          <a
            href="/book"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 font-semibold text-accent-foreground transition-colors hover:bg-accent/85"
          >
            Book Your Trip
            <Bus className="size-5" />
          </a>
        </div>
      </section>
    </>
  )
}
