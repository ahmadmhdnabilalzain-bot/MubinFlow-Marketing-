# Direction A: Mission control

Prototype of the client app. Open `index.html` from disk (no build step).
Every screen takes `?lang=en|ar`, `?theme=dark|light`, `?state=...` and
`?grid=1` (8 pt grid overlay).

## The idea in 3 lines

1. The client is not filling in forms. They stand in the control room of a
   studio and watch senior specialists work on their order.
2. One neutral base and one accent (gold). Gold marks where the work is,
   who is on it and what needs the client. Nothing else carries colour.
3. A strict system underneath: one type pair, six sizes, an 8 pt grid,
   three elevations, one icon set, and motion only where it explains.

## Journey (all in EN and AR, phone and desktop, dark and light)

- Sign in, `signin.html`: invalid email, code, wrong code, offline.
- Home, `home.html`: loading, empty, error, offline.
- Payment, `payment.html`: ready, processing, confirmed, bank check,
  declined, cancelled, offline.
- Concepts and pick, `concepts.html`: loading, error, offline, chosen.
- Live progress, `progress.html`: loading, empty, error, offline.
- Content approval, `approvals.html`: loading, empty, error, offline,
  queued, all approved.
- Website review, `job.html`: loading, error, offline, rounds used,
  approved.
- Delivery, `delivery.html`: preparing, downloading, done, error, offline,
  empty.
- Service chat, `messages.html`: loading, empty, error, offline, failed
  send.
- Support, `support.html`: invalid, sending, sent, send error, offline.

`states.html` lays out every state at 390 px. Payment shows no amounts: a
labelled skeleton stands where the price from the price list will go.

## Proof

- `shots/<screen>-<phone|desktop>-<en|ar>.png` (dark) and `shots/light/`,
  all at deviceScaleFactor 2. State shots are named after their state.
- `shots/states/` state sheets per screen, EN and AR.
- `shots/sheet-home-chat.png` a same-size sheet of our own home and chat.
- `audit.mjs` checks every screen, state, theme, language and device:
  sideways scroll, 44 px targets, the six type sizes, the 4 px grid,
  AA contrast, icon sizes and stroke. Result in `audit-report.txt`.
- `CRITIQUE.md` the written benchmark and what was fixed.

## Fonts (SIL Open Font License 1.1, bundled in `fonts/`)

IBM Plex Sans (Latin) and IBM Plex Sans Arabic, weights 400, 500, 600.
They were drawn as a family, so Latin digits, Arabic numerals and
punctuation sit on the same baseline and weight. No system fallback is
used for Arabic. Arabic has no letter-spacing, no uppercase, no italics.

## RTL is a mirror, not a right-align

- `dir` is set on `<html>` before first paint. CSS uses logical
  properties only.
- Arrows, back, send, chevrons flip (`.flip`). Progress fills, step bars,
  carousels and the step nav start at the right and scroll from the right.
- Numbers are Eastern Arabic (`MF.n`), counters read "step 3 of 7" in
  Arabic word order, bubbles tail to the inline start, sheets and toasts
  centre. The client's own website preview keeps its own `dir`.

## Motion

150 to 250 ms, ease-out `cubic-bezier(.22,1,.36,1)`. Meaning only:
content arriving, progress filling, a sheet rising, press feedback.
Skeleton shimmer, the busy bar and typing dots loop while waiting. Under
`prefers-reduced-motion` everything stops; the live feed still updates.

## How it maps to the Next.js app (`apps/web`, routes under `/client`)

- `tokens.json` becomes the Tailwind theme; `css/tokens.css` becomes the
  `:root` and `[data-theme=light]` blocks in `globals.css`.
- Fonts via `next/font/local` from the same files; `lang` and `dir` on
  `<html>` from the locale segment; theme in a cookie.
- `MF.shell` becomes `app/client/layout.tsx` (rail, top bar, tab bar,
  order step nav). `MF.spine`, `MF.stream`, `MF.sheet`, `MF.toast`,
  `MF.block` and `MF.sk` become components: `ProgressSpine`,
  `StudioFloor`, `ConfirmSheet`, `Toast`, `StateBlock`, `Skeleton`.
- Every screen reads the one order API (LEDGER 4qu). The `?state=` flags
  here become real query states: loading, empty, error, offline.
- Payment uses Stripe Checkout (LEDGER 4rj). The results map to Stripe
  statuses: `processing`, `succeeded`, `requires_action`, failed,
  `canceled`. The price comes from the price list at checkout; it is never
  typed into this app.
- Concept art (`js/art.js`) and the website preview (`js/preview.js`) are
  placeholders. Real ones come from the website flow.
- Strings move into the existing EN and AR message files.

## Rules kept

No machine-intelligence wording, no figures or compliance claims, fictional
demo content only, no stock photos, no Arabic inside images, UAE only, no
VAT line, no price amounts, formal Arabic (LEDGER 4rh).
