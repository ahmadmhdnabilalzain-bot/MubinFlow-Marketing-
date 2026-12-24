# The master guide (part 1: colour, spacing, type)

Verified: 2026-12-14

The owner's master web guide (LEDGER 4jg), as items you follow while
building and check on your own build before hand-off. Every item
binds, like the [never list](anti-patterns.md). Part 2 (
[layout, motion, 3D, cursor, audio, loading, performance](
master-guide-2.md)) is the same list. Ids (G1, G2 ...) are quoted in
reports.

How you check, with your own tools only:
- `site_workspace`: read your own CSS, markup and scene code (act
  `read` or `list`) and look in them for a value or a property. Most
  items are checked here.
- `site_check`: measured facts of the built page (overflow, timing,
  colours, names and roles). It does not measure contrast.
- `web_capture` and `site_look`: pictures at desktop and phone size,
  and a video; judge them by eye, naming the frame.
- Before hand-off write each G id as pass, fail (fixed, then pass) or
  not applicable with its reason, and the evidence. A fail left in is
  a page that does not ship. "Not applicable" is only for a feature
  the page does not have (no audio, no 3D scene).

## Colour

### G1. 60-30-10 balance
- Do: the ground (canvas) fills about 60 percent of every view; the
  secondary surface (containers, nav, borders, secondary type) about
  30; the accent about 10, and only on main actions, active states,
  links and one focal highlight.
- Check: pictures: name the three; accent seen elsewhere fails. CSS:
  the accent token is read only by action, link, active and focus rules.

### G2. No pure white
- Do: never an opaque `#fff`, `white` or lightness 1 in CSS, SVG, inline
  styles, canvas code or a WebGL clear or background colour. Pure black
  is allowed as ground, fill or text colour (LEDGER 5bb); no band of
  near-blacks is set. Light ground like `#F8F9FA` or `#F4F2ED` (L about
  0.95 to 0.98); text on dark L about 0.93 to 0.96 (colour tokens
  (`skills/web-developer/frameworks/colour-tokens-oklch.md`) failure modes).
- Only opaque fills are banned: a translucent highlight (white at 10 to
  15 percent alpha, better a tinted near-white token at that alpha) is
  allowed (G46).
- Check: `site_check` `pure black or white` reads shown CSS and WebGL
  clear colours (a black hit is no fault, 5bb); read the styles and scene
  code (`setClearColor`, `scene.background`) with `site_workspace`: zero
  pure white.

### G3. Tinted neutrals
- Do: every grey, border and shadow carries 2 to 5 percent of the brand
  hue (in OKLCH: the brand hue, chroma 0.01 to 0.02). No chroma-0 grey.
- Check: read the neutral tokens: each has the brand hue and chroma
  above 0; shadow colours are tinted, not `rgb(0 0 0 / x)`.

### G4. Contrast ratio
- Do: body text at least 4.5 to 1 against its ground; large text, UI
  icons and control edges at least 3 to 1; measured on the worst crop
  for text over a picture. Say "meets the WCAG contrast ratio".
- Check: no `site_check` id measures contrast; compute each pair used
  from the tokens; any pair under the ratio fails (3.8 to 1 body text
  fails). Check by eye on the stills as well. Pictures for text
  over images, glass (G47) and a difference-blend header (G48).

### G5. Three text tones
- Do: three text tokens, set as tone levels: primary (headings, body)
  90 to 100 percent; secondary (subtitles, labels) 75 to 85; muted
  (captions, placeholders, metadata) 65 to 75. Every tone reaches 4.5
  to 1 on every surface it sits on, or 3 to 1 when it counts as large
  text. When a tone falls below that ratio, the ratio wins: raise it.
- Check: three tokens exist, used by role; compute the ratio of each
  tone over each surface from the tokens; a placeholder at 3 to 1 fails.

### G6. Semantic colours only for feedback
- Do: success emerald or sage, warning amber or warm gold, error
  crimson or coral red, info cool blue or cyan, used only for
  confirmations, cautions, errors and system notes. Never as the brand
  accent or decoration. A brand that is itself green or red keeps its
  accent and a separate status token (colour modes
  (`skills/web-developer/frameworks/colour-modes-and-status.md`)). Never colour
  alone: add
  an icon or words.
- Check: CSS: each status token is read only by alerts, validation,
  toasts and status badges; the accent token is not a status hue.

### G7. Saturation and harmony
- Do: no two highly saturated colours touching; on dark grounds lower
  chroma 10 to 20 percent against the light twin of the same token.
- Check: pictures: no saturated fill beside another; CSS: each dark
  token's chroma is 0.8 to 0.9 of its light twin.

### G8. Palette size
- Do: one primary brand colour, at most one secondary accent, and 5 to
  7 neutral shades used on the pages (the ramp may hold more steps).
- Check: count the distinct colour tokens the page reads: 1 brand, at
  most 1 accent, 5 to 7 neutrals, plus status tokens.

### G9. OKLCH in the CSS
- Do: write every colour as `oklch()`; derive hover, pressed and tints
  with relative colour or `color-mix(in oklab ...)`. A hex or hsl value
  appears only as a labelled fallback (colour tokens
  (`skills/web-developer/frameworks/colour-tokens-oklch.md`)).
