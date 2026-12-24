# SVG for sites: coordinates, effects, motion, safety

Use when a page draws a logo, icon set, diagram, divider or animated
line in SVG, receives an SVG from someone else, or an SVG is slow,
blurry, unreadable to a screen reader or suspected of carrying script.
Open tools only; no GSAP plugin (LEDGER 4dx).

What the build takes (5ad, 5bd): an SVG file with a record (the
client's, or one ordered and imported) and our listed icons and the logo
file. SVG written into page code or a new file is refused, so the
drawing and morphing notes below apply to supplied files.

Decision rule: SVG for flat shapes and lines that must stay sharp at
every size; a photograph is never SVG (see
[media and fonts](../../frameworks/media-and-fonts.md)). Pick the
cheapest feature that gives the look: a path, then a gradient, then a
mask, last a filter. Treat every SVG you did not draw as untrusted.

Map: coordinates and paths; masks and gradients; filters and cost;
symbols and reuse; stroke-dash animation; path morphing; SVGO;
accessibility; untrusted SVG; failure modes.

Verified: 2026-12-16

## Coordinates and paths

- Set a `viewBox` on every inline SVG and size it from CSS. The four
  numbers are the origin, width and height of the drawing's own grid;
  everything inside is measured against it, so the drawing scales with
  its box. `preserveAspectRatio` changes how it fits. [S45500]
- Draw on a round grid (24 or 100 units) so numbers stay short and
  strokes land on whole units. [judgment]
- No `width` and `height` in pixels on the root when CSS sizes it; with
  both missing the SVG fills its container, so set one in CSS. [judgment]
- Prefer one `path` with absolute or relative commands over many
  primitives for icons; keep a path under a few KB or split the shape.
  [judgment]
- Use `currentColor` for fill or stroke so the icon follows the text
  colour, dark mode and forced colours. [judgment]
- Keep stroke width in the drawing's units and set
  `vector-effect: non-scaling-stroke` only when the line must stay one
  CSS width at every scale. [judgment]

## Masks, clipping and gradients

- `clipPath` cuts a hard edge; `mask` fades it. A mask reads
  luminance by default and `mask-type="alpha"` reads transparency.
  [S45506]
- Use a mask for a soft reveal or fade on a shape; use a clip for a
  window. Test both with the reveal at 0 and 100 per cent. [judgment]
- A gradient needs an `id` that is unique on the page; two inline SVGs
  with the same id borrow each other's gradient. Prefix ids by the
  asset name. [judgment]
- Use two or three stops; more stops add bytes and banding with no
  visible gain. Use a brand token, never pure white
  ([never list](../../checklists/anti-patterns.md)). [judgment]
- Gradient text (a headline filled by a gradient) is barred unless it
  is the brand's mark; see the never list.

## Filters and their paint cost

- A filter (`feGaussianBlur`, `feDropShadow`, a CSS `filter`) is
  repainted when the element changes. A blur or shadow on a small
  static shape is fine; the same on a large or moving shape drops
  frames on a mid phone. [S45510][S12310][judgment]
- Never animate a filter or its radius. Animate `transform` and
  `opacity` on the element instead. [S194]
- Bake a soft shadow or glow into a PNG, a gradient or a second
  shape when it never changes. [judgment]
- Cap the filtered area to about a card in size and one filter per
  section on a phone [judgment]; measure in the performance panel
  before widening either limit.
- A filter chain is not free in a list: one per row of a long list
  is a repaint per row. [judgment]

## Symbols and reuse

- Define each icon once as a `symbol` with its own `viewBox` and
  draw it with `use`; the page then carries one copy of the path.
  [S45508][S45507]
- Put the symbol sheet in the document (hidden with `aria-hidden` and
  no `display: none`, which breaks gradients inside it) or in an
  external file referenced by `use href`. Serve an external sprite from
  the same origin and test it in each target browser. [judgment]
- Style from outside with custom properties and `currentColor`; a
  fixed fill inside the symbol cannot be themed. [judgment]
- Inline icons that animate or change per state; use a sprite for the
  static set. A sprite of 40 icons is one request instead of 40.
  [judgment]

## Stroke-dash animation (draw-on lines)

- A dash pattern is alternating dash and gap lengths. Set one dash
  as long as the path and a gap as long, then move `stroke-dashoffset`
  from that length to 0 to draw the line. [S45504]
- Write the length with `pathLength="1"` on the path, so the dash and
  offset are `1` and the animation needs no measurement from script.
  [S45505]
- Animate `stroke-dashoffset` with a CSS transition or keyframe; it is
  a paint property, so keep it to a few short lines, not a full-page
  map. [S12310][judgment]
- Under reduced motion show the finished line. [S192]
- Round line caps show a dot at offset 0; hide the path until the
  animation starts, or use `butt` caps. [judgment]

## Path morphing

- Two shapes morph only when both paths have the same commands in the
  same order; the browser can interpolate the `d` property from CSS or
  a library. [S45509]
- Make both shapes in the same editor from one base, then export;
  never trace the second from scratch.
- An open path-interpolation library can match shapes with different
  point counts; check the in-between frames, they may fold.
  [judgment]
- Keep a morph to icons and small shapes. Reduced motion swaps the
  state with no morph. [S192]
- For text, see "Text morphing" in
  [type and Arabic](../w2/type-and-arabic.md): never morph Arabic.

## SVGO: shrink without breaking

- Run SVGO in the build, not by hand. The default preset removes
  metadata, comments and editor data; it is a list of plugins you
  can switch off one by one. [S45503]
- Keep the `viewBox`: read the preset's plugin list for the pinned
  version and switch off any plugin that removes it, or the SVG stops
  scaling. [S45500][S45503]
- Keep `id` values that a `use`, gradient, mask or CSS rule reads;
  turn `cleanupIds` off for a sprite or prefix ids instead.
  [S45503]
- Keep `title` and `desc` when the SVG is meaningful; keep
  `role` and `aria-*` attributes. [S45502]
- Done when the optimised file renders pixel-equal at 1x and 3x to
  the source in a screenshot compare, and the saving is recorded.
  [judgment]

## Accessibility

- Meaningful SVG (a logo, a diagram with facts): `role="img"` plus a
  `title` as the first child; point `aria-labelledby` at the title or
  at visible text that already says it. Add `desc` only for a diagram
  that needs more than a name; the facts also go in text on the page.
  [S45502]
- Decorative SVG: `aria-hidden="true"` and `focusable="false"`; no
  title. An icon beside a text label is decorative. [judgment]
- An icon-only button: the name goes on the button, not the SVG.
  [judgment]
- Text inside an SVG is not selected, searched or translated like page
  text; keep real headlines and prices in HTML. [S12320]
- Contrast and forced colours: strokes and fills that carry meaning
  meet 3:1 against the ground and follow `currentColor` or system
  colours in forced-colours mode ([accessible foundations](cap-a11y.md)).
  [S10]
- Animation over 5 s gets pause or stop. [S225]

## Untrusted SVG: scripts, handlers, external references

An SVG file is a document that can hold `script`, `on*` attributes,
`foreignObject`, links and external references.

- Loaded through `img` or CSS `background-image`, scripts do not run
  and external resources are not fetched. Embedded through `iframe`,
  `object`, `embed` or opened directly, they can. Default to `img`
  for any SVG you did not author. [S45501]
- Inline SVG from a client, a user or a tool output goes through a
  maintained sanitiser in the build step, with an allow-list; never a
  hand-written regex. Remove `script`, `foreignObject`, `use` with an
  external `href`, `on*` attributes, `javascript:` links and `style`
  with `url()`. [S45511]
- Never inject SVG text into the page with `innerHTML` from a request
  or a CMS field. [S45511]
- A user upload of an SVG is refused unless the site must have it; if
  it must, serve it as an image from a separate origin, sanitised, with
  `Content-Type: image/svg+xml` and `X-Content-Type-Options: nosniff`
  (see [security basics](../../frameworks/security-basics.md)).
  [judgment]
- Do not trust an icon pack's SVG more than a client's: open the file,
  read it, and run the sanitiser the same way. [judgment]

## Failure modes

- No `viewBox`: the SVG crops or never scales.
- SVGO removed `viewBox` or the ids a gradient needed.
- Two inline SVGs share a gradient id; one changes the other.
- A large blur animated on scroll: dropped frames on a phone.
- An inline SVG from a CMS carries a handler; found by the sanitiser
  test, not by looking.
- Decorative icon read aloud as "image, image, image".
- Draw-on line shows a dot before it starts.
- Morph between paths with different command counts folds in the
  middle.
