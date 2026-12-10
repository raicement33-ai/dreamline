import { PageHeader } from '@/components/site/blocks'
import { Card, CardContent } from '@/components/ui/card'
import { Package, Phone, Mail } from 'lucide-react'
import Image from 'next/image'
import { getSiteContent } from '@/lib/content'

export const dynamic = 'force-dynamic'

export default async function ParcelsPage() {
  const content = await getSiteContent()

  return (
    <>
      <PageHeader
        title="Parcel Services"
        description="Send parcels across Kenya with Dreamline Express. Fast, reliable, and affordable parcel delivery."
      />

      <section className="border-b bg-background py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <h2 className="font-heading text-2xl font-bold">Reliable Parcel Delivery</h2>
              <p className="mt-4 text-muted-foreground">
                Dreamline Express offers parcel delivery services across our route network. Send documents,
                packages, and goods to any destination we serve with confidence.
              </p>

              <div className="mt-8 space-y-4">
                <Card>
                  <CardContent className="flex items-start gap-4 pt-6">
                    <Package className="size-6 text-primary shrink-0" />
                    <div>
                      <h3 className="font-semibold">What We Carry</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Documents, small packages, and personal items. Contact us for details on size and weight restrictions.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="flex items-start gap-4 pt-6">
                    <Phone className="size-6 text-primary shrink-0" />
                    <div>
                      <h3 className="font-semibold">How to Send</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Visit any Dreamline Express booking office with your parcel. Our staff will help you complete the process.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="flex items-start gap-4 pt-6">
                    <Mail className="size-6 text-primary shrink-0" />
                    <div>
                      <h3 className="font-semibold">Tracking</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Keep your receipt for tracking. Recipients can collect parcels at the destination booking office.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <div className="relative h-80 rounded-lg overflow-hidden lg:h-auto">
              <Image
                src="/images/parcels.png"
                alt="Parcel delivery"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="border-b bg-background py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <h2 className="font-heading text-2xl font-bold">Contact Us for Parcels</h2>
          <p className="mt-2 text-muted-foreground">
            Get in touch for parcel rates, pickup schedules, and special requirements.
          </p>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {content.phone && (
              <Card>
                <CardContent className="flex items-center gap-4 pt-6">
                  <Phone className="size-6 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Call Us</p>
                    <a href={`tel:${content.phone.replace(/\s/g, '')}`} className="font-semibold hover:text-primary">
                      {content.phone}
                    </a>
                  </div>
                </CardContent>
              </Card>
            )}

            {content.email && (
              <Card>
                <CardContent className="flex items-center gap-4 pt-6">
                  <Mail className="size-6 text-primary" />
                  <div>
                    <p className="text-sm text-muted-foreground">Email Us</p>
                    <a href={`mailto:${content.email}`} className="font-semibold hover:text-primary">
                      {content.email}
                    </a>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </section>

      <section className="bg-primary py-16 text-primary-foreground">
        <div className="mx-auto max-w-3xl px-4 text-center md:px-6">
          <h2 className="font-heading text-3xl font-bold">Need to Travel Too?</h2>
          <p className="mt-4 text-lg text-primary-foreground/90">
            Book your seat alongside your parcel or send it ahead of your journey.
          </p>
          <a
            href="/book"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 font-semibold text-accent-foreground transition-colors hover:bg-accent/85"
          >
            Book a Seat
            <Package className="size-5" />
          </a>
        </div>
      </section>
    </>
  )
}
