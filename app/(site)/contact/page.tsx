'use client'

import { useState } from 'react'
import { PageHeader } from '@/components/site/blocks'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Mail, MapPin, Phone, Send, MessageCircle } from 'lucide-react'
import { toast } from 'sonner'
import { getSiteContent } from '@/lib/content'
import Link from 'next/link'

const SUPPORT_PHONE = '0733527077'
const SUPPORT_PHONE_FORMATTED = '0733 527 077'
const WHATSAPP_URL = 'https://wa.me/254733527077'

export default function ContactPage() {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (!res.ok) throw new Error('Failed to send message')

      toast.success('Message sent successfully! We will get back to you soon.')
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' })
    } catch (err) {
      toast.error('Failed to send message. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Contact Us"
        description="Get in touch with Dreamline Express for inquiries, support, or feedback."
      />

      <section className="border-b bg-gray-50 py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <h2 className="font-heading text-2xl font-bold text-gray-900">Send Us a Message</h2>
              <p className="mt-2 text-gray-600">
                Fill out the form below and we will get back to you as soon as possible.
              </p>

              <Card className="mt-6">
                <CardContent className="pt-6">
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="name">Name</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone (optional)</Label>
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="subject">Subject</Label>
                      <Input
                        id="subject"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="message">Message</Label>
                      <Textarea
                        id="message"
                        rows={5}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        required
                      />
                    </div>
                    <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={loading}>
                      {loading ? 'Sending...' : (
                        <>
                          <Send className="mr-2 size-4" />
                          Send Message
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            <div>
              <h2 className="font-heading text-2xl font-bold text-gray-900">Contact Information</h2>
              <p className="mt-2 text-gray-600">
                Reach out to us through any of these channels.
              </p>

              <div className="mt-6 space-y-4">
                <Card className="border-l-4 border-l-green-500">
                  <CardContent className="flex items-center gap-4 pt-6">
                    <Phone className="size-6 text-green-600 shrink-0" />
                    <div>
                      <p className="text-sm text-gray-500">Phone</p>
                      <Link href={`tel:${SUPPORT_PHONE}`} className="font-semibold text-gray-900 hover:text-green-600">
                        {SUPPORT_PHONE_FORMATTED}
                      </Link>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-green-500">
                  <CardContent className="flex items-center gap-4 pt-6">
                    <MessageCircle className="size-6 text-green-600 shrink-0" />
                    <div>
                      <p className="text-sm text-gray-500">WhatsApp</p>
                      <Link href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-gray-900 hover:text-green-600">
                        Chat with us
                      </Link>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-blue-500">
                  <CardContent className="flex items-center gap-4 pt-6">
                    <Mail className="size-6 text-blue-600 shrink-0" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <a href="mailto:info@dreamline.co.ke" className="font-semibold text-gray-900 hover:text-blue-600">
                        info@dreamline.co.ke
                      </a>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-l-4 border-l-blue-500">
                  <CardContent className="flex items-start gap-4 pt-6">
                    <MapPin className="mt-1 size-6 text-blue-600 shrink-0" />
                    <div>
                      <p className="text-sm text-gray-500">Office Address</p>
                      <p className="font-semibold text-gray-900">
                        Dreamline Express booking office<br />
                        Nairobi, Kenya
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="text-lg text-gray-900">Office Hours</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Monday - Friday</span>
                      <span className="text-gray-900">6:00 AM - 8:00 PM</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Saturday - Sunday</span>
                      <span className="text-gray-900">6:00 AM - 6:00 PM</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Public Holidays</span>
                      <span className="text-gray-900">7:00 AM - 5:00 PM</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
