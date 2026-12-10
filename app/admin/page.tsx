'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'
import { PageHeader, StatusPill } from '@/components/site/blocks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { LogOut, Search, DollarSign, Bus, Calendar, Mail, CheckCircle, XCircle } from 'lucide-react'
import { formatKES, formatDate, formatTime } from '@/lib/format'
import { toast } from 'sonner'

type AdminStats = {
  bookings: { total: number; paid: number; pending: number; today: number }
  revenue: { total: number; today: number }
  schedules: { total: number; active: number }
  buses: { total: number; active: number }
  emails: { sent: number; failed: number; total: number }
}

type Booking = {
  booking: any
  passenger: any
  payment: any
}

export default function AdminPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [statsRes, bookingsRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch('/api/admin/bookings'),
      ])

      if (!statsRes.ok || !bookingsRes.ok) {
        router.push('/sign-in')
        return
      }

      const statsData = await statsRes.json()
      const bookingsData = await bookingsRes.json()

      setStats(statsData)
      setBookings(bookingsData.data || [])
    } catch (err) {
      console.error(err)
      router.push('/sign-in')
    } finally {
      setLoading(false)
    }
  }

  const handleSignOut = async () => {
    await authClient.signOut()
    router.push('/')
  }

  const filteredBookings = bookings.filter((b) => {
    const matchesSearch =
      !search ||
      b.booking.reference.toLowerCase().includes(search.toLowerCase()) ||
      b.passenger.fullName.toLowerCase().includes(search.toLowerCase()) ||
      b.passenger.phone.includes(search) ||
      b.passenger.email.toLowerCase().includes(search.toLowerCase())

    const matchesStatus = !statusFilter || b.booking.status === statusFilter

    return matchesSearch && matchesStatus
  })

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 md:px-6">
          <h1 className="font-heading text-xl font-bold">Dreamline Express Admin</h1>
          <Button variant="outline" onClick={handleSignOut}>
            <LogOut className="mr-2 size-4" />
            Sign Out
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 md:px-6">
        <PageHeader title="Dashboard" description="Overview of bookings, revenue, and operations" />

        {/* Stats Cards */}
        {stats && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
                <Calendar className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.bookings.total}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.bookings.paid} paid · {stats.bookings.pending} pending
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <DollarSign className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatKES(stats.revenue.total)}</div>
                <p className="text-xs text-muted-foreground">
                  {formatKES(stats.revenue.today)} today
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Active Schedules</CardTitle>
                <Bus className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.schedules.active}</div>
                <p className="text-xs text-muted-foreground">
                  of {stats.schedules.total} total
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Email Status</CardTitle>
                <Mail className="size-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats.emails.sent}</div>
                <p className="text-xs text-muted-foreground">
                  {stats.emails.failed} failed · {stats.emails.total} total
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Bookings Table */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Recent Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4 flex gap-4">
              <div className="flex-1">
                <Label htmlFor="search">Search</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Reference, passenger, phone, email..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="w-40">
                <Label htmlFor="status">Status</Label>
                <select
                  id="status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-10 w-full rounded-md border bg-card px-3 text-sm"
                >
                  <option value="">All</option>
                  <option value="paid">Paid</option>
                  <option value="pending_payment">Pending</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="expired">Expired</option>
                </select>
              </div>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Reference</TableHead>
                    <TableHead>Passenger</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Payment</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBookings.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground">
                        No bookings found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredBookings.map((b) => (
                      <TableRow key={b.booking.id}>
                        <TableCell className="font-mono font-medium">{b.booking.reference}</TableCell>
                        <TableCell>{b.passenger.fullName}</TableCell>
                        <TableCell>{b.passenger.phone}</TableCell>
                        <TableCell>{formatDate(b.booking.travelDate)}</TableCell>
                        <TableCell>{formatKES(b.booking.totalFare)}</TableCell>
                        <TableCell>
                          <StatusPill status={b.booking.status} label={b.booking.status.replace('_', ' ')} />
                        </TableCell>
                        <TableCell>
                          <StatusPill status={b.booking.paymentStatus} label={b.booking.paymentStatus.replace('_', ' ')} />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
