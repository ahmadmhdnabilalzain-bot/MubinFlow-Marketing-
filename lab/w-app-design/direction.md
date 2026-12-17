# Art direction: the client app (w-app-design, v2)

Source: the signed client-zero documents for MubinFlow (lab/client-zero/
work/brand-guidelines/signed.json and creative-direction/signed.json,
job C-0001-J001, signed 16 Dec by the account manager) and the client's
fixed brand (docs/briefs/site-v3-client: palette.css, brand/*.svg;
LEDGER 4if, 4ej). Those are for the website job; they say the app's
face is "Inter", body 15 px Latin and 16.5 px Arabic, motion "ease
cubic-bezier(.2,.7,.2,1) (the app's value)", and leave one question
open for the owner (does the app's teal or the palette govern the app).
The lead has ruled: the palette governs. Nothing below is new brand.

## Idea (creative-direction: "the last word: the owner sees every piece
first and decides")
Show the real screen, lit and set in depth; light, depth and motion go
around the plain screen, never into it. Premium, "nothing invented"
(brand-guidelines, purpose). Traits: plain and level, capable and exact,
open about what exists. The home hero therefore carries the actual next
piece waiting for approval, in a frame.

## Logo
The client's wordmark files, ink on light grounds and paper on dark
(brand-guidelines, logo system): `app/brand/*.svg`, copies tested equal
to docs/briefs/site-v3-client/brand. Favicon and app icon are the
client's `favicon.svg` and `app-icon-180.png` (`app/icon.svg`,
`app/apple-icon.png`). No teal tile, no gradient, glow or recolour of
the mark (misuse list).

## Colour (brand-guidelines, colour; tokens in `app/globals.css`)
Only Ink 10151C, Ink 2 232B36, Paper F4F6F8, Text 2 434C59, Text 3
5B6471, On-ink 2 AEB7C4 and Mark F7C948. Every other tone is a
`color-mix` of two of these (a tint or shade), never a new colour; a
test reads every client stylesheet and component through the site
checker's palette lint. Never pure white. Light: Paper cards on a
shaded Paper ground, Ink actions. Dark: Ink ground, Ink 2 cards, Paper
text, Mark actions. Mark is "actions, links, focus on dark, progress,
one edge of light; never a large fill, never text on paper": here the
primary action on a dark panel, the progress ring, one 2 px edge along
a hero panel, the tier you hold. States (ahead, behind, waiting) are
Ink or a tint of Mark with its shade for text; the words carry them.
Muted text holds 4.5:1 on ground, card and wash (a test).

## Type
Latin: Bricolage Grotesque (display), Inter (text, the app's own face
per the guidelines). Arabic: Noto Kufi Arabic (display), Noto Sans
Arabic (text). All SIL OFL 1.1, self-hosted, licence texts beside the
files. Deviation, stated: the guidelines propose Montserrat and IBM Plex
Sans Arabic, but neither file is in the repo and Montserrat's licence
text is unread (their own open item), so the faces already licensed in
the repo are used; the lead allowed type to be chosen (4if). Arabic:
no tracking, no uppercase, larger and looser (16.5 px, 1.85), Kufi for
h1/h2. Digits: Western in both languages (guidelines, digits rule), a
test holds it for prices.

## Layout, imagery, motion
Layout: logical start/end, Arabic its own layout, wordmark and numbers
never mirrored, product screens not mirrored. Imagery (guidelines): the
real product screen first; generated pictures are illustration, made in
the palette (cool ink blacks, paper highlights, one warm Mark edge
light), no people, no invented content, via the metered route
(`tools/app-art.mjs --ui`: glass, tray, ribbon). Motion (guidelines):
enter 280 ms, ease (.2,.7,.2,1); rise with a short stagger, press scale,
lift on reach, progress that draws; CSS only, no GSAP; all of it off
under reduced motion.

## Density
Home: one dark hero with the real next piece, then four doors. Waiting:
one decision per card. Plan: a dark receipt panel and three tier cards,
prices as large dirhams with quiet fils, search explanation behind
"What this means". Figures: large readings over a chart. Chat: bubbles.
Set-up: a six-step rail. Help is in the header (a sheet under it on a
phone), never over the bar or content.

## Source lines and app extensions (as the lead asked)
Quoted from the signed documents (brand-guidelines unless noted):
- Palette: "Ink 10151C ... Paper F4F6F8 ... Never pure white."; Mark:
  "Actions, links, focus on dark, progress, one edge light ... Not text
  on paper."
- Logo: "Reversed: wordmark in Paper on dark grounds"; "No stretch,
  outline, shadow, glow or gradient on the wordmark or tile"; "No teal
  app tile".
- Type: "Inter or the system sans: the product app's own face";
  "App: body 15 px Latin, 16.5 px Arabic"; "Arabic: none, ever (0)
  tracking"; "Western digits (0 to 9) in both languages".
- Motion: "UI enter 280 ms, exit 200 ms, ease cubic-bezier(.2,.7,.2,1)
  (the app's value) ... stops when asked".
- Imagery: "If a picture shows content, that content is the real product
  screen"; "Cool ink blacks lifted slightly ... Mark as the one warm
  accent."
- Creative direction: "Light, depth and motion go around the plain real
  screen, never into it."

App extensions, not in the signed direction (so they can be reviewed):
- Bricolage Grotesque / Noto Kufi Arabic as display faces (the signed
  direction names Montserrat and IBM Plex Sans Arabic).
- Dark and light forms of every token; Paper cards on a shaded Paper
  ground; Ink 2 cards on an Ink ground.
- The frosted-glass header and floating phone tab island; the dark hero
  panel with the next piece tilted in a frame; the progress ring; the
  receipt-style price panel; the 2 px Mark edge on hero panels and the
  held tier.
- Three generated abstract pictures (glass, tray, ribbon) used as
  texture under panels (the signed direction asks for real screens; these
  are illustration only, carry no content).
- Price display (large dirhams, quiet fils); Help placed in the header.
