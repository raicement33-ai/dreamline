'use client'

import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import { ArrowLeftRight, Search } from 'lucide-react'
import { fieldClass } from '@/components/site/blocks'
import { cn } from '@/lib/utils'

type Town = { id: string; name: string; region: string }

export function SearchForm({
  towns,
  today,
  maxDate,
  defaults,
  compact = false,
}: {
  towns: Town[]
  today: string
  maxDate: string
  defaults?: { from?: number; to?: number; date?: string; pax?: number; cls?: string }
  compact?: boolean
}) {
  const router = useRouter()
  const [from, setFrom] = useState(defaults?.from ? String(defaults.from) : '')
  const [to, setTo] = useState(defaults?.to ? String(defaults.to) : '')
  const [date, setDate] = useState(defaults?.date ?? today)
  const [pax, setPax] = useState(String(defaults?.pax ?? 1))
  const [cls, setCls] = useState(defaults?.cls ?? 'standard')
  const [error, setError] = useState('')

  const grouped = useMemo(() => {
    const g = new Map<string, Town[]>()
    for (const t of towns) g.set(t.region, [...(g.get(t.region) ?? []), t])
    return [...g.entries()].sort(([a], [b]) => a.localeCompare(b))
  }, [towns])

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!from || !to) return setError('Choose where you are travelling from and to.')
    if (from === to) return setError('Departure and destination must be different towns.')
    if (!date || date < today || date > maxDate) return setError('Choose a travel date within the next 90 days.')
    setError('')
    const qs = new URLSearchParams({ from, to, date, pax, cls })
    router.push(`/book?${qs.toString()}`)
  }

  const townOptions = (
    <>
      <option value="">Select town</option>
      {grouped.map(([region, list]) => (
        <optgroup key={region} label={region}>
          {list.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </optgroup>
      ))}
    </>
  )

  return (
    <form
      onSubmit={submit}
      noValidate
      className={cn('grid grid-cols-2 gap-3', compact ? 'lg:grid-cols-[1fr_auto_1fr_1fr_0.6fr_0.8fr_auto]' : 'md:grid-cols-6')}
    >
      <div className={cn('col-span-2 flex items-end gap-2', compact ? 'lg:contents' : 'md:col-span-6 lg:col-span-6')}>
        <label className="flex flex-1 flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">From</span>
          <select className={fieldClass} value={from} onChange={(e) => setFrom(e.target.value)} required>
            {townOptions}
          </select>
        </label>
        <button
          type="button"
          onClick={() => {
            setFrom(to)
            setTo(from)
          }}
          className="mb-1 flex size-10 shrink-0 items-center justify-center rounded-full border bg-card text-primary hover:bg-secondary"
          aria-label="Swap departure and destination"
        >
          <ArrowLeftRight className="size-4" />
        </button>
        <label className="flex flex-1 flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">To</span>
          <select className={fieldClass} value={to} onChange={(e) => setTo(e.target.value)} required>
            {townOptions}
          </select>
        </label>
      </div>
      <label className={cn('col-span-2 flex flex-col gap-1.5', compact ? 'lg:col-span-1' : 'md:col-span-2')}>
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Travel date</span>
        <input
          type="date"
          className={fieldClass}
          value={date}
          min={today}
          max={maxDate}
          onChange={(e) => setDate(e.target.value)}
          required
        />
      </label>
      <label className={cn('flex flex-col gap-1.5', compact ? '' : 'md:col-span-1')}>
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Passengers</span>
        <select className={fieldClass} value={pax} onChange={(e) => setPax(e.target.value)}>
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </label>
      <label className={cn('flex flex-col gap-1.5', compact ? '' : 'md:col-span-1')}>
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Class</span>
        <select className={fieldClass} value={cls} onChange={(e) => setCls(e.target.value)}>
          <option value="standard">Standard</option>
          <option value="business">Business</option>
          <option value="vip">VIP</option>
          <option value="any">Any class</option>
        </select>
      </label>
      <div className={cn('col-span-2 flex flex-col justify-end', compact ? 'lg:col-span-1' : 'md:col-span-2')}>
        <button
          type="submit"
          className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 font-heading text-base font-bold text-accent-foreground transition-colors hover:bg-accent/85"
        >
          <Search className="size-5" aria-hidden />
          Search Buses
        </button>
      </div>
      {error ? (
        <p role="alert" className="col-span-2 text-sm font-medium text-destructive md:col-span-6 lg:col-span-full">
          {error}
        </p>
      ) : null}
    </form>
  )
}
