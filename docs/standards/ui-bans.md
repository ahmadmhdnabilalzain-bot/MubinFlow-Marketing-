# Banned UI, UX and visual patterns (owner, LEDGER 4sd)

Strict. Every agent that designs, builds, reviews or judges any screen,
site, app, deck or visual follows this, for clients and for us.
The owner's words, kept as given; only wrapped to 80 characters.

## 1. Layout and container anti-patterns

- NO "Card Soup" (Box-in-Box): never nest bordered cards inside other
  bordered cards (e.g. a white/gray card containing three smaller
  bordered metric cards). Use Swiss-grid alignment and negative space
  instead.
- NO Default SaaS Admin Boilerplate: never generate light-gray
  (`#F8FAFC` / `#F3F4F6`) backgrounds with crisp white (`#FFFFFF`)
  boxes and `border-gray-200` outlines.
- NO Uniform Padding Grids: avoid making every section look like an
  identical Bootstrap/Tailwind 3-column grid of equal-height boxes. Vary
  visual rhythm using asymmetric editorial layouts and open canvas
  space.
- NO Heavy Dividers: never use `1px` or `2px` solid opaque lines
  (`border-zinc-700`, `border-gray-300`) to separate rows. Only use
  ultra-faint `0.5px` hairline dividers (`rgba(255,255,255,0.06)`).
- NO Default Scrollbars: never leave raw browser scrollbars visible
  inside custom containers or modals.

## 2. Colour, lighting and shader anti-patterns

- NO "AI Cyberpunk" Neon: never use saturated electric
  purple/pink/cyan gradients (`from-purple-600 to-cyan-500`), glowing
  neon outer borders (`shadow-[0_0_15px_cyan]`), or laser-grid
  backgrounds.
- NO Muddy Drop Shadows: never use standard Tailwind `shadow-md`,
  `shadow-lg`, or `shadow-xl` black drop shadows. Depth must come from
  background luminance contrast, subtle ambient occlusion, and top-edge
  specular light catches.
- NO Flat Linear Gradients: never use basic two-stop CSS gradients
  (`linear-gradient(to right, #111, #333)`). Use multi-layered radial
  light horizons or subtle noise-dithered shaders to prevent colour
  banding.
- NO Over-Saturated Status Badges: never use bright green/red/yellow
  pill backgrounds (`bg-green-100 text-green-800` or
  `bg-red-500/20 text-red-400`). Use a subtle `4px` glowing status dot
  paired with crisp, neutral text.

## 3. Typography and bilingual (EN / AR) anti-patterns

- NO Generic System/Default Fonts: never fall back to `Arial`,
  `Roboto`, or unstyled `sans-serif`. Always enforce `Inter` (its
  display optical size for headings) for English and `IBM Plex Sans
  Arabic` for Arabic, both self-hosted as WOFF2. `SF Pro` and `SF
  Arabic` are reached only through the system stack (`-apple-system`,
  `system-ui`), never shipped as files. A client brand's own font is
  kept (4lu).
  REPLACED IN PART by 5cu (24 December 2026): "Always enforce Inter ...
  and IBM Plex Sans Arabic" no longer holds for a client's work. The
  agent picks the faces that suit the client, English and Arabic, and
  files the reason; a client's own font is kept; two families at most;
  Inter and IBM Plex Sans Arabic are a choice, never the default. Arial,
  Roboto and bare system type stay out.
- NO Equal-Weight Text Walls: never render titles, labels, and values
  in the same font weight or opacity. Enforce strict contrast: `95%`
  white for primary display, `70%` for labels, and at least `55%` for
  metadata on dark (`60%` of ink on light). All body text is at least
  4.5:1.
- NO Broken RTL Mirroring: never use directional Tailwind classes
  (`ml-4`, `pr-6`, `text-left`, `rounded-l-lg`) that break Arabic
  layouts. Strictly use logical properties (`ms-4`, `pe-6`,
  `text-start`, `rounded-s-lg`) and flip directional progress
  bars/chevrons in `dir="rtl"`.
- NO Jumping Numbers: never render live metrics, timers, or dates
  without `font-variant-numeric: tabular-nums`.

## 4. Iconography and graphic anti-patterns

- NO Cheesy 3D Clip-Art: never use stock glossy 3D icons (floating
  rockets, cartoonish megaphones, generic 3D pie charts, or plastic
  checkmarks).
- NO Colourful Icon Containers: never put icons inside rounded pastel
  or neon squares (`bg-blue-500/10 p-3 rounded-xl text-blue-400`).
- NO Thick Cartoonish Strokes: never use `2px` or `2.5px` heavy-stroke
  icons. All icons must be ultra-refined `1px` to `1.25px` hairline
  strokes in monochrome white (`opacity-70`).
- NO Generic Stock Avatars/Illustrations: never use corporate
  Memphis-style flat vector illustrations or generic AI-generated human
  portraits.

## 5. Motion and interaction anti-patterns

- NO Linear or Robotic Easing: never use
  `transition-all duration-300 ease-in-out` for major layout shifts,
  modals, or tabs. Always use physical spring curves
  (`stiffness: 300, damping: 28, mass: 0.8`).
- NO Abrupt Page Jumps: never unmount and remount shared elements (like
  active tab pills, language toggles, or expanding progress bars)
  without `layoutId` continuity.
- NO Gratuitous Bouncing/Spinning: never add idle bouncing arrows,
  pulsing CTA buttons, or continuously spinning decorative elements that
  distract from the content.
- NO Dead Clicks: every interactive element must provide immediate
  tactile feedback within `<50ms` (subtle optical brightness lift +
  `scale(0.985)` press response).

## How the lead reads it with the other rules

- "95% white" is the brand's paper (#F4F6F8) at 95%; pure white is
  never used (4sb).
- The hairline and white-opacity values are written for dark surfaces,
  as the app is (4sa). On a light client site the same rule holds with
  the site's text colour: hairlines at about 6%, and the 95/70/60
  opacity steps of section 3.
- Slowly rotating state rings (4sa) show live state and change with it;
  they are not "continuously spinning decorative elements".
