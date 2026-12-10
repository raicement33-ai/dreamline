import { PageHeader, VerifiedBadge } from '@/components/site/blocks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Clock, DollarSign, Info } from 'lucide-react'

export default function FaresPage() {
  return (
    <>
      <PageHeader
        title="Fares & Timetables"
        description="View our competitive fares and departure times for all routes. Fares vary by distance and bus class."
      />

      <section className="border-b bg-background py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="mb-8 rounded-lg bg-accent/10 p-6">
            <div className="flex gap-3">
              <Info className="mt-0.5 size-5 text-accent" />
              <div>
                <h3 className="font-semibold">Fare Information</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Fares displayed on this website are indicative and subject to confirmation by our operations team.
                  Look for the "Confirmed" badge on schedules to see verified fares and departure times.
                </p>
              </div>
            </div>
          </div>

          <h2 className="font-heading text-2xl font-bold">Fare Structure</h2>
          <p className="mt-2 text-muted-foreground">
            Our fares are calculated based on distance traveled and the class of service you choose.
          </p>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="size-5" />
                  Standard Class
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Comfortable 2x2 seating</li>
                  <li>• Air conditioning</li>
                  <li>• Reclining seats</li>
                  <li>• Affordable pricing</li>
                </ul>
                <p className="mt-4 text-sm text-muted-foreground">
                  Best value for budget-conscious travelers
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="size-5" />
                  VIP Class
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Spacious 2x1 seating</li>
                  <li>• Extra legroom</li>
                  <li>• Wide reclining seats</li>
                  <li>• Premium amenities</li>
                </ul>
                <p className="mt-4 text-sm text-muted-foreground">
                  Approximately 35% higher than standard fares
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="border-b bg-background py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <h2 className="font-heading text-2xl font-bold">How to Check Fares</h2>
          <p className="mt-2 text-muted-foreground">
            Use our booking search to see current fares for your specific route and travel date.
          </p>

          <div className="mt-8 space-y-4">
            <Card>
              <CardContent className="flex items-start gap-4 pt-6">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                  1
                </div>
                <div>
                  <h3 className="font-semibold">Search Your Route</h3>
                  <p className="text-sm text-muted-foreground">
                    Enter your departure town, destination, and travel date on our booking page.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-start gap-4 pt-6">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                  2
                </div>
                <div>
                  <h3 className="font-semibold">View Available Buses</h3>
                  <p className="text-sm text-muted-foreground">
                    See all available departures with fares, departure times, and seat availability.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-start gap-4 pt-6">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground font-bold">
                  3
                </div>
                <div>
                  <h3 className="font-semibold">Select and Book</h3>
                  <p className="text-sm text-muted-foreground">
                    Choose your preferred bus, select your seats, and complete your booking.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="mt-8 text-center">
            <a
              href="/book"
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 font-semibold text-accent-foreground transition-colors hover:bg-accent/85"
            >
              <Clock className="size-5" />
              Check Fares Now
            </a>
          </div>
        </div>
      </section>

      <section className="bg-primary py-16 text-primary-foreground">
        <div className="mx-auto max-w-3xl px-4 text-center md:px-6">
          <h2 className="font-heading text-3xl font-bold">Payment Methods</h2>
          <p className="mt-4 text-lg text-primary-foreground/90">
            We accept M-Pesa for secure and convenient payment. Pay directly from your phone after booking.
          </p>
        </div>
      </section>
    </>
  )
}
