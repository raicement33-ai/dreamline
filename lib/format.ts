export const TZ = 'Africa/Nairobi'

export function formatKES(amount: number) {
  return `KES ${amount.toLocaleString('en-KE')}`
}

export function todayInNairobi() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date())
}

export function nowMinutesInNairobi() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TZ,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date())
  const h = Number(parts.find((p) => p.type === 'hour')?.value ?? 0)
  const m = Number(parts.find((p) => p.type === 'minute')?.value ?? 0)
  return h * 60 + m
}

export function addDays(isoDate: string, days: number) {
  const d = new Date(`${isoDate}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export function formatDate(isoDate: string) {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-KE', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function formatTime(t: string | null | undefined) {
  if (!t) return '--:--'
  return t.slice(0, 5)
}

export function formatDuration(minutes: number | null | undefined) {
  if (!minutes) return ''
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `${h}h ${m}m` : `${h}h`
}

export function formatDateTime(d: Date | string | null | undefined) {
  if (!d) return ''
  return new Date(d).toLocaleString('en-KE', {
    timeZone: TZ,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function timeToMinutes(t: string) {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

export const MAX_ADVANCE_DAYS = 90
export const MAX_PASSENGERS = 10

export function normalizeKenyanPhone(input: string) {
  const digits = input.replace(/[^\d]/g, '')
  let n = digits
  if (n.startsWith('0') && n.length === 10) n = `254${n.slice(1)}`
  else if ((n.startsWith('7') || n.startsWith('1')) && n.length === 9) n = `254${n}`
  return /^254(7|1)\d{8}$/.test(n) ? n : null
}

export function statusLabel(status: string) {
  return (
    {
      pending_payment: 'Awaiting payment',
      paid: 'Paid',
      cancelled: 'Cancelled',
      expired: 'Expired',
      unpaid: 'Unpaid',
      processing: 'Processing',
      failed: 'Failed',
      initiated: 'Initiated',
      pending: 'Pending',
    } as Record<string, string>
  )[status] ?? status
}
