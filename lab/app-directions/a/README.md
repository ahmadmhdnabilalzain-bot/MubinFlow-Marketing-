# Direction A: Mission control

Prototype of the client app, dark and cinematic. Open `index.html` from
disk (no build step). Every screen takes `?lang=en` or `?lang=ar`.

## The idea in 3 lines

1. The client is not filling in forms. They are standing in the control
   room of a studio, watching senior specialists work on their order.
2. Gold is the only signal colour: where the work is, who is on it and
   what needs the client. Everything else is ink and light.
3. One luminous progress spine, a live studio floor, and one precise
   ceremony for the money moment (the concept pick).

## Screens

| File | Screen |
| --- | --- |
| `signin.html` (`?step=code`) | Sign in by email code |
| `home.html` | Client home, live progress, studio floor |
| `concepts.html` | Concept pick: five full pages, hold to choose |
| `job.html` | Website preview, stage, rounds, final approval |
| `messages.html` | One chat per service |

Try: pick a concept (hold the gold button, or press Enter on it), send a
change request, approve (`job.html?demo=approved` jumps to that state),
send a message. Shots: `shots/<screen>-<device>-<lang>.png`; regenerate
with `node shoot.mjs` (Playwright, deviceScaleFactor 2). `*-full.png` is a
full-page capture with the sticky bars un-stuck.

## References and what was taken

These are working references from known work. They were not re-captured
live for this prototype.

- Linear: the dark surface ladder, hairline borders, restraint with one
  accent, and the quiet status chips.
- Arc: the sense of a space that is yours; calm glass panes over a dark
  field; motion that confirms rather than decorates.
- Stripe: a single glowing gradient moment per page, and sober numerals.
- Apple: large type, generous space, one primary action per view; the
  hold-to-confirm pattern for costly actions.
- Revolut: the card as the unit of the app, status always visible, a
  live feed of what is happening to your money (here: your order).
- Pentagram and Instrument: a high-contrast serif for display type against
  a plain sans, so the product has an editorial voice.
- Active Theory and Locomotive: the orbit of seats on sign-in, the slow
  cinematic pacing, depth through light rather than shadow.

## Fonts (all SIL Open Font License 1.1, bundled in `fonts/`)

| Font | Use | Arabic |
| --- | --- | --- |
| Instrument Serif | English display type | no (falls to Plex) |
| Inter | English UI | no (falls to Plex) |
| IBM Plex Sans Arabic | All Arabic text, 400/500/600 | yes |
| JetBrains Mono | English labels and times | no (Plex in Arabic) |

Arabic never uses letter-spacing, uppercase or italics. Arabic display
type is Plex Arabic 500. Arabic text is formal Modern Standard Arabic
(LEDGER 4rh) and the numerals are Eastern Arabic (`MF.n()`).

## RTL

The page direction is set on `<html>` before first paint (`js/boot.js`).
CSS uses logical properties only (`inline-start`, `margin-inline`), so the
layout mirrors by direction, not by hand. Arrows use `.flip`. The spine
and the hold button fill from the reading start. The preview site has
its own `dir`, because a client can view the English site inside the
Arabic app.

## Motion (and what it means)

See `tokens.json` under `motion.meaning`. All of it stops under
`prefers-reduced-motion`; the live feed still updates, without sliding.

## How it maps to the Next.js app (`apps/web`, routes under `/client`)

- `tokens.json` goes into the Tailwind theme (`theme.extend`), and
  `css/tokens.css` becomes the `:root` block in `globals.css`.
- Fonts: `next/font/local` for the same files; set `lang` and `dir` on
  `<html>` from the locale segment.
- Shell (`MF.shell`) becomes `app/client/layout.tsx`: rail on desktop,
  tab bar on phone.
- `MF.spine` becomes `<ProgressSpine stages current fraction/>`;
  `MF.stream` becomes `<StudioFloor events/>`, fed by the one order API
  (LEDGER 4qu) so a mobile app can use the same data.
- Concept art (`js/art.js`) is placeholder only. Real concepts come from
  the website flow as images or live previews.
- Pick, rounds and approval call the existing order actions; the two
  included rounds are a number from the order, never hard-coded.
- Strings move to the existing EN and AR message files; the
  `strings-*.js` files are the first draft of both.

## Rules kept

No machine-intelligence wording, no figures or compliance claims, fictional content only,
no stock photos, no Arabic inside images, UAE only, no VAT line.
