# Responsive and adaptive layout

Verified: 2026-12-10

## When to use

Use when a design will live on a screen of unknown width: a landing
page section, an email, an in-app banner, a web hero, a template that a
developer or a no-code builder will run. A fixed social frame (1080 x
1350) is not responsive work; it follows `formats.md`. The site's
architecture, CMS and build belong to the web-developer pack; this file
is the layout system the designer hands over.

## Fluid or adaptive: decide first

- Fluid: columns, type and space scale with the width between two
  limits. Use for text-led pages and any block the client edits.
- Adaptive: a few fixed layouts, one per band, switched at breakpoints.
  Use for dense cards, price tables and ad frames where each band
  needs a separate composition.
- Most real pages are both: fluid inside a band, adaptive between
  bands [judgment]. State per component which one it is.

## Breakpoints: set by content, then checked on devices

1. Start at 360 px, the smallest design (`small-screen.md`). Done when
   it reads with no horizontal scroll.
2. Widen the frame until a line runs past about 75 characters in
   Latin or the layout looks stretched; that width is a breakpoint
   [judgment]. Arabic lines read at 40 to 70 characters,
   never above 75 (40 to 60 on a narrow phone) [judgment].
3. Default set when no content rule fires: 360, 768, 1024, 1440 px
   (`dev-handoff.md`). Say which are designed and which are derived.
4. Never design for a device model. Name the band, not the phone.
5. Reflow: content must work at 320 CSS px wide without two-way
   scrolling, except data tables, maps and similar [S1]. Test at 320.

## Fluid grid and type

- Columns: 4 at 360, 8 at 768, 12 at 1024 and above; gutters 16 px
  at 360, 24 px above [judgment]. Margins never under 16 px.
- Fluid type: set a minimum, a preferred value and a maximum, for
  example `clamp(1rem, 0.9rem + 0.5vw, 1.25rem)` [S102]. Body never
  under 16 px on the web; a fluid headline keeps its minimum
  readable at 360 [judgment].
- Fluid space: use the closed space scale (`hierarchy.md`) and let
  the step change by band; do not scale everything by one factor.
- Container queries: a card that sits in a wide column or a narrow
  sidebar should respond to its container, not the page. Ask for
  `container-type: inline-size` on the parent [S99].
- Images: ask for several widths and `srcset`, with the aspect ratio
  fixed in the markup so layout shift stays at or under 0.1 [S100].

## Touch targets

- WCAG 2.2 AA asks less than we do (2.5.8) [S95]; our line is its enhanced
  44 x 44 px (2.5.5, AAA) [S94], 48 for the main action.
- Design to 44 x 44 px for anything a thumb taps (judgment, matching
  the AAA text); Apple's guidance is 44 points and Material's is
  48 dp [unverified: pages need a script to read].
- Space between targets at least 8 px; a row of icons at 24 px with
  no gap fails [judgment].
- Put the primary action in the lower half of the phone screen when
  the page allows; sticky bars must not cover focus (2.4.11) [S1].

## Right-to-left layouts

- Build Arabic as its own layout from the same grid; mirror the order
  of columns, the direction of arrows, progress and sliders; do not
  mirror the logo, a clock, a phone-number pad or a play triangle
  (`bilingual.md`).
- Ask the developer for logical properties (`margin-inline-start`,
  `padding-inline`, `inset-inline-end`) so one stylesheet serves both
  directions [S98].
- Arabic text needs more line height (1.6 to 1.8) than Latin
  [judgment, `arabic-type.md`]; so a card that fits in English can clip
  in Arabic. Test with real copy in both.

## Method for one component

1. Draw it at 360 and at the widest band; name what changes.
2. Mark what is fixed (aspect ratio of the image), what flows (text),
   what hides (never information, only repeats), what stacks.
3. Write the behaviour in a table: band, columns, type step, image
   ratio, order of blocks, what the thumb can reach.
4. Test with the longest real Arabic and English strings.
5. Done when every band has a drawn frame or a stated rule, and the
   table is in the hand-off (`dev-handoff.md`).

## Tools

- Figma (the client's own; we hold no connection): auto layout, constraints,
  variables for breakpoints, and frames per band; variables work on all plans,
  publishing them to a team library needs Professional or above [S101].
  Component
  variants hold the band changes.
- Canva: no real breakpoints; make one template per ratio
  (`template-system.md`). Do not claim responsive behaviour in Canva.
- The agent: writes the table and the frames' specification; the site
  build follows it; `site_look` (view `mobile`) reads
  a live page at phone width and reports weight, load and layout facts.
- Not available: a real-device lab. Use `site_look` at phone, tablet
  and desktop widths and `packages/site-judge`; say the real-device
  gap in the report.

## Worked example (Sahaab Skin Clinic booking page)

The page is 2.6 MB on a phone with a 1.9 MB hero and a layout shift of
0.18. Design: hero image with a fixed 4:5 ratio at 360 and 16:9 from 768,
served in three widths; the booking button is 48 px tall, bottom-sticky
at 360 with the focus not hidden; Arabic version has a line height of
1.7. Layout shift is expected to fall under 0.1 because the ratio is in
the markup; confirm by measuring after the build.

## Failure modes

- Designing the desktop first and hiding content at 360: the phone
  reader gets less than the desktop reader.
- Breakpoints taken from device lists, not content.
- A viewport-only type scale: text grows too big at 1440 or too small at
  360; clamp both ends.
- Arabic layout derived by flipping the English grid.
- Images with no stated ratio: the page jumps as they load.

## If results are bad, check first

Open the build at 320 and at 360 in Arabic with the longest strings.
If anything clips, scrolls sideways or sits under a sticky bar, fix the
table before touching colour or type.

## Choosing

- Text-led page or client-edited block: fluid with clamp limits. Not
  fixed bands, which break when copy changes.
- Dense cards or price tables: adaptive, one composition per band. Near
  alternative: horizontal scroll inside the component, which WCAG
  reflow allows for data tables [S1]; it costs discoverability.
- Email: fixed width near 600 px with a stacked mobile layout (see
  email design). Not fluid CSS the clients do not support.
- Unknown devices: named bands, tested at 320 and 360. Not a phone
  model list.
- Arabic pages: test the longest Arabic line at each band, since its
  line length target differs.

## Traps

- A breakpoint set at a device width that breaks again with the next
  model; set it where the content breaks.
- Type that scales with viewport width only, ignoring user zoom;
  keep a rem base.
- Horizontal scroll at 320 from an unwrapped long Arabic or URL string.
