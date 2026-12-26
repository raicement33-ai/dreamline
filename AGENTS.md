# Dreamline Express - Development Guide

## Project Overview
This is a Next.js 16 application for Dreamline Express bus booking system, built with:
- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui components
- **Frontend-first architecture with local data** (no database required for basic operation)
- In-memory booking storage (for demo purposes)
- M-Pesa Daraja integration for payments
- Resend for email notifications
- PDF generation for receipts and tickets
- QR code generation for tickets

## Current Architecture

### Data Storage
The application now uses local TypeScript data files for routes, towns, schedules, and buses:
- `lib/data/towns.ts` - 51 Kenyan towns
- `lib/data/routes.ts` - 39 routes with fares
- `lib/data/schedules.ts` - Auto-generated schedules
- `lib/data/buses.ts` - 5 bus configurations

### Booking Storage
Bookings are stored in-memory using Maps. Note: In production, you should use a real database (MongoDB, PostgreSQL, or Vercel KV) for persistence across server restarts.

### Database Support (Optional)
The codebase includes MongoDB and PostgreSQL support, but they are not required for the basic booking flow. To use a database:
- Set `MONGODB_URI` for MongoDB
- Set `DATABASE_URL` for PostgreSQL

## Environment Variables

See `ENVIRONMENT_VARIABLES.md` for complete documentation.

### Email (Resend) - Required for email notifications
```env
RESEND_API_KEY=re_xxxxxxxxxxxxx
BOOKING_SENDER_EMAIL=noreply@dreamline.co.ke
BOOKING_RECEIVER_EMAIL=dreamlineexpress9@gmail.com
```

**Important Email Configuration:**
- `RESEND_API_KEY`: Your Resend API key (keep secret, never expose in frontend)
- `BOOKING_SENDER_EMAIL`: Must be a verified sender domain in Resend dashboard
- `BOOKING_RECEIVER_EMAIL`: Business email to receive booking notifications

