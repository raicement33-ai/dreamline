'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Menu, Phone, Ticket } from 'lucide-react'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { mainNav } from '@/lib/nav'

export function MobileNav({ phone }: { phone?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className="flex size-11 items-center justify-center rounded-lg border bg-card text-foreground lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent side="right" className="w-[85vw] max-w-sm gap-0 p-0">
        <SheetHeader className="border-b p-4">
          <SheetTitle className="font-heading text-primary">Dreamline Express</SheetTitle>
        </SheetHeader>
        <nav aria-label="Mobile" className="flex flex-col p-2">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="rounded-md px-3 py-3 text-base font-medium hover:bg-secondary"
          >
            Home
          </Link>
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-md px-3 py-3 text-base font-medium hover:bg-secondary"
            >
              {item.label}
            </Link>
          ))}
          <Link href="/faq" onClick={() => setOpen(false)} className="rounded-md px-3 py-3 text-base font-medium hover:bg-secondary">
            FAQs
          </Link>
        </nav>
        <div className="mt-auto flex flex-col gap-2 border-t p-4">
          <Link
            href="/manage-booking"
            onClick={() => setOpen(false)}
            className="flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 font-semibold text-accent-foreground"
          >
            <Ticket className="size-4" aria-hidden />
            Manage My Booking
          </Link>
          {phone ? (
            <a
              href={`tel:${phone.replace(/\s/g, '')}`}
              className="flex items-center justify-center gap-2 rounded-lg border px-4 py-3 font-medium"
            >
              <Phone className="size-4" aria-hidden />
              {phone}
            </a>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  )
}
