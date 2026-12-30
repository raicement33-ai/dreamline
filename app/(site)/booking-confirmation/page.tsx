'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { PageHeader, StatusPill, UnpaidWarning } from '@/components/site/blocks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle2, Download, RefreshCw, Phone, AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import { formatKES, formatDate, formatTime } from '@/lib/format'
import { trackGoogleAdsConversionOnce } from '@/lib/gtm'
import Link from 'next/link'

const SUPPORT_PHONE = '0733376508'
const SUPPORT_PHONE_FORMATTED = '0733 376 508'

type BookingStatus = {
  reference: string
  status: string
  paymentStatus: string
  passenger: { name: string; phone: string; email: string }
  route: { origin: string; destination: string }
  travelDate: string
  departureTime: string
  busName: string
  seats: string[]
  totalFare: number
  boardingPoint: string
  dropoffPoint: string
  hasReceipt: boolean
  hasTicket: boolean
}

function BookingConfirmationContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState<BookingStatus | null>(null)
  const [polling, setPolling] = useState(false)

  const reference = searchParams.get('ref')?.toUpperCase()

  useEffect(() => {
    if (!reference) {
      router.push('/book')
      return
    }
    fetchBooking()
  }, [reference])

  // Track Google Ads conversion when payment is confirmed
  useEffect(() => {
    if (booking && booking.status === 'paid' && booking.totalFare > 0) {
      // Only track if this is a successful paid booking
      trackGoogleAdsConversionOnce(booking.reference, booking.totalFare)
    }
  }, [booking])

  const fetchBooking = async () => {
    if (!reference) return
    try {
      const res = await fetch(`/api/bookings/${reference}/lookup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      })
      if (!res.ok) {
        const fallbackRes = await fetch(`/api/bookings/${reference}/lookup`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: '', email: '' }),
        })
        if (!fallbackRes.ok) throw new Error('Booking not found')
        const data = await fallbackRes.json()
        setBooking(data)
      } else {
        const data = await res.json()
        setBooking(data)
      }
    } catch (err) {
      toast.error('Failed to load booking details')
    } finally {
      setLoading(false)
    }
  }

  const pollPaymentStatus = async () => {
    if (!booking) return
    setPolling(true)
    for (let i = 0; i < 10; i++) {
      await new Promise((resolve) => setTimeout(resolve, 3000))
      await fetchBooking()
      if (booking.status === 'paid') break
    }
    setPolling(false)
  }

  const downloadReceipt = () => {
    if (!reference) return
    window.open(`/api/receipt/${reference}`, '_blank')
  }

  const downloadTicket = () => {
    if (!reference) return
    window.open(`/api/ticket/${reference}`, '_blank')
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center md:px-6">
        <p className="text-gray-600">Loading booking details...</p>
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center md:px-6">
        <h1 className="font-heading text-2xl font-bold text-gray-900">Booking Not Found</h1>
        <p className="mt-4 text-gray-600">We couldn't find a booking with that reference.</p>
        <Button className="mt-6" onClick={() => router.push('/book')}>
          Book a Trip
        </Button>
      </div>
    )
  }

  const isPaid = booking.status === 'paid'

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 md:px-6">
      <PageHeader
        title={isPaid ? 'Payment Successful!' : 'Booking Confirmation'}
        description={`Reference: ${booking.reference}`}
      />

      <Card className="mt-8">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Booking Details</CardTitle>
            <StatusPill status={booking.status} label={booking.status.replace('_', ' ')} />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Passenger</span>
              <span className="font-medium text-gray-900">{booking.passenger.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Route</span>
              <span className="font-medium text-gray-900">{booking.route.origin} to {booking.route.destination}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Date</span>
              <span className="font-medium text-gray-900">{formatDate(booking.travelDate)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Departure</span>
              <span className="font-medium text-gray-900">{formatTime(booking.departureTime)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Bus</span>
              <span className="font-medium text-gray-900">{booking.busName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Seats</span>
              <span className="font-medium text-gray-900">{booking.seats.join(', ')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Boarding</span>
              <span className="font-medium text-gray-900">{booking.boardingPoint}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Drop-off</span>
              <span className="font-medium text-gray-900">{booking.dropoffPoint}</span>
            </div>
            <div className="border-t pt-4">
              <div className="flex justify-between">
                <span className="font-semibold text-gray-900">Total Amount</span>
                <span className="text-xl font-bold text-gray-900">{formatKES(booking.totalFare)}</span>
              </div>
            </div>
          </div>

          {!isPaid && (
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="size-5 text-amber-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-amber-900">
                  <p className="font-semibold mb-2">Payment Required</p>
                  <p className="mb-2">Your booking has been received successfully. Please wait for the M-Pesa payment prompt on your phone and complete payment.</p>
                  <p className="font-semibold text-amber-700">IMPORTANT: This is a provisional ticket and is NOT valid for travel until payment has been successfully completed and verified. Once payment is confirmed, your ticket will be marked PAID and VALID FOR TRAVEL.</p>
                  <p className="mt-2 font-semibold">For assistance, call {SUPPORT_PHONE_FORMATTED}</p>
                </div>
              </div>
            </div>
          )}

          {isPaid && (
            <div className="rounded-lg bg-green-50 border border-green-200 p-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="size-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-green-900">
                  <p className="font-semibold mb-1">Payment Confirmed</p>
                  <p>Your ticket is now VALID FOR TRAVEL. You can download your official ticket below.</p>
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3 pt-4">
            {isPaid ? (
              <>
                <Button className="w-full bg-green-600 hover:bg-green-700" onClick={downloadTicket}>
                  <Download className="mr-2 size-4" />
                  Download Ticket
                </Button>
                <Button variant="outline" className="w-full" onClick={downloadReceipt}>
                  <Download className="mr-2 size-4" />
                  Download Receipt
                </Button>
              </>
            ) : (
              <>
                <Button
                  className="w-full"
                  onClick={pollPaymentStatus}
                  disabled={polling}
                >
                  {polling ? (
                    <>
                      <RefreshCw className="mr-2 size-4 animate-spin" />
                      Checking Payment Status...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="mr-2 size-4" />
                      Check Payment Status
                    </>
                  )}
                </Button>
                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={downloadReceipt}>
                    <Download className="mr-2 size-4" />
                    Download Invoice
                  </Button>
                  <Button variant="outline" className="flex-1" onClick={() => window.open(`/api/ticket/${reference}/provisional`, '_blank')}>
                    <Download className="mr-2 size-4" />
                    Provisional Ticket
                  </Button>
                </div>
              </>
            )}
            <Button
              variant="ghost"
              className="w-full"
              onClick={() => router.push('/manage-booking')}
            >
              Manage Booking
            </Button>
          </div>

          <div className="flex items-center justify-center gap-2 pt-4 text-sm text-gray-600">
            <Phone className="size-4" />
            <span>Need help? Call </span>
            <Link href={`tel:${SUPPORT_PHONE}`} className="font-semibold text-blue-600 hover:underline">
              {SUPPORT_PHONE_FORMATTED}
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default function BookingConfirmationPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-2xl px-4 py-16 text-center md:px-6"><p className="text-gray-600">Loading...</p></div>}>
      <BookingConfirmationContent />
    </Suspense>
  )
}