- Check: search styles for `#`, `hsl(`, `rgb(`: each hit is a labelled
  fallback or fails.

### G10. 3D light over flat fills
- Do: in a three scene the subject gets colour from metal or glass
  materials (`MeshPhysicalMaterial`: metalness, transmission,
  iridescence), an environment map and a directional rim light, not a
  flat fill.
- Check: scene code: no `MeshBasicMaterial` colour fill as the subject;
  a rim or key light and an environment exist; picture shows highlight
  and falloff on the object (see also I5).

## Spacing

### G11. The spacing scale, in rem
- Do: every margin, padding and gap is one of 4, 8, 12, 16, 24, 32, 48,
  64, 96, 128 px, written in rem (0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6,
  8). Fluid values (G13) and a commented optical nudge are the only
  exceptions.
- Check: search `margin`, `padding`, `gap` values: each is a scale
  token or a `clamp()` of scale values.

### G12. Proximity
- Do: inner padding is smaller than the outer margin or gap around it.
  Label to input 4 to 8 px; heading to paragraph 8 to 16; distinct
  groups 32 to 64; major sections 96 to 160 (desktop).
- Check: read each component's tokens and compare: a card padded 48
  inside a 16 gap fails; list the five distances once, in the notes.

### G13. Fluid spacing and gutters
- Do: section padding and gaps use `clamp()`, for example
  `padding-block: clamp(4rem, 8vw, 9rem)`. Gutters 16 to 24 px on a
  phone, 48 to 80 px on desktop.
- Check: CSS: section padding is a `clamp()`; gutter tokens at 320 and
  at 1440 read inside those ranges; pictures at both widths.

### G14. Buttons
- Do: horizontal padding about twice the vertical (16 by 32 px or 12 by
  24 px on the scale, every value on the 4 and 8 px scale);
  at least 44 px high (L6).
- Check: CSS: ratio 1.8 to 2.2; picture shows the action height.

### G15. Paragraph measure
- Do: running text 60 to 75 characters a line, set with
  `max-inline-size: 65ch` (never above 75ch), in both languages.
- Check: no `site_check` id measures it; read the CSS: every paragraph
  container is capped at 75ch or less; a 90ch line fails.

### G16. Negative space
- Do: at least 30 percent of the viewport stays empty (no text, image or
  control), aiming at 40, on every first screen and in each section.
- Check: pictures at desktop and phone: estimate the empty share per
  section; list any under 30 percent and fix it.

### G17. Gap over margins; optical alignment
- Do: space siblings with Flexbox or Grid `gap`, not margins on each
  child. Align asymmetric icons (a play triangle, an arrow) and large
  type optically, with a commented nudge.
- Check: search for sibling margins used for spacing; pictures: the
  icon and the type sit on the same visual line as their neighbours.

## Typography

### G18. Extreme scale contrast
- Do: display headlines edge to edge, `clamp(3.5rem, 9vw, 10rem)` (a
  range 3rem to 9rem to 10rem is fine); metadata 12 to 13 px, uppercase,
  `letter-spacing` 0.08 to 0.15em. The display clamp is the one
  exception to the 2.5 times rule of fluid type
  (`skills/web-developer/library/m13/fluid-type-and-fonts.md`). Arabic: no
  uppercase, no
  tracking, a larger size (C6).
- Roles: the scale names display, H1 to H4, body large, body, small,
  label, caption, quote, code and data as tokens, not loose sizes.
  [judgment]
- Figures: `font-variant-numeric: tabular-nums` in tables and prices
  [S45200]; leave Latin ligatures on; never set
  `font-variant-ligatures: none` on Arabic: it switches off
  contextual forms too [S45201]. Check the face has the feature.
- Check: CSS values in range; pictures show the contrast of scale.

### G19. Tight display tracking
- Do: `letter-spacing` -0.03em to -0.05em and `line-height` 0.9 to 1.05
  on large display headlines only. Arabic display: tracking 0, and a
  line height that clips no mark.
- Check: CSS on every display class; the Arabic picture shows no clip.

### G20. Kinetic split-text reveals
- Do: reveal line by line or character by character inside an
  `overflow: hidden` (or `clip-path`) mask, moving the child by
  `transform`; never fade a whole block. Real text stays in the HTML
  (the split spans are `aria-hidden`, full text readable); under
  reduced motion the text is simply shown. Arabic splits by line or
  word, never by letter (joined letters break).
- Text morphing (one word turning into another): the full string in
  `aria-label` or visible text, the finished text under reduced
  motion [S837], no layout shift; else cross-fade. [judgment]
- Check: code: each reveal has a mask parent; video shows the motion;
  reduced-motion picture shows the final text.

### G21. At most two typefaces
- Do: a high-character display or variable grotesque, with a clean
  neo-grotesque or a monospace for UI and data; two families in the whole
  product, the Arabic family counted (the Arabic pair is chosen once,
  fonts
  (`skills/web-developer/frameworks/media-and-fonts.md`)).
- Check: count families in `font-family` and `@font-face`: at most two
  in all, Arabic included.
