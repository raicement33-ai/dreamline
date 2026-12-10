import { AlertTriangle, CheckCircle2, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'
import { UNPAID_WARNING } from '@/lib/nav'

export function PageHeader({ eyebrow, title, description }: { eyebrow?: string; title: string; description?: string }) {
  return (
    <section className="border-b bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-10 md:px-6 md:py-14">
        {eyebrow ? (
          <p className="font-heading text-xs font-semibold uppercase tracking-[0.25em] text-accent">{eyebrow}</p>
        ) : null}
        <h1 className="text-balance font-heading text-3xl font-extrabold md:text-5xl">{title}</h1>
        {description ? (
          <p className="max-w-2xl text-pretty leading-relaxed text-primary-foreground/80">{description}</p>
        ) : null}
      </div>
    </section>
  )
}

export function UnpaidWarning({ className, text = UNPAID_WARNING }: { className?: string; text?: string }) {
  return (
    <div
      role="alert"
      className={cn(
        'flex gap-3 rounded-lg border-2 border-destructive/40 bg-destructive/5 p-4 text-sm leading-relaxed text-foreground',
        className,
      )}
    >
      <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
      <p className="font-medium">{text}</p>
    </div>
  )
}

export function VerifiedBadge({ verified, label }: { verified: boolean; label?: string }) {
  return verified ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-xs font-semibold text-success">
      <CheckCircle2 className="size-3.5" aria-hidden />
      {label ?? 'Confirmed'}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-warning px-2 py-0.5 text-xs font-semibold text-warning-foreground">
      <Clock className="size-3.5" aria-hidden />
      {label ? `${label} awaiting confirmation` : 'Awaiting confirmation'}
    </span>
  )
}

const statusStyles: Record<string, string> = {
  paid: 'bg-success/10 text-success',
  pending_payment: 'bg-warning text-warning-foreground',
  processing: 'bg-warning text-warning-foreground',
  unpaid: 'bg-warning text-warning-foreground',
  pending: 'bg-warning text-warning-foreground',
  initiated: 'bg-secondary text-secondary-foreground',
  cancelled: 'bg-destructive/10 text-destructive',
  expired: 'bg-muted text-muted-foreground',
  failed: 'bg-destructive/10 text-destructive',
  sent: 'bg-success/10 text-success',
  not_configured: 'bg-warning text-warning-foreground',
}

export function StatusPill({ status, label }: { status: string; label: string }) {
  return (
    <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold', statusStyles[status] ?? 'bg-secondary')}>
      {label}
    </span>
  )
}

export const fieldClass =
  'h-12 w-full rounded-lg border border-input bg-card px-3 text-base text-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:opacity-60 md:text-sm'