**Email Sending:**
- New bookings trigger two emails:
  1. Business owner notification (to BOOKING_RECEIVER_EMAIL)
  2. Customer confirmation (to passenger's email)
- Both emails are sent in parallel; booking is saved even if email fails
- Email status is logged to console and returned in API response

**Testing Email Configuration:**
Use the test email endpoint to verify configuration:
```bash
POST /api/admin/test-email
{
  "to": "your-email@example.com"
}
```

### M-Pesa (Safaricom Daraja) - Required for payments
```env
MPESA_CONSUMER_KEY=your-consumer-key
MPESA_CONSUMER_SECRET=your-consumer-secret
MPESA_SHORTCODE=174379
MPESA_PASSKEY=your-passkey
MPESA_ENV=sandbox
MPESA_TRANSACTION_TYPE=CustomerPayBillOnline
MPESA_PARTY_B=174379
MPESA_CALLBACK_BASE_URL=https://your-domain.com
```

### Optional - Database (Not required for basic operation)
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database
DATABASE_URL=postgresql://user:password@host:port/database
BETTER_AUTH_SECRET=your-secret-key-min-32-characters
BETTER_AUTH_URL=https://your-domain.com
ADMIN_EMAILS=admin@example.com
```

## Customer Support
Official customer support number: **0733 376 508**
- Phone: `tel:0733376508`
- WhatsApp: `https://wa.me/254733376508`

This number is hardcoded throughout the website.

### Vercel (automatically set when deployed)
```env
VERCEL_URL=
VERCEL_PROJECT_PRODUCTION_URL=
```

## Database Setup

### MongoDB (Recommended)

#### 1. Create MongoDB Database
Create a MongoDB Atlas cluster or use a local MongoDB instance.

#### 2. Set Environment Variable
Set `MONGODB_URI` in your `.env.local`:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database
```

Example:
```env
MONGODB_URI=mongodb+srv://raicement33_db_user:FQNtdHTeyTQ9LI2b@cluster0.qjhojve.mongodb.net/dreamline
```

#### 3. Seed Routes and Towns
Run the MongoDB seed script to populate towns, routes, schedules, and buses:

```bash
npm run seed:mongodb
```

### PostgreSQL (Optional - for fallback)

#### 1. Create PostgreSQL Database
Create a PostgreSQL database and get the connection string.

#### 2. Run Migrations
The database schema is defined in `lib/db/schema.ts`. Use Drizzle Kit to generate and run migrations:

```bash
npm install -D drizzle-kit
npx drizzle-kit generate
npx drizzle-kit migrate
```

#### 3. Seed Routes and Towns
Run the seed script to populate towns, routes, schedules, and buses:

```bash
node --env-file=.env.local scripts/seed.mjs
```

## Development Commands

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start
```

## Key Features Implemented

### Booking System
- Search for buses by route, date, and class
- Seat selection with visual layout
- Passenger details form
- Booking confirmation
- M-Pesa STK Push payment initiation
- Payment status tracking

### Documents
- PDF invoice generation (with all required fields: invoice number, booking reference, passenger details, route, travel date, departure time, bus, seats, passenger count, fare per passenger, total amount, payment status, booking date)
- PDF provisional ticket generation (before payment - marked as NOT VALID FOR TRAVEL)
- PDF ticket generation (after payment verification with QR code)
- QR code on tickets for verification

### Email Notifications
- Booking notification to admin (BOOKING_RECEIVER_EMAIL)
- Ticket and receipt email to passenger after payment

### Admin Dashboard
- View all bookings with search and filters
- View statistics (revenue, bookings, schedules, buses)
- Manage routes, schedules, and buses
- View email delivery status

### Pages
- `/` - Homepage with hero and booking search
- `/book` - Full booking flow (search → seats → passengers → payment) with invoice and provisional ticket download
- `/manage-booking` - Manage existing bookings with invoice/provisional ticket download
- `/receipt` - Download receipt/invoice
- `/ticket` - Download ticket (paid) or provisional ticket (unpaid)
- `/booking-confirmation` - Payment status checking with download options
- `/routes` - View route network
- `/fares` - Fare information
- `/fleet` - Fleet information
- `/parcels` - Parcel services
- `/about` - About page
- `/contact` - Contact form
- `/faq` - Frequently asked questions
- `/terms` - Terms and conditions
- `/privacy` - Privacy policy
- `/admin` - Admin dashboard (protected)
- `/sign-in` - Admin sign-in

## API Routes

### Public
- `GET /api/towns` - List all towns
- `GET /api/schedules/search` - Search schedules
- `GET /api/schedules/[id]` - Get schedule details
- `GET /api/schedules/[id]/seats` - Get seat states
- `POST /api/bookings` - Create booking
- `POST /api/payments/initiate` - Initiate M-Pesa payment
- `GET /api/payments/[id]/status` - Check payment status
- `POST /api/mpesa/callback/[token]` - M-Pesa callback
- `POST /api/bookings/[ref]/lookup` - Lookup booking
- `GET /api/receipt/[ref]` - Download receipt PDF
- `GET /api/ticket/[ref]` - Download ticket PDF
- `POST /api/contact` - Submit contact form

### Admin (Protected)
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/bookings` - List bookings
- `GET /api/admin/bookings/[ref]` - Get booking details
- `GET /api/admin/routes` - List routes
- `GET /api/admin/schedules` - List schedules
- `GET /api/admin/buses` - List buses

## Deployment to Vercel

1. **Set Environment Variables**
   Add all required environment variables in Vercel project settings.

2. **Connect Database**
   Set up a PostgreSQL database (Neon, Supabase, or any PostgreSQL provider) and add the `DATABASE_URL`.

3. **Deploy**
   Push to GitHub and connect to Vercel, or use Vercel CLI:

   ```bash
   vercel
   ```

4. **Run Seed Script**
   After deployment, you may need to run the seed script. You can do this via Vercel CLI or by creating a temporary API endpoint to run it.

## M-Pesa Integration Setup

1. **Get Daraja Credentials**
   - Register at https://developer.safaricom.co.ke/
   - Create an app to get Consumer Key and Secret
   - For sandbox, use test credentials provided by Safaricom

2. **Configure Environment Variables**
   Set all `MPESA_*` variables in your environment.

3. **Test Callback URL**
   Ensure your callback URL is publicly accessible. In development, use ngrok or similar for testing.

## Testing the Application

1. **Database Setup**
   Ensure PostgreSQL is running and seeded with towns, routes, and schedules.

2. **Search for Buses**
   Navigate to `/book` and search for available buses.

3. **Complete Booking Flow**
   - Select a bus
   - Choose seats
   - Enter passenger details
   - Confirm booking
   - Initiate M-Pesa payment (requires valid credentials)

4. **Admin Dashboard**
   - Sign in at `/sign-in` with an email in `ADMIN_EMAILS`
   - Access `/admin` to view bookings and statistics

## Troubleshooting

### Build Errors
- Ensure all dependencies are installed: `pnpm install`
- Check TypeScript errors: `npx tsc --noEmit`

### Database Connection
- Verify `DATABASE_URL` is correct
- Ensure PostgreSQL is accessible

### M-Pesa Callbacks
- Callback URL must be publicly accessible
- Use ngrok for local testing: `ngrok http 3000`
- Update `MPESA_CALLBACK_BASE_URL` with ngrok URL

### Email Not Sending
- Verify `RESEND_API_KEY` is valid
- Check email addresses are correct
- Check email delivery logs in Resend dashboard

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
