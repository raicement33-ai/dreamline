import 'server-only'

// Safaricom Daraja STK Push (Lipa Na M-Pesa Online).
// Required env: MPESA_CONSUMER_KEY, MPESA_CONSUMER_SECRET, MPESA_SHORTCODE, MPESA_PASSKEY.
// Optional: MPESA_ENV ("production" | "sandbox", default sandbox),
// MPESA_TRANSACTION_TYPE ("CustomerPayBillOnline" | "CustomerBuyGoodsOnline"),
// MPESA_PARTY_B (till number for Buy Goods; defaults to the shortcode),
// MPESA_CALLBACK_BASE_URL (public https origin that Safaricom can reach).

export function mpesaConfigured() {
  return Boolean(
    process.env.MPESA_CONSUMER_KEY &&
      process.env.MPESA_CONSUMER_SECRET &&
      process.env.MPESA_SHORTCODE &&
      process.env.MPESA_PASSKEY &&
      callbackBaseUrl(),
  )
}

function apiBase() {
  return process.env.MPESA_ENV === 'production'
    ? 'https://api.safaricom.co.ke'
    : 'https://sandbox.safaricom.co.ke'
}

export function callbackBaseUrl() {
  const explicit = process.env.MPESA_CALLBACK_BASE_URL
  if (explicit) return explicit.replace(/\/$/, '')
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  return null
}

async function accessToken() {
  const creds = Buffer.from(
    `${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`,
  ).toString('base64')
  const res = await fetch(`${apiBase()}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${creds}` },
    cache: 'no-store',
  })
  if (!res.ok) throw new Error(`M-Pesa auth failed (${res.status})`)
  const json = (await res.json()) as { access_token?: string }
  if (!json.access_token) throw new Error('M-Pesa auth returned no token')
  return json.access_token
}

function timestamp() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Nairobi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(new Date())
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00'
  return `${get('year')}${get('month')}${get('day')}${get('hour')}${get('minute')}${get('second')}`
}

function password(ts: string) {
  return Buffer.from(`${process.env.MPESA_SHORTCODE}${process.env.MPESA_PASSKEY}${ts}`).toString('base64')
}

export async function stkPush(opts: {
  amount: number
  phone: string
  reference: string
  callbackToken: string
}) {
  const token = await accessToken()
  const ts = timestamp()
  const res = await fetch(`${apiBase()}/mpesa/stkpush/v1/processrequest`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      BusinessShortCode: process.env.MPESA_SHORTCODE,
      Password: password(ts),
      Timestamp: ts,
      TransactionType: process.env.MPESA_TRANSACTION_TYPE ?? 'CustomerPayBillOnline',
      Amount: opts.amount,
      PartyA: opts.phone,
      PartyB: process.env.MPESA_PARTY_B ?? process.env.MPESA_SHORTCODE,
      PhoneNumber: opts.phone,
      CallBackURL: `${callbackBaseUrl()}/api/mpesa/callback/${opts.callbackToken}`,
      AccountReference: opts.reference.slice(0, 12),
      TransactionDesc: `Bus ${opts.reference}`.slice(0, 13),
    }),
    cache: 'no-store',
  })
  const json = (await res.json().catch(() => ({}))) as {
    MerchantRequestID?: string
    CheckoutRequestID?: string
    ResponseCode?: string
    ResponseDescription?: string
    errorMessage?: string
  }
  if (!res.ok || json.ResponseCode !== '0' || !json.CheckoutRequestID) {
    throw new Error(json.errorMessage ?? json.ResponseDescription ?? 'M-Pesa request was not accepted')
  }
  return { merchantRequestId: json.MerchantRequestID ?? null, checkoutRequestId: json.CheckoutRequestID }
}

/** Asks Safaricom directly for the outcome of an STK request. */
export async function stkQuery(checkoutRequestId: string) {
  const token = await accessToken()
  const ts = timestamp()
  const res = await fetch(`${apiBase()}/mpesa/stkpushquery/v1/query`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      BusinessShortCode: process.env.MPESA_SHORTCODE,
      Password: password(ts),
      Timestamp: ts,
      CheckoutRequestID: checkoutRequestId,
    }),
    cache: 'no-store',
  })
  const json = (await res.json().catch(() => ({}))) as {
    ResultCode?: string | number
    ResultDesc?: string
    errorCode?: string
    errorMessage?: string
  }
  if (json.ResultCode === undefined || json.ResultCode === null) {
    // Still processing or transient error: outcome unknown.
    return { state: 'unknown' as const, desc: json.errorMessage ?? 'Pending' }
  }
  const code = String(json.ResultCode)
  return { state: code === '0' ? ('paid' as const) : ('failed' as const), code, desc: json.ResultDesc ?? '' }
}
