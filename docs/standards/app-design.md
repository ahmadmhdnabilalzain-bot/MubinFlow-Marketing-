# App design language

This is the present look. New work follows `app-look.md` where they differ
(`LEDGER.md` 5cf, 5cg).

The look and feel of the MubinFlow - Marketing client app (LEDGER 4qu,
4qv). Evidence: `app-design-study.md`. Code: `apps/web/src/styles/
app-tokens.css` and `apps/web/src/components/app/`. Look at it:
`/gallery` on a development server.

## Principles

1. **Quiet and exact.** Ink on paper, one mark colour used rarely.
   Nothing decorative that does not help someone act.
2. **Hairlines, not shadows.** Surfaces are separated by a 1 px ring.
   Real shadows are for things that float: dialogs, menus, notices.
3. **Phone first, 360 px.** Every control is 44 px tall on a phone.
   Desktop adds room, not new ideas.
4. **Two languages, equal.** Arabic is designed (own face, larger,
   looser, no tracking), not the English layout flipped.
5. **Motion explains.** 120 to 280 ms, out-curved, never decorative,
   off when the person asks for less.
6. **Say the state in words.** Colour is never the only signal.
7. **Never "AI" in client copy.** Say what was made and by when.

## Colour (the MubinFlow palette, LEDGER 4if)

Canvas, surface, sunken; ink, text-2, text-3; mark (the yellow). State
colours (ok, warn, bad, info) are tints and shades on the brand hue,
each with a wash. Dark is the same tokens, set by the device or
`data-theme="dark"`. Every text pair is built to the WCAG 2.2 AA
contrast criterion, reported by criterion, and the token test fails if
one drops below (`tools/app-judge/tokens.mjs`).
Primary action is ink on canvas; the mark colour appears as the
current-step dot, selection and "New", never as text on paper.

## Type

Latin: Inter. Arabic: IBM Plex Sans Arabic (weights 400, 500, 600).
Both OFL, self-hosted with `next/font/local` (no request leaves the
site). Inter is first in the Arabic stack so Latin letters and digits
stay in Inter inside Arabic text. Scale (phone, then from 768 px):
display 32 / 44, h1 26 / 32, h2 20, h3 17, lead 17, body 15, small 13,
caption 12. Arabic is set 6 to 17 percent larger (more for small text),
with body leading near 1.8, tracking 0. Classes: `app-t-display`,
`-h1`, `-h2`, `-h3`, `-lead`, `-body`, `-small`, `-label`, `-caption`.

## Shape, depth, motion

Radii: 8 small, 10 controls, 16 cards, 20 sheets, pill for badges.
Rings: `shadow-app-ring` (surface), `-strong` (fields), `-focus`.
Easing `--app-ease-out` (0.16, 1, 0.3, 1); durations fast 120, base 180,
slow 280 ms, all 0 under reduced motion. Entrances `app-rise`,
`app-pop`; sheets slide on a phone and pop from 768 px.

## Components (`components/app`)

Button (primary, secondary, quiet, danger; loading), Input, Textarea,
Field (label, hint, error), Card, CardHeader, Badge, Status (dot and
word), Stepper (order progress), Timeline (history), EmptyState,
Skeleton, SkeletonCard, Toast (provider and `useToast`), Dialog (native
`<dialog>`: focus held, Esc closes), Tabs (arrow keys flip in Arabic),
Avatar, LanguageSwitch (both languages always visible).

## Rules for screens

- Use logical utilities (`ms-`, `ps-`, `start-`, `text-start`), never
  `left` and `right`. Directional icons carry `app-dir`.
- Numbers, codes and addresses inside Arabic go in `bdi` or
  `dir="ltr"`.
- A list or page that loads shows a skeleton of its own shape; one that
  is empty shows an EmptyState with one action; an error says what
  happened and what to do next, in plain words.
- Forms: label above, hint below, error replaces hint with a mark and
  words, validate on leaving the field, the button names the action.
- One primary action per screen. Touch targets 44 px with an 8 px gap
  (24 px is the WCAG 2.5.8 floor, never the design size).

## Checking a screen

`node tools/app-judge.mjs --base <url> --routes /a,/b --out <dir>`
captures phone (360) and desktop (1280), English and Arabic, and checks
contrast, tap size, overflow, labels and landmarks, font loading,
right-to-left, layout shift and LCP; `--lighthouse` adds Lighthouse
when `LIGHTHOUSE_DIR` holds it. `--packet --ours <dir> --leaders <dir>`
prepares (never runs) a blind comparison for the paid judge: neutral
file names, seeded A and B order, a rubric, a private key. Screens
that fail a check are not shown to the owner.
