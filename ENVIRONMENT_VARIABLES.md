# Dreamline Express - Environment Variables Documentation

## Required Environment Variables

### Email Notifications (Resend)

| Variable | Description | Where to Get |
|----------|-------------|-------------|
| `RESEND_API_KEY` | API key for Resend email service | https://resend.com/api-keys |
| `BOOKING_SENDER_EMAIL` | Verified sender email address | Configure in Resend dashboard |
| `BOOKING_RECEIVER_EMAIL` | Email to receive booking notifications | Your business email |

### M-Pesa Payment (Safaricom Daraja)

| Variable | Description | Where to Get |
|----------|-------------|-------------|
| `MPESA_CONSUMER_KEY` | Consumer Key for Daraja API | https://developer.safaricom.co.ke/ |
| `MPESA_CONSUMER_SECRET` | Consumer Secret for Daraja API | https://developer.safaricom.co.ke/ |
| `MPESA_SHORTCODE` | Shortcode or Paybill Number | From your M-Pesa account |
| `MPESA_PASSKEY` | Passkey for STK Push | From your M-Pesa account |
| `MPESA_ENV` | Environment: `sandbox` or `production` | Set based on your setup |
| `MPESA_TRANSACTION_TYPE` | Transaction type | Usually `CustomerPayBillOnline` |
| `MPESA_PARTY_B` | Party B (usually same as shortcode) | Usually same as MPESA_SHORTCODE |
| `MPESA_CALLBACK_BASE_URL` | Callback URL for payment verification | Your domain (must be public) |

## Optional Environment Variables

### Database (Not required for frontend-only mode)

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `DATABASE_URL` | PostgreSQL connection string |

### Authentication (Not required for frontend-only mode)

| Variable | Description |
|----------|-------------|
| `BETTER_AUTH_SECRET` | Secret key for Better Auth (min 32 chars) |
| `BETTER_AUTH_URL` | Base URL for your application |
| `ADMIN_EMAILS` | Admin email addresses (comma-separated) |

## Vercel Variables (Automatically Set)

| Variable | Description |
|----------|-------------|
| `VERCEL_URL` | Vercel deployment URL |
| `VERCEL_PROJECT_PRODUCTION_URL` | Production URL |

## Getting Started

### 1. Resend (Email)
1. Sign up at https://resend.com/
2. Create an API key
3. Verify your sender email address
4. Add `RESEND_API_KEY` and `BOOKING_SENDER_EMAIL` to your environment

### 2. M-Pesa Daraja
1. Register at https://developer.safaricom.co.ke/
2. Create an app to get Consumer Key and Secret
3. For sandbox, use test credentials provided by Safaricom
4. Add all `MPESA_*` variables to your environment
5. Ensure your callback URL is publicly accessible

### 3. Local Development
Create a `.env.local` file in the project root with your values:

```env
RESEND_API_KEY=re_xxxxxxxxxxxxx
BOOKING_SENDER_EMAIL=noreply@dreamline.co.ke
BOOKING_RECEIVER_EMAIL=dreamlineexpress9@gmail.com
MPESA_CONSUMER_KEY=your-consumer-key
MPESA_CONSUMER_SECRET=your-consumer-secret
MPESA_SHORTCODE=174379
MPESA_PASSKEY=your-passkey
MPESA_ENV=sandbox
MPESA_TRANSACTION_TYPE=CustomerPayBillOnline
MPESA_PARTY_B=174379
MPESA_CALLBACK_BASE_URL=http://localhost:3000
```

### 4. Vercel Deployment
Add all environment variables in Vercel project settings under "Environment Variables".

**For production deployment (dreamline-express.co.ke):**

```env
RESEND_API_KEY=re_xxxxxxxxxxxxx
BOOKING_SENDER_EMAIL=dreamlineexpress977@gmail.com
BOOKING_RECEIVER_EMAIL=dreamlineexpress977@gmail.com
MPESA_CONSUMER_KEY=your-consumer-key
MPESA_CONSUMER_SECRET=your-consumer-secret
MPESA_SHORTCODE=174379
MPESA_PASSKEY=your-passkey
MPESA_ENV=production
MPESA_TRANSACTION_TYPE=CustomerPayBillOnline
MPESA_PARTY_B=174379
MPESA_CALLBACK_BASE_URL=https://www.dreamline-express.co.ke
```

**Important:** Set `MPESA_ENV=production` for live payments and ensure `MPESA_CALLBACK_BASE_URL` is set to `https://www.dreamline-express.co.ke` for production callbacks.

## Customer Support Number

The official customer support number is:
- **Phone:** 0733 527 077
- **WhatsApp:** https://wa.me/254733527077

This number is hardcoded throughout the website for consistency.
