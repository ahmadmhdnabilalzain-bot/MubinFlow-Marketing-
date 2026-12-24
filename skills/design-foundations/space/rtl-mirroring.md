# Right-to-left mirroring

Use when building or reviewing any Arabic page, deck or app: what flips,
what does not, and how to build it once for both directions.

Map: the build rule from "Build"; flips from "Flip"; does not flip from
"Keep"; mixed text from "Mixed text"; checks from "Checks".

Verified: 2026-12-13

## Build

- Set direction in the HTML: `<html lang="ar" dir="rtl">` and `dir`
  on structural blocks that differ; never set base direction with CSS
  [S59].
- Write CSS with flow-relative properties: `margin-inline-start`,
  `padding-inline`, `inset-inline-end`, `border-inline-start`,
  `text-align: start`, `float: inline-start` [S21]. Then one stylesheet
  serves both directions.
- Built and run (390 and 1280 px, `dir=rtl`): `border-inline-start`
  rendered as the right border (4 px right, 0 left); `padding-inline-
  start` as right padding; the first grid item sat at the right edge.

```css
.callout { padding-inline-start: 24px; border-inline-start: 4px solid; }
.arrow { display: inline-block; }
[dir="rtl"] .arrow { transform: scaleX(-1); }
```

The arrow computed `matrix(-1, 0, 0, 1, 0, 0)` in RTL.

## Flip

- Layout order, columns, nav, side panels, back and next arrows,
  chevrons and "forward" icons, progress bars, sliders, carousels
  (first slide at the right), timelines, breadcrumb separators.
- Text alignment; list bullets and number position; form label side.
- Swipe: the next item is a swipe to the left in RTL.
- Tab and focus order follows the DOM, so keep the DOM in reading order.

## Keep

- Do not flip: logos, photos, product images, maps, charts' time axis
  where the data is by time (keep it left-to-right unless the client says
  otherwise), clocks, play and pause glyphs, media timeline controls,
  phone keypads, mathematical and Latin text, code.
- Icons tied to the real world (checkmark, magnifier, clock hands) do
  not flip. [judgment]
- Latin brand names stay left-to-right as a run inside Arabic.

## Mixed text

- Wrap runs in the other direction: `<span dir="ltr">`, or `<bdi>` when
  unknown at build time; `dir="auto"` on user-generated fields [S58].
- `unicode-bidi: isolate` isolates a run from its siblings; do not use
  `bidi-override` for ordinary text [S68].
- Phone numbers, prices with AED, emails, URLs: `dir="ltr"` spans.
- Punctuation: Arabic comma ، and question mark ؟ in Arabic runs; full
  stop and brackets follow the run's direction.
- Numbers: one digit set per number ([numerals](
  ../type/hierarchy-and-numerals.md)).

## Checks

1. Switch `dir` on the root with a script and screenshot both: nothing
   may overlap or clip, and no left or right values remain in CSS
   (grep for `left:`, `right:`, `margin-left`, `padding-right`).
2. Check the order of mixed runs with the automated Arabic gate (render,
   read back, run the gate); no human reader is engaged.
3. Tab through: focus order matches the visual order. [judgment]
4. Test a long Arabic string and a long Latin string in each cell.

## Read again (2026-12-14)

MDN on logical properties: they describe layout by block and inline
direction instead of top, bottom, left and right, so a stylesheet maps
to the writing mode and direction without a second copy [S16010]. For
Arabic the inline axis runs right to left, so `margin-inline-start` is
the right margin.

## Choosing

- Logical properties or a direction override sheet: logical for new
  work, always; an override sheet only for a legacy stylesheet that
  cannot be rewritten at once, with the aim of removing it.
- Flip or keep an icon: flip arrows, chevrons, back and forward,
  progress; keep logos, play glyphs, clocks, checkmarks, maps and charts
  with a time axis, unless the client says otherwise.
- Mirror a carousel or not: mirror it (first slide at the right);
  a non-mirrored one confuses swipe direction.
- Isolate a run: `bdi` for unknown user text, a `dir="ltr"` span for a
  known phone number or URL, `dir="auto"` on free-text fields.
- Test: switch `dir` with a script and screenshot both directions at
  390 and 1280 px; grep the CSS for physical properties.

Traps: `left` and `right` values left in the CSS; direction set by CSS
rather than the `dir` attribute; mirrored logo or phone keypad; a
bidi override used for ordinary text; Latin punctuation in an
Arabic run.
