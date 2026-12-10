import Link from 'next/link'
import { Ticket } from 'lucide-react'
import { mainNav } from '@/lib/nav'
import { Logo } from './logo'
import { MobileNav } from './mobile-nav'

export function SiteHeader({ announcement, phone }: { announcement?: string; phone?: string }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85">
      {announcement ? (
        <div className="bg-ink px-4 py-2 text-center text-xs leading-relaxed text-ink-foreground md:text-sm">
          {announcement}
        </div>
      ) : null}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-secondary hover:text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/manage-booking"
            className="hidden items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent/85 sm:flex"
          >
            <Ticket className="size-4" aria-hidden />
            My Booking
          </Link>
          <MobileNav phone={phone} />
        </div>
      </div>
    </header>
  )
}
