'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PageHeader, StatusPill, UnpaidWarning } from '@/components/site/blocks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Download, Search, Ticket } from 'lucide-react'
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

export default function ManageBookingPage() {
  const router = useRouter()
  const [step, setStep] = useState<'search' | 'result'>('search')
  const [loading, setLoading] = useState(false)
  const [booking, setBooking] = useState<BookingStatus | null>(null)

  const [reference, setReference] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!reference) {
      toast.error('Please enter your booking reference')
      return
    }

    setLoading(true)
    try {
      const res = await fetch(`/api/bookings/${reference.toUpperCase()}/lookup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, email }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Booking not found')
      }

      const data = await res.json()
      setBooking(data)
      setStep('result')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to find booking')
    } finally {
      setLoading(false)
    }
  }

  const downloadReceipt = () => {
    if (!booking) return
    window.open(`/api/receipt/${booking.reference}`, '_blank')
  }

  const downloadTicket = () => {
    if (!booking) return
    window.open(`/api/ticket/${booking.reference}`, '_blank')
  }

  const bookNew = () => {
    router.push('/book')
  }

  if (step === 'search') {
    return (
      <div className="mx-auto max-w-md px-4 py-8 md:px-6">
        <PageHeader
          title="Manage Your Booking"
          description="Enter your booking reference to view or download your ticket"
        />

        <Card className="mt-8">
          <CardContent className="pt-6">
            <form onSubmit={handleSearch} className="space-y-4">
              <div>
                <Label htmlFor="reference">Booking Reference</Label>
                <Input
                  id="reference"
                  placeholder="DLXXXXXXXX"
                  value={reference}
                  onChange={(e) => setReference(e.target.value.toUpperCase())}
                  required
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number (optional)</Label>
                <Input
                  id="phone"
                  placeholder="07XX XXX XXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="email">Email Address (optional)</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Searching...' : (
                  <>
                    <Search className="mr-2 size-4" />
                    Find Booking
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="mt-6 text-center">
          <p className="text-sm text-muted-foreground">Don't have a booking yet?</p>
          <Button variant="link" onClick={bookNew}>
            Book a Trip
          </Button>
        </div>
      </div>
    )
  }

  if (step === 'result' && booking) {
    const isPaid = booking.status === 'paid'

    return (
      <div className="mx-auto max-w-2xl px-4 py-8 md:px-6">
        <div className="mb-6">
          <Button variant="ghost" onClick={() => setStep('search')} className="mb-4">
            ← Search Another Booking
          </Button>
          <h1 className="font-heading text-2xl font-bold">Booking Details</h1>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{booking.reference}</CardTitle>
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
                    <Ticket className="mr-2 size-4" />
                    Download Ticket
                  </Button>
                  <Button variant="outline" className="w-full" onClick={downloadReceipt}>
                    <Download className="mr-2 size-4" />
                    Download Receipt
                  </Button>
                </>
              ) : (
                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={downloadReceipt}>
                    <Download className="mr-2 size-4" />
                    Download Invoice
                  </Button>
                  <Button variant="outline" className="flex-1" onClick={() => window.open(`/api/ticket/${booking.reference}/provisional`, '_blank')}>
                    <Download className="mr-2 size-4" />
                    Provisional Ticket
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return null
}
