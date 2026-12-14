# Engineering note: Safina Dhow Cruises booking app

Client: Safina Dhow Cruises (invented, fictional; an evening dhow
cruise operator in Dubai Marina). Status: worked example, v1,
2026-12-13.

## Brief in one paragraph

Guests book a seat for a dinner cruise, pay a deposit, and later see
and change their booking. Staff on the boat check guests in on a phone
with weak signal in the marina. The site is bilingual (Arabic and
English). A small team (one marketer, no developer) will own it.

## Stack and why

- Chosen: Astro with two islands (the booking form and the guest
  area), Postgres for bookings, a managed auth provider with email
  code and passkey, a serverless function for the payment webhook,
  and a PWA for the check-in screen.
  ([Astro and Svelte](astro-and-svelte.md))
- Why: most pages are static (fast, cheap, easy to rank); only the
  booking flow and the guest area need script, so only two islands
  ship it.
- Not Next.js: no need for per-route server caching on a site this
  small, and the marketer cannot maintain a heavier toolchain.
- Not a booking plugin on WordPress: seat counts per departure and the offline
  check-in were not met by the plugins reviewed (method in
  [vet a plugin](../../playbooks/vet-app-or-plugin.md)).
- Not a spreadsheet: bookings carry deposits and personal data.

## Data ([databases](serverless-and-databases.md))

- Tables: `departures`, `bookings`, `guests`, `payments`,
  `webhook_events`. Each table has row-level security on.
- Policy: a guest reads only their own `bookings` rows; staff read the
  rows of today's departures; nobody but the function reads
  `payments`.
- Cross-user test: guest B reading guest A's booking returns zero rows;
  kept in CI.
- Seats: a transaction checks `seats_left` and inserts the booking, so
  two guests cannot take the last seat.
- Retention: delete guest phone numbers 90 days after the cruise.

## Sign-in ([auth](auth.md))

- Email one-time code, rate limited; passkey offered after the first
  booking; recovery by email. No password stored.
- Sessions in a `Secure`, `HttpOnly`, `SameSite=Lax` cookie; the id is
  renewed at sign-in.

## Payment edge ([API and webhooks](api-and-webhooks.md))

- The deposit is created with an idempotency key made when the form
  renders. The provider's webhook is verified against the raw body,
  stored by event id, and the booking is confirmed only after a stored
  "paid" event.
- Late or out-of-order events: the handler fetches the payment by id
  before confirming.

## Offline check-in ([PWA](pwa-and-offline.md))

- Manifest and service worker for `/staff/` only. Shell cached cache
  first; today's guest list cached stale-while-revalidate after sign-in
  on the staff device; check-ins queue offline and sync when the
  signal returns. Payments and the guest area are network only.
- Kill switch worker prepared and tested.

## AI assistant (decision: not in v1)

- Considered a chat assistant for questions about timings. Not built:
  the 12 stable questions are served by an FAQ page, the team cannot
  review chat logs weekly, and a wrong answer on boarding time costs
  more than the saving ([AI features](ai-features.md)).
  Revisit after three months of support emails.

## Tests and gate

- Unit: seat maths, deposit amount in AED, date and Gulf-time display.
- End-to-end: book, pay in the sandbox, see the booking; Arabic path
  with `dir="rtl"`; offline check-in toggles `setOffline`.
- Gate: strict types, the dependency audit at high, no secret in `dist/`, RLS
  test green, rollback to the previous deploy measured at 3 minutes.

## Decisions for the client

- Approve the managed auth and database prices (owner).
- Confirm the region for stored guest data.
- Name who answers the webhook-silence alert.

## Choosing

- **Astro islands, Next.js, or a booking plugin**: Astro islands when
  most pages are static and only booking and the guest area need
  script; Next.js when per-route server caching is needed and a team
  can maintain it; a plugin when seat counts and offline check-in are
  not needed.
- **Database, or a spreadsheet**: a database with row-level security;
  bookings carry deposits and personal data.
- **Passkey, or code only**: a code first, passkey offered after the
  first booking.
- **Does not fit**: a client with no one to patch the app; use a
  platform booking tool.
