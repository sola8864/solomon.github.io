# Abel Barbershop

A full-stack website for a premium barbershop: a public site with real-time
online booking, and a password-protected admin panel where the shop owner can
run the whole thing without touching code.

Built with **Next.js 15 (App Router)**, **React 19**, **Tailwind CSS** and
**Supabase** (Postgres + Auth + Storage).

---

## Quick start

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. That is it — no database needed to look around.

**Demo mode.** With no Supabase credentials the app serves the seed content in
`src/lib/seed-data.ts` and keeps bookings in memory, so every page, the booking
flow and the entire admin panel work immediately. The admin panel is still
protected: sign in at [/admin](http://localhost:3000/admin) with the passphrase
`abel-demo` (override with `DEMO_ADMIN_PASSWORD`). Data resets when the server
restarts, so demo mode is for development and previews, not production.

---

## Connecting Supabase

### 1. Create the project and set the environment

```bash
cp .env.example .env.local
```

Fill in from **Supabase → Project Settings → API**:

| Variable | Where it is used |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser and server |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser and server, under row level security |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only.** Writes bookings and contact messages |
| `NEXT_PUBLIC_SITE_URL` | Absolute URLs in emails, sitemap and Open Graph tags |
| `RESEND_API_KEY` | Optional. Confirmation emails |
| `BOOKING_FROM_EMAIL` | Optional. Sender for confirmation emails |
| `BOOKING_NOTIFY_EMAIL` | Optional. Copy of each new booking, defaults to the shop email |
| `DEMO_ADMIN_PASSWORD` | Demo mode only |

The service role key bypasses row level security. It must never be prefixed
with `NEXT_PUBLIC_` and never reach the browser.

### 2. Create the tables

In the Supabase SQL editor, run in order:

1. `supabase/schema.sql` — tables, row level security, storage buckets
2. `supabase/seed.sql` — the starter menu, barbers, hours and reviews

Both are safe to re-run. `seed.sql` upserts by id, so re-running restores the
starter rows without touching anything else you have added.

`seed.sql` is generated from `src/lib/seed-data.ts` — edit that file and run
`npm run seed:sql` rather than editing the SQL by hand, so demo mode and the
database never drift apart.

### 3. Create the admin account

Admin access is an explicit allow-list, so signing up is not enough on its own.

1. **Authentication → Users → Add user**, with an email and password.
2. Copy the new user's UUID and run:

```sql
insert into public.admin_users (user_id, email, full_name)
values ('<user-uuid>', 'owner@abelbarbershop.com', 'Shop Owner');
```

Sign in at `/admin`. To revoke access later, delete the `admin_users` row —
the login itself keeps working, but the panel does not open.

### 4. Storage

`schema.sql` creates three public buckets: `gallery`, `barbers` and `services`.
Anyone can read them; only accounts in `admin_users` can write. Uploads happen
straight from the admin panel, and only the resulting public URL is stored in
the database.

---

## Deploying to Vercel

1. Push the repository to GitHub and import it at [vercel.com/new](https://vercel.com/new).
2. Add the same environment variables under **Settings → Environment Variables**
   (set `NEXT_PUBLIC_SITE_URL` to the production domain).
3. Deploy. No build configuration is needed.

Before going live, set a real `DEMO_ADMIN_PASSWORD` or — better — make sure
Supabase is configured, which disables the demo passphrase entirely.

---

## How the booking logic works

The engine lives in `src/lib/availability.ts`.

- **Duration is the sum of the chosen services.** A slot only appears if a
  barber is free for the *whole* appointment, not just its start.
- **Three layers of availability** are intersected: shop opening hours, each
  barber's own weekly schedule, and holidays or days off (`time_off`, which can
  apply to one barber or the whole shop).
- **"Any Barber"** shows the union of everyone's free slots; the actual barber
  is assigned at submit time from whoever is still free.
- **Minimum notice and booking horizon** come from Shop Settings, so the client
  can change them without a deploy.
- **Availability is re-checked when the form is submitted**, not just when the
  page loaded.
- **Double booking is impossible at the database level.** A Postgres exclusion
  constraint rejects any two live bookings that overlap for the same barber:

  ```sql
  exclude using gist (barber_id with =, tstzrange(starts_at, ends_at) with &&)
    where (status in ('pending', 'confirmed', 'completed'))
  ```

  Cancelled and no-show bookings release the slot automatically.
- **Timezones** are handled explicitly: opening hours are wall-clock times in
  the shop's timezone, bookings are stored as absolute instants, and
  `src/lib/time.ts` converts between the two across daylight-saving boundaries.

---

## The admin panel

| Page | What the client can do |
| --- | --- |
| **Dashboard** | Today's diary, bookings and expected takings this week, most popular service, load per barber |
| **Appointments** | List and week-calendar views, filter by date range, barber, status or search; change status; edit notes; add phone and walk-in bookings; delete |
| **Services** | Add, edit, delete services and categories — name, description, price, duration, image, featured and active flags |
| **Barbers** | Full profiles, photos, and an active toggle that removes a barber from booking without deleting their history |
| **Hours & Time Off** | Shop opening hours per day, per-barber weekly schedules, and holiday date ranges |
| **Gallery** | Upload, caption, reorder by drag and drop, publish or hide, delete |
| **Reviews** | Manage the testimonials shown on the home page |
| **Messages** | Everything submitted through the contact form, with read and unread state |
| **Shop Settings** | Name, tagline, hero copy and image, about text, address, phone, email, map embed, social links, booking rules, currency and timezone |

Every public page reads from these tables, so there is no content the client
cannot change.

### How `/admin` is protected

1. `src/middleware.ts` runs on every `/admin/*` request, refreshes the Supabase
   session and redirects anonymous visitors to the login page.
2. The dashboard layout calls `requireAdmin()`, which checks the signed-in user
   against the `admin_users` allow-list.
3. Every server action calls `requireAdmin()` again before touching data, so a
   direct request to an action cannot skip the check.
4. Row level security means the public anon key can only ever read published
   content — writes go through server-side code holding the service role key.

---

## Project structure

```
src/
├─ app/
│  ├─ (site)/              Public pages — home, services, booking, gallery,
│  │                       barbers, about, contact
│  ├─ admin/
│  │  ├─ login/            Sign in
│  │  ├─ (dashboard)/      The panel, behind the auth guard
│  │  └─ actions.ts        Every admin mutation, as server actions
│  ├─ api/                 Booking, availability, contact, demo session
│  ├─ layout.tsx           Fonts, metadata, Open Graph
│  ├─ sitemap.ts robots.ts
│  └─ globals.css          Design tokens and component classes
├─ components/
│  ├─ site/                Public components
│  ├─ admin/               Panel components
│  └─ ui/                  Icons, logo, scroll reveal, shared primitives
├─ lib/
│  ├─ data/                One module per table — the only place queries live
│  ├─ supabase/            Browser, server and service-role clients
│  ├─ availability.ts      The booking engine
│  ├─ time.ts              Timezone-safe date handling
│  ├─ validation.ts        Zod schemas shared by forms and API routes
│  ├─ email.ts             Confirmation emails
│  ├─ seed-data.ts         Canonical starter content
│  └─ demo-store.ts        In-memory database for demo mode
├─ middleware.ts           The /admin gate
supabase/
├─ schema.sql              Tables, RLS policies, storage buckets
└─ seed.sql                Generated starter content
scripts/
└─ generate-seed-sql.ts    seed-data.ts → seed.sql
```

Every function in `src/lib/data/` follows the same shape: use Supabase when it
is configured, fall back to the in-memory store when it is not. Nothing else in
the app needs to know which mode it is running in.

---

## Design

- **Palette** — `#0A0A0A` / `#121212` black, `#C9A227` / `#D4AF37` gold,
  `#F5F1E8` cream. Defined once as Tailwind tokens in `tailwind.config.ts`.
- **Type** — Playfair Display for headings, Inter for body copy, both self-hosted
  through `next/font`.
- **Motion** — content fades up on scroll via `IntersectionObserver`, and the
  whole effect is disabled under `prefers-reduced-motion`.
- **Icons** — a hand-drawn line-art set in `src/components/ui/Icons.tsx`. No
  clip art, no icon-font dependency.
- **Accessibility** — body and heading colours clear AA on the dark background,
  a skip link, visible focus rings, labelled form fields with inline errors,
  keyboard-navigable carousel and lightbox, and alt text on every image.
- **Images** — the gallery ships with generated SVG placeholders so the site
  looks composed before a single photo is uploaded. Real images go through
  `next/image` with lazy loading and responsive sizes.

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |
| `npm run seed:sql` | Regenerate `supabase/seed.sql` from `src/lib/seed-data.ts` |
