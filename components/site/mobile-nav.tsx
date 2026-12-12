'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Menu, Phone, Ticket, MessageCircle } from 'lucide-react'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { mainNav } from '@/lib/nav'

const SUPPORT_PHONE = '0733527077'
const SUPPORT_PHONE_FORMATTED = '0733 527 077'
const WHATSAPP_URL = 'https://wa.me/254733527077'

export function MobileNav({ phone }: { phone?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className="flex size-11 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-900 lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent side="right" className="w-[85vw] max-w-sm gap-0 p-0">
        <SheetHeader className="border-b border-gray-200 p-4">
          <SheetTitle className="font-heading text-blue-900">Dreamline Express</SheetTitle>
        </SheetHeader>
        <nav aria-label="Mobile" className="flex flex-col p-2">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="rounded-md px-3 py-3 text-base font-medium text-gray-700 hover:bg-gray-100"
          >
            Home
          </Link>
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-3 text-base font-medium text-gray-700 hover:bg-gray-100"
            >
              {item.label}
            </Link>
          ))}
          <Link href="/faq" onClick={() => setOpen(false)} className="rounded-md px-3 py-3 text-base font-medium text-gray-700 hover:bg-gray-100">
            FAQs
          </Link>
        </nav>
        <div className="mt-auto flex flex-col gap-2 border-t border-gray-200 p-4">
          <Link
            href="/manage-booking"
            onClick={() => setOpen(false)}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white"
          >
            <Ticket className="size-4" aria-hidden />
            Manage My Booking
          </Link>
          <a
            href={`tel:${SUPPORT_PHONE}`}
            className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 font-semibold text-white"
          >
            <Phone className="size-4" aria-hidden />
            {SUPPORT_PHONE_FORMATTED}
          </a>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-lg border border-green-600 px-4 py-3 font-semibold text-green-600 hover:bg-green-50"
          >
            <MessageCircle className="size-4" aria-hidden />
            WhatsApp
          </a>
        </div>
      </SheetContent>
    </Sheet>
  )
}
