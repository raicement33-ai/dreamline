import Link from 'next/link'
import { cn } from '@/lib/utils'

export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <Link href="/" className={cn('flex items-center gap-2.5', className)} aria-label="Dreamline Express home">
      <span
        aria-hidden
        className={cn(
          'flex size-9 items-center justify-center rounded-md font-heading text-lg font-extrabold',
          inverted ? 'bg-accent text-accent-foreground' : 'bg-primary text-primary-foreground',
        )}
      >
        D
      </span>
      <span className="flex flex-col leading-none">
        <span className={cn('font-heading text-lg font-extrabold tracking-tight', inverted ? 'text-ink-foreground' : 'text-primary')}>
          Dreamline
        </span>
        <span
          className={cn(
            'font-heading text-[0.65rem] font-semibold uppercase tracking-[0.28em]',
            inverted ? 'text-accent' : 'text-muted-foreground',
          )}
        >
          Express
        </span>
      </span>
    </Link>
  )
}
