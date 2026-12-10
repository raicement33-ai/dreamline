'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { PageHeader } from '@/components/site/blocks'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Download, Search } from 'lucide-react'
import { toast } from 'sonner'

export default function ReceiptPage() {
  const router = useRouter()
  const [reference, setReference] = useState('')
  const [loading, setLoading] = useState(false)

  const handleDownload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!reference) {
      toast.error('Please enter your booking reference')
      return
    }

    setLoading(true)
    try {
      window.open(`/api/receipt/${reference.toUpperCase()}`, '_blank')
    } catch (err) {
      toast.error('Failed to download receipt')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-8 md:px-6">
      <PageHeader
        title="Download Receipt"
        description="Enter your booking reference to download your payment receipt"
      />

      <Card className="mt-8">
        <CardContent className="pt-6">
          <form onSubmit={handleDownload} className="space-y-4">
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
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Downloading...' : (
                <>
                  <Download className="mr-2 size-4" />
                  Download Receipt
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="mt-6 text-center">
        <p className="text-sm text-muted-foreground">Need to manage your booking?</p>
        <Button variant="link" onClick={() => router.push('/manage-booking')}>
          Manage Booking
        </Button>
      </div>
    </div>
  )
}
