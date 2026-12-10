'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { PageHeader, StatusPill, UnpaidWarning } from '@/components/site/blocks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle2, Download, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { formatKES, formatDate, formatTime } from '@/lib/format'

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
        <p className="text-muted-foreground">Loading booking details...</p>
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center md:px-6">
        <h1 className="font-heading text-2xl font-bold">Booking Not Found</h1>
        <p className="mt-4 text-muted-foreground">We couldn't find a booking with that reference.</p>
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
              <span className="text-muted-foreground">Passenger</span>
              <span className="font-medium">{booking.passenger.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Route</span>
              <span className="font-medium">{booking.route.origin} to {booking.route.destination}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Date</span>
              <span className="font-medium">{formatDate(booking.travelDate)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Departure</span>
              <span className="font-medium">{formatTime(booking.departureTime)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Bus</span>
              <span className="font-medium">{booking.busName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Seats</span>
              <span className="font-medium">{booking.seats.join(', ')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Boarding</span>
              <span className="font-medium">{booking.boardingPoint}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Drop-off</span>
              <span className="font-medium">{booking.dropoffPoint}</span>
            </div>
            <div className="border-t pt-4">
              <div className="flex justify-between">
                <span className="font-semibold">Total Amount</span>
                <span className="text-xl font-bold">{formatKES(booking.totalFare)}</span>
              </div>
            </div>
          </div>

          {!isPaid && <UnpaidWarning />}

          <div className="flex flex-col gap-3 pt-4">
            {isPaid ? (
              <>
                <Button className="w-full" onClick={downloadTicket}>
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
        </CardContent>
      </Card>
    </div>
  )
}

export default function BookingConfirmationPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-2xl px-4 py-16 text-center md:px-6"><p className="text-muted-foreground">Loading...</p></div>}>
      <BookingConfirmationContent />
    </Suspense>
  )
}
