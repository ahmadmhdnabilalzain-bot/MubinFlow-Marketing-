# Direction B: Editorial gallery

Open `index.html` from the file system. No build step.
Add `?lang=ar` to any page for formal Arabic (RTL).

## The idea

1. The client's own work is the hero. Concepts and previews hang like a
   gallery show: big, framed, with space around them.
2. Light paper, huge display type, one blue signal colour used only for
   what is live. The white space is the luxury.
3. The agency is present but quiet: named senior roles with a live
   line ("Your creative director is reviewing concept 3").

## Screens

| File | Screen |
| --- | --- |
| `index.html` | sign-in by email code (`?step=code` shows step 2) |
| `home.html` | client home, live order progress, team at work |
| `concepts.html` | the pick: five full-page concepts, then confirm |
| `job.html` | website preview, stage, change rounds, approval |
| `messages.html` | messages with the team |

Journey screens: `chat.html`, `payment.html`, `progress.html`,
`approval.html`, `delivery.html`, `support.html`, `states.html`.
Add `?theme=dark` for the dark theme, and `?state=loading|empty|error|
offline` on chat, `?state=error|success` on payment.
See `CRITIQUE.md` for the self-critique against Linear, Stripe Dashboard
and the ChatGPT app.

Extra states for review: `concepts.html?c=3&pick=done`,
`job.html?demo=sent`.

## References and what was taken

- Pentagram: type as the main image; very large serif headlines.
- Instrument (the studio): work shown full width, near no chrome.
- Locomotive: motion only where it explains (the ticker, the pick).
- Active Theory: a single memorable moment; here the pick, where the
  chosen frame stays and the others recede.
- Linear: restrained UI chrome, hairline dividers, precise spacing.
- Arc: the pill navigation and soft confirmation sheet.
- Revolut: a clear live status with a pulse, no clutter.
- Apple: sticky bar under a product, with the one decision in it.
- Stripe: stage rail with a progress fill, tabular figures.

## Fonts (all free, bundled in `fonts/`)

| Face | Use | Licence |
| --- | --- | --- |
| Instrument Serif | Latin display | SIL OFL 1.1 |
| Amiri | Arabic display (bold) | SIL OFL 1.1 |
| Inter | Latin interface | SIL OFL 1.1 |
| IBM Plex Sans Arabic | Arabic interface | SIL OFL 1.1 |

Files come from the Fontsource packages of each family. Arabic display
uses no letter-spacing and a taller line, so letters keep their joins.

## Arabic and RTL

`<html dir="rtl">` is set from the language. Layout uses logical
properties (`margin-inline`, `inset-inline`). Arrows flip, the concept
track runs right to left, the art mirrors, and Arabic has its own type
scale. Copy is formal Modern Standard Arabic. Digits stay Western.

## Motion and reduced motion

State changes only: stage fill, live ticker, the pick, round counter,
sent and approved states, sign-in step change, a slow drift of the
sign-in preview. `prefers-reduced-motion` stops all of it, and the
ticker no longer rotates.

## How it maps to the Next.js app

- `tokens.json` maps to `tailwind.config` (`colors`, `fontFamily`,
  `borderRadius`, `transitionTimingFunction`).
- `css/base.css` variables become the `:root` block in `globals.css`.
- Fonts load with `next/font/local` from the same woff2 files.
- Language and direction come from the route (`/en`, `/ar`) and set
  `dir` on `<html>`; `js/i18n-*.js` becomes the message catalogue.
- Pages map to the existing client routes: sign-in, home, concepts
  (new), `job/[id]`, messages.
- `conceptPage(n)` is a stand-in: in the app each concept is a real
  preview of the built site in an iframe inside the same frame.
- The ticker reads the order's live events through the one API.
- Fictional demo content only. Nothing here is a claim about results,
  compliance or certification.

## Re-taking the shots

`node shots.mjs [screen ...]` writes `shots/<screen>-<device>-<lang>.png`
at 390x844 and 1440x900, device scale factor 2.
