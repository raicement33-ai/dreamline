'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { SearchForm } from '@/components/booking/search-form'
import { SeatSelector } from '@/components/booking/seat-selector'
import { PageHeader, VerifiedBadge, StatusPill } from '@/components/site/blocks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { Clock, MapPin, Users, X, Download } from 'lucide-react'
import { formatKES, formatTime, formatDuration, todayInNairobi, addDays, MAX_ADVANCE_DAYS } from '@/lib/format'
import type { SeatState } from '@/lib/seats'
import { trackViewRoutes, trackSearchJourney, trackSelectSchedule, trackSelectSeats, trackBeginCheckout, trackSubmitBooking } from '@/lib/gtm'

type Town = { id: string; name: string; region: string }
type SearchResult = {
  scheduleId: string
  departureTime: string
  arrivalTime: string | null
  scheduleVerified: boolean
  boardingPoints: string[]
  dropoffPoints: string[]
  scheduleActive: boolean
  routeId: string
  routeActive: boolean
  corridor: string
  via: string[]
  durationMinutes: number | null
  distanceKm: number | null
  fareStandard: number
  fareVip: number
  fareVerified: boolean
  originName: string
  destinationName: string
  busId: string
  busName: string
  busActive: boolean
  seatClass: string
  seatLayout: string
  seatCount: number
  amenities: string[]
  fare: number
  seatsLeft: number
}

type ScheduleDetail = SearchResult & {
  routeActive: boolean
  scheduleActive: boolean
  busActive: boolean
  dropoffPoints: string[]
}

type BookingStep = 'search' | 'results' | 'seats' | 'passengers' | 'confirm' | 'payment' | 'success'

function BookPageContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [step, setStep] = useState<BookingStep>('search')
  const [towns, setTowns] = useState<Town[]>([])
  const [results, setResults] = useState<SearchResult[]>([])
  const [selectedSchedule, setSelectedSchedule] = useState<ScheduleDetail | null>(null)
  const [selectedSeats, setSelectedSeats] = useState<string[]>([])
  const [seatStates, setSeatStates] = useState<Record<string, SeatState>>({})
  const [loading, setLoading] = useState(false)
  const [searchDefaults, setSearchDefaults] = useState<{ from?: number; to?: number; date?: string; pax?: number; cls?: string }>({})

  // Passenger form state
  const [passengers, setPassengers] = useState<Array<{ name: string; phone: string; email: string }>>([{ name: '', phone: '', email: '' }])
  const [boardingPoint, setBoardingPoint] = useState('')
  const [dropoffPoint, setDropoffPoint] = useState('')

  // Booking state
  const [bookingReference, setBookingReference] = useState('')
  const [bookingId, setBookingId] = useState('')
  const [accessToken, setAccessToken] = useState('')
  const [totalFare, setTotalFare] = useState(0)
  const [paymentId, setPaymentId] = useState<number | null>(null)
  const [emailStatus, setEmailStatus] = useState<'sent' | 'failed' | 'not_configured' | null>(null)
  const [emailError, setEmailError] = useState<string | null>(null)
  const [customerEmailStatus, setCustomerEmailStatus] = useState<'sent' | 'failed' | 'not_configured' | null>(null)
  const [customerEmailError, setCustomerEmailError] = useState<string | null>(null)
  const [invoiceBase64, setInvoiceBase64] = useState<string | null>(null)
  const [ticketBase64, setTicketBase64] = useState<string | null>(null)

  const today = todayInNairobi()
  const maxDate = addDays(today, MAX_ADVANCE_DAYS)

  // Initialize from URL params
  useEffect(() => {
    const from = searchParams.get('from')
    const to = searchParams.get('to')
    const date = searchParams.get('date')
    const pax = searchParams.get('pax')
    const cls = searchParams.get('cls')

    if (from && to && date) {
      setSearchDefaults({
        from,
        to,
        date,
        pax: pax ? Number(pax) : 1,
        cls: cls || 'standard',
      })
      performSearch(from, to, date, cls || 'standard')
    }
  }, [searchParams])

  // Track page view on mount
  useEffect(() => {
    trackViewRoutes()
  }, [])

  // Fetch towns on mount
  useEffect(() => {
    fetch('/api/towns')
      .then((res) => res.json())
      .then((data) => setTowns(data))
      .catch((err) => toast.error('Failed to load towns'))
  }, [])

  const performSearch = async (fromId: string, toId: string, date: string, cls: string) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/schedules/search?from=${fromId}&to=${toId}&date=${date}&cls=${cls}`)
      if (!res.ok) throw new Error('Search failed')
      const data: SearchResult[] = await res.json()
      setResults(data)
      if (data.length > 0) {
        setStep('results')
        // Track search event
        const fromTown = towns.find(t => t.id === fromId)
        const toTown = towns.find(t => t.id === toId)
        if (fromTown && toTown) {
          trackSearchJourney(fromTown.name, toTown.name, date)
        }
      } else {
        toast.error('No schedules found for this route and date')
      }
    } catch (err) {
      toast.error('Failed to search schedules')
    } finally {
      setLoading(false)
    }
  }

  const selectSchedule = async (schedule: SearchResult) => {
    setLoading(true)
    try {
      // Use schedule details directly from search result (no extra API call needed)
      setSelectedSchedule(schedule as ScheduleDetail)

      // Get seat states
      const seatsRes = await fetch(`/api/schedules/${schedule.scheduleId}/seats?date=${searchDefaults.date}`)
      if (!seatsRes.ok) throw new Error('Failed to load seats')
      const states: Record<string, SeatState> = await seatsRes.json()
      setSeatStates(states)

      setStep('seats')
      // Track schedule selection
      trackSelectSchedule(schedule.scheduleId, schedule.departureTime)
    } catch (err) {
      toast.error('Failed to load schedule details')
    } finally {
      setLoading(false)
    }
  }

  const toggleSeat = (seat: string) => {
    const pax = searchDefaults.pax || 1
    setSelectedSeats((prev) => {
      if (prev.includes(seat)) {
        return prev.filter((s) => s !== seat)
      }
      if (prev.length < pax) {
        return [...prev, seat]
      }
      return prev
    })
  }

  const proceedToPassengers = () => {
    const pax = searchDefaults.pax || 1
    if (selectedSeats.length !== pax) {
      toast.error(`Please select exactly ${pax} seat${pax !== 1 ? 's' : ''}`)
      return
    }
    setPassengers(Array.from({ length: pax }, () => ({ name: '', phone: '', email: '' })))
    setBoardingPoint(selectedSchedule?.boardingPoints[0] || '')
    setDropoffPoint(selectedSchedule?.dropoffPoints[0] || '')
    setStep('passengers')
    // Track seat selection
    trackSelectSeats(selectedSeats.length, selectedSeats)
  }

  const proceedToConfirm = () => {
    // Validate passengers
    for (let i = 0; i < passengers.length; i++) {
      const p = passengers[i]
      if (!p.name || !p.phone || !p.email) {
        toast.error(`Please fill in all passenger details`)
        return
      }
    }
    if (!boardingPoint || !dropoffPoint) {
      toast.error('Please select boarding and drop-off points')
      return
    }
    setStep('confirm')
    // Track begin checkout
    if (selectedSchedule) {
      const totalFare = selectedSchedule.fare * selectedSeats.length
      trackBeginCheckout('pending', totalFare, passengers.length)
    }
  }

  const createBooking = async () => {
    if (!selectedSchedule) return

    setLoading(true)
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scheduleId: selectedSchedule.scheduleId,
          travelDate: searchDefaults.date,
          seatClass: selectedSchedule.seatClass as 'standard' | 'vip',
          seats: selectedSeats,
          passengers,
          boardingPoint,
          dropoffPoint,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        const errorMsg = err.error || 'Booking failed'
        const details = err.details ? ` (${err.details})` : ''
        throw new Error(errorMsg + details)
      }

      const data = await res.json()
      setBookingReference(data.reference)
      setBookingId(data.bookingId)
      setAccessToken(data.accessToken)
      setTotalFare(data.totalFare)
      setEmailStatus(data.emailStatus || null)
      setEmailError(data.emailError || null)
      setCustomerEmailStatus(data.customerEmailStatus || null)
      setCustomerEmailError(data.customerEmailError || null)
      setInvoiceBase64(data.invoiceBase64 || null)
      setTicketBase64(data.ticketBase64 || null)
      if (data.emailStatus === 'failed' || data.emailStatus === 'not_configured') {
        console.warn('Owner email status:', data.emailStatus, data.emailError)
      }
      if (data.customerEmailStatus === 'failed' || data.customerEmailStatus === 'not_configured') {
        console.warn('Customer email status:', data.customerEmailStatus, data.customerEmailError)
      }
      // Track booking submission
      if (selectedSchedule) {
        trackSubmitBooking(data.reference, data.totalFare, passengers.length)
      }
      setStep('payment')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create booking')
    } finally {
      setLoading(false)
    }
  }

  const initiatePayment = async () => {
    if (!bookingId || !totalFare) return

    const mainPassenger = passengers[0]
    setLoading(true)
    try {
      const res = await fetch('/api/payments/initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId,
          amount: totalFare,
          phone: mainPassenger.phone,
          accessToken,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Payment initiation failed')
      }

      const data = await res.json()
      setPaymentId(data.paymentId)
      toast.success('Check your phone for M-Pesa prompt')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to initiate payment')
    } finally {
      setLoading(false)
    }
  }

  const goToSearch = () => {
    setStep('search')
    setResults([])
    setSelectedSchedule(null)
    setSelectedSeats([])
    setSeatStates({})
  }

  if (step === 'search') {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 md:px-6">
        <PageHeader title="Book Your Journey" description="Search for available buses and select your preferred seats" />
        <div className="mt-8 rounded-lg border bg-card p-6">
          <SearchForm towns={towns} today={today} maxDate={maxDate} defaults={searchDefaults} />
        </div>
      </div>
    )
  }

  if (step === 'results') {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 md:px-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="font-heading text-2xl font-bold">Available Buses</h1>
            <p className="text-muted-foreground">
              {towns.find((t) => t.id === searchDefaults.from)?.name} to{' '}
              {towns.find((t) => t.id === searchDefaults.to)?.name} · {searchDefaults.date}
            </p>
          </div>
          <Button variant="outline" onClick={goToSearch}>
            <X className="mr-2 size-4" />
            Change Search
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <p className="text-muted-foreground">Loading schedules...</p>
          </div>
        ) : results.length === 0 ? (
          <div className="rounded-lg border bg-card p-8 text-center">
            <p className="text-muted-foreground">No direct bus is available for this journey on your selected date.</p>
            <p className="text-sm text-muted-foreground mt-2">
              For assistance, call <a href="tel:0733376508" className="font-semibold text-blue-600 hover:underline">0733 376 508</a>
            </p>
            <Button variant="outline" className="mt-4" onClick={goToSearch}>
              Search Again
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {results.map((result) => (
              <Card key={result.scheduleId} className="overflow-hidden">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-xl">{result.busName}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {result.seatClass === 'vip' ? 'VIP Class' : result.seatClass === 'business' ? 'Business Class' : 'Standard Class'}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">{formatKES(result.fare)}</p>
                      <p className="text-sm text-muted-foreground">per passenger</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="flex items-center gap-2">
                      <Clock className="size-5 text-muted-foreground" />
                      <div>
                        <p className="font-semibold">{formatTime(result.departureTime)}</p>
                        <p className="text-sm text-muted-foreground">
                          {result.arrivalTime ? formatTime(result.arrivalTime) : '--:--'} arrival
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="size-5 text-muted-foreground" />
                      <div>
                        <p className="font-semibold">{result.originName} → {result.destinationName}</p>
                        <p className="text-sm text-muted-foreground">
                          {result.distanceKm ? `${result.distanceKm} km` : ''} · {formatDuration(result.durationMinutes)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="size-5 text-muted-foreground" />
                      <div>
                        <p className="font-semibold">{result.seatsLeft} seats left</p>
                        <p className="text-sm text-muted-foreground">
                          {result.amenities.slice(0, 2).join(', ')}
                          {result.amenities.length > 2 ? '...' : ''}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <VerifiedBadge verified={result.scheduleVerified} label="Schedule" />
                    <VerifiedBadge verified={result.fareVerified} label="Fare" />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full"
                    disabled={result.seatsLeft < (searchDefaults.pax || 1)}
                    onClick={() => selectSchedule(result)}
                  >
                    {result.seatsLeft < (searchDefaults.pax || 1) ? 'Not enough seats' : 'Select Seats'}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    )
  }

  if (step === 'seats' && selectedSchedule) {
    const pax = searchDefaults.pax || 1
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 md:px-6">
        <div className="mb-6">
          <Button variant="ghost" onClick={() => setStep('results')} className="mb-4">
            ← Back to results
          </Button>
          <h1 className="font-heading text-2xl font-bold">Select Your Seats</h1>
          <p className="text-muted-foreground">
            {selectedSchedule.busName} · {selectedSchedule.originName} to {selectedSchedule.destinationName} ·{' '}
            {searchDefaults.date}
          </p>
        </div>

        <SeatSelector
          seatLayout={selectedSchedule.seatLayout}
          seatCount={selectedSchedule.seatCount}
          seatStates={seatStates}
          selectedSeats={selectedSeats}
          onToggleSeat={toggleSeat}
          maxSeats={pax}
        />

        <div className="mt-6 flex justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Total fare</p>
            <p className="text-2xl font-bold">{formatKES(selectedSchedule.fare * pax)}</p>
          </div>
          <Button
            size="lg"
            disabled={selectedSeats.length !== pax}
            onClick={proceedToPassengers}
          >
            Continue ({selectedSeats.length}/{pax} seats selected)
          </Button>
        </div>
      </div>
    )
  }

  if (step === 'passengers') {
    const pax = searchDefaults.pax || 1
    return (
      <div className="mx-auto max-w-2xl px-4 py-8 md:px-6">
        <div className="mb-6">
          <Button variant="ghost" onClick={() => setStep('seats')} className="mb-4">
            ← Back to seat selection
          </Button>
          <h1 className="font-heading text-2xl font-bold">Passenger Details</h1>
          <p className="text-muted-foreground">
            Seats: {selectedSeats.join(', ')} · {selectedSchedule?.originName} to {selectedSchedule?.destinationName}
          </p>
        </div>

        <Card>
          <CardContent className="space-y-6 pt-6">
            {passengers.map((passenger, index) => (
              <div key={index} className="space-y-4">
                <h3 className="font-semibold">
                  Passenger {index + 1} {index === 0 ? '(Primary contact)' : `(Seat ${selectedSeats[index]})`}
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor={`name-${index}`}>Full Name</Label>
                    <Input
                      id={`name-${index}`}
                      value={passenger.name}
                      onChange={(e) => {
                        const updated = [...passengers]
                        updated[index].name = e.target.value
                        setPassengers(updated)
                      }}
                      placeholder="Enter full name"
                    />
                  </div>
                  <div>
                    <Label htmlFor={`phone-${index}`}>Phone Number</Label>
                    <Input
                      id={`phone-${index}`}
                      value={passenger.phone}
                      onChange={(e) => {
                        const updated = [...passengers]
                        updated[index].phone = e.target.value
                        setPassengers(updated)
                      }}
                      placeholder="07XX XXX XXX"
                    />
                  </div>
                </div>
                {index === 0 && (
                  <div>
                    <Label htmlFor={`email-${index}`}>Email Address</Label>
                    <Input
                      id={`email-${index}`}
                      type="email"
                      value={passenger.email}
                      onChange={(e) => {
                        const updated = [...passengers]
                        updated[index].email = e.target.value
                        setPassengers(updated)
                      }}
                      placeholder="your@email.com"
                    />
                  </div>
                )}
              </div>
            ))}

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label htmlFor="boarding">Boarding Point</Label>
                <Select value={boardingPoint} onValueChange={setBoardingPoint}>
                  <SelectTrigger id="boarding">
                    <SelectValue placeholder="Select boarding point" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedSchedule?.boardingPoints.map((point) => (
                      <SelectItem key={point} value={point}>
                        {point}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="dropoff">Drop-off Point</Label>
                <Select value={dropoffPoint} onValueChange={setDropoffPoint}>
                  <SelectTrigger id="dropoff">
                    <SelectValue placeholder="Select drop-off point" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedSchedule?.dropoffPoints.map((point) => (
                      <SelectItem key={point} value={point}>
                        {point}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total fare</p>
              <p className="text-2xl font-bold">{formatKES((selectedSchedule?.fare || 0) * pax)}</p>
            </div>
            <Button size="lg" onClick={proceedToConfirm}>
              Review Booking
            </Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  if (step === 'confirm' && selectedSchedule) {
    const pax = searchDefaults.pax || 1
    const total = selectedSchedule.fare * pax
    return (
      <div className="mx-auto max-w-2xl px-4 py-8 md:px-6">
        <div className="mb-6">
          <Button variant="ghost" onClick={() => setStep('passengers')} className="mb-4">
            ← Back to passenger details
          </Button>
          <h1 className="font-heading text-2xl font-bold">Confirm Your Booking</h1>
        </div>

        <Card>
          <CardContent className="space-y-6 pt-6">
            <div>
              <h3 className="font-semibold mb-2">Journey Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Route</span>
                  <span>{selectedSchedule.originName} to {selectedSchedule.destinationName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date</span>
                  <span>{searchDefaults.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Departure</span>
                  <span>{formatTime(selectedSchedule.departureTime)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Bus</span>
                  <span>{selectedSchedule.busName} ({selectedSchedule.seatClass})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Seats</span>
                  <span>{selectedSeats.join(', ')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Boarding</span>
                  <span>{boardingPoint}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Drop-off</span>
                  <span>{dropoffPoint}</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Passenger Details</h3>
              <div className="space-y-2 text-sm">
                {passengers.map((p, i) => (
                  <div key={i} className="flex justify-between">
                    <span className="text-muted-foreground">Passenger {i + 1}</span>
                    <span>{p.name}</span>
                  </div>
                ))}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Contact</span>
                  <span>{passengers[0].phone} / {passengers[0].email}</span>
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between">
                <span className="text-lg font-semibold">Total Amount</span>
                <span className="text-2xl font-bold">{formatKES(total)}</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Payment will be processed via M-Pesa STK Push
              </p>
            </div>
          </CardContent>
          <CardFooter>
            <Button size="lg" className="w-full" onClick={createBooking} disabled={loading}>
              {loading ? 'Creating Booking...' : 'Confirm & Proceed to Payment'}
            </Button>
          </CardFooter>
        </Card>
      </div>
    )
  }

  if (step === 'payment') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8 md:px-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-gray-900">Booking Received Successfully</CardTitle>
            <p className="text-gray-600">
              Your booking reference is <span className="font-mono font-bold text-blue-600">{bookingReference}</span>
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-amber-50 border border-amber-200 p-4">
              <p className="text-sm text-gray-900 font-semibold mb-2">Payment Status: PENDING PAYMENT</p>
              <p className="text-sm text-gray-700">
                Your booking has been received successfully. Please wait for the M-Pesa payment prompt on your phone and complete payment.
              </p>
              <p className="text-sm text-red-600 font-semibold mt-2">
                IMPORTANT: This is a provisional ticket and is NOT valid for travel until payment has been successfully completed and verified. Once payment is confirmed, your ticket will be marked PAID and VALID FOR TRAVEL.
              </p>
              <p className="text-sm text-gray-700 mt-2">
                For assistance, call <a href="tel:0733376508" className="font-semibold text-blue-600 hover:underline">0733 376 508</a>.
              </p>
            </div>

            {selectedSchedule && (
              <div className="rounded-lg bg-gray-50 border border-gray-200 p-4 space-y-2">
                <h3 className="text-sm font-semibold text-gray-900">Booking Details</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="text-gray-600">Route:</div>
                  <div className="font-medium">{selectedSchedule.originName} to {selectedSchedule.destinationName}</div>
                  <div className="text-gray-600">Travel Date:</div>
                  <div className="font-medium">{searchDefaults.date}</div>
                  <div className="text-gray-600">Departure:</div>
                  <div className="font-medium">{selectedSchedule.departureTime}</div>
                  <div className="text-gray-600">Bus:</div>
                  <div className="font-medium">{selectedSchedule.busName}</div>
                  <div className="text-gray-600">Class:</div>
                  <div className="font-medium capitalize">{selectedSchedule.seatClass}</div>
                  <div className="text-gray-600">Seats:</div>
                  <div className="font-medium">{selectedSeats.join(', ')}</div>
                  <div className="text-gray-600">Passenger:</div>
                  <div className="font-medium">{passengers[0]?.name || 'N/A'}</div>
                  <div className="text-gray-600">Phone:</div>
                  <div className="font-medium">{passengers[0]?.phone || 'N/A'}</div>
                </div>
              </div>
            )}

            {emailStatus === 'sent' && (
              <div className="rounded-lg bg-green-50 border border-green-200 p-4">
                <p className="text-sm text-gray-900 font-semibold">Email Status: Sent</p>
                <p className="text-sm text-gray-700">Booking confirmation email has been sent to the administrator.</p>
              </div>
            )}

            {emailStatus === 'failed' && (
              <div className="rounded-lg bg-red-50 border border-red-200 p-4">
                <p className="text-sm text-gray-900 font-semibold">Email Status: Failed</p>
                <p className="text-sm text-gray-700">There was an issue sending the booking email. Please check with support.</p>
                {emailError && <p className="text-xs text-gray-500 mt-1">Error: {emailError}</p>}
              </div>
            )}

            {emailStatus === 'not_configured' && (
              <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-4">
                <p className="text-sm text-gray-900 font-semibold">Email Status: Not Configured</p>
                <p className="text-sm text-gray-700">Email service is not configured. Please contact support.</p>
              </div>
            )}

            <div className="flex gap-3 pt-4">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  if (invoiceBase64) {
                    const link = document.createElement('a')
                    link.href = `data:application/pdf;base64,${invoiceBase64}`
                    link.download = `invoice-${bookingReference}.pdf`
                    link.click()
                  } else {
                    toast.error('Invoice not available')
                  }
                }}
              >
                <Download className="mr-2 size-4" />
                Download Invoice
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => {
                  if (ticketBase64) {
                    const link = document.createElement('a')
                    link.href = `data:application/pdf;base64,${ticketBase64}`
                    link.download = `provisional-ticket-${bookingReference}.pdf`
                    link.click()
                  } else {
                    toast.error('Ticket not available')
                  }
                }}
              >
                <Download className="mr-2 size-4" />
                Download Provisional Ticket
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return null
}

export default function BookPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-8 md:px-6"><p className="text-muted-foreground">Loading...</p></div>}>
      <BookPageContent />
    </Suspense>
  )
}
