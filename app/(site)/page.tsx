import { SearchForm } from '@/components/booking/search-form'
import { listTowns } from '@/lib/queries'
import { getSiteContent } from '@/lib/content'
import { todayInNairobi, addDays, MAX_ADVANCE_DAYS } from '@/lib/format'
import { ArrowRight, Bus, Shield, Wifi, Phone, MessageCircle } from 'lucide-react'
import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'

const SUPPORT_PHONE = '0733527077'
const SUPPORT_PHONE_FORMATTED = '0733 527 077'
const WHATSAPP_URL = 'https://wa.me/254733527077'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const towns = await listTowns()
  const content = await getSiteContent()
  const today = todayInNairobi()
  const maxDate = addDays(today, MAX_ADVANCE_DAYS)

  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 text-white">
        <div className="absolute inset-0">
          <Image
            src="/images/hero-bus.png"
            alt="Dreamline Express Bus"
            fill
            className="object-cover opacity-20"
            priority
          />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 py-20 md:px-6 md:py-32 lg:py-40">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="font-heading text-4xl font-extrabold tracking-tight md:text-5xl lg:text-6xl">
              {content.hero_title}
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-blue-100 md:text-xl">
              {content.hero_subtitle}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm">
              <Link href={`tel:${SUPPORT_PHONE}`} className="flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 hover:bg-white/20">
                <Phone className="size-4" />
                <span className="font-semibold">{SUPPORT_PHONE_FORMATTED}</span>
              </Link>
              <Link href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-full bg-green-500/20 px-4 py-2 hover:bg-green-500/30">
                <MessageCircle className="size-4" />
                <span className="font-semibold">WhatsApp</span>
              </Link>
            </div>
          </div>

          {/* Search Form */}
          <div className="mt-10 rounded-2xl bg-white p-6 shadow-2xl md:p-8">
            <SearchForm towns={towns} today={today} maxDate={maxDate} />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-b bg-gray-50 py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                <Bus className="size-8" aria-hidden />
              </div>
              <h3 className="font-heading text-xl font-bold text-gray-900">Modern Fleet</h3>
              <p className="mt-2 text-sm text-gray-600">
                Travel in comfort with our well-maintained, air-conditioned buses across Kenya.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                <Shield className="size-8" aria-hidden />
              </div>
              <h3 className="font-heading text-xl font-bold text-gray-900">Safe Travel</h3>
              <p className="mt-2 text-sm text-gray-600">
                Professional drivers, regular maintenance, and 24/7 support for your peace of mind.
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                <Wifi className="size-8" aria-hidden />
              </div>
              <h3 className="font-heading text-xl font-bold text-gray-900">Onboard Amenities</h3>
              <p className="mt-2 text-sm text-gray-600">
                Wi-Fi, power outlets, reclining seats, and more on select routes.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Routes Section */}
      <section className="border-b bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <h2 className="font-heading text-3xl font-bold text-gray-900">Popular Routes</h2>
          <p className="mt-2 text-gray-600">Book our most travelled destinations</p>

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
                className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4 transition-colors hover:border-blue-500 hover:bg-blue-50"
              >
                <div>
                  <p className="font-semibold text-gray-900">{route.from}</p>
                  <p className="text-sm text-gray-600">to {route.to}</p>
                  <p className="text-xs text-gray-500">{route.desc}</p>
                </div>
                <ArrowRight className="size-5 text-gray-400" aria-hidden />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-blue-900 py-16 text-white">
        <div className="mx-auto max-w-3xl px-4 text-center md:px-6">
          <h2 className="font-heading text-3xl font-bold">Ready to travel?</h2>
          <p className="mt-4 text-lg text-blue-100">
            Book your seat online in minutes and pay securely with M-Pesa.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/book"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 font-semibold text-blue-900 transition-colors hover:bg-gray-100"
            >
              Book Now
              <ArrowRight className="size-5" aria-hidden />
            </Link>
            <Link
              href={`tel:${SUPPORT_PHONE}`}
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-6 py-3 font-semibold transition-colors hover:bg-white/10"
            >
              <Phone className="size-5" aria-hidden />
              {SUPPORT_PHONE_FORMATTED}
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
