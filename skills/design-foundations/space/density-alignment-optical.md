# Density, alignment and optical adjustments

Use when a screen is too dense or too airy, when text and shapes look
off-centre though the numbers are equal, or when Arabic labels sit low
in buttons.

Map: density from "Density"; alignment from "Alignment"; centring from
"Optical centring"; shapes from "Shapes".

Verified: 2026-12-13

## Density

Three levels of row and control height, by use: [judgment]

- Comfortable (marketing, phone, first-time users): 48 to 56 px rows,
  16 to 24 px padding, body 16 to 18 px.
- Default (apps, forms): 40 to 48 px controls, 12 to 16 px padding.
- Compact (data tables, dashboards for staff): 32 to 36 px rows, 8 to 12
  px padding, body 14 px; only with a fine pointer. A coarse pointer
  always gets at least 44 px targets [S5][S78].

Decision rule: density follows the user's pointer and task length. A
page a customer scans on a phone is comfortable; a staff table with 200
rows is compact. Do not mix levels in one view.

## Alignment

- Align to the start edge (left in LTR, right in RTL). Centre only
  short, two-line blocks (a hero line, a heading with one sentence) and
  never body paragraphs.
- One alignment axis per section: headings, text, button on the same
  start edge.
- Numbers align to the end edge and on the decimal [S25].
- Icons align to the first line's centre, not the block's.
- Mixed type sizes on one line align on the baseline (`align-items:
  baseline`), not the box centre.
- Labels and values in a definition list: labels start-aligned in a
  fixed column of 8 to 12 rem; values start-aligned beside them.

## Optical centring

Equal box padding does not centre ink. Built and run: ink centre of the
string against the middle of the font's line box, at 16 px, measured with
canvas text metrics after the files loaded [S3]. Negative means the ink
sits low.

- Inter "Book now": -0.01 em (0.2 px at 16 px): level.
- Cairo "احجز الآن": -0.125 em, about 2 px low at 16 px.
- Noto Sans Arabic, same string: -0.063 em, about 1 px low.
- Tajawal: +0.085 em, about 1.4 px high. Amiri: +0.065 em, about 1 px
  high.

The values depend on the string (descenders pull the ink lower), so
measure the client's real labels. Fix with block padding: add the offset
to the side the ink leans away from. Or trim the box to the glyphs.
Chromium supports `text-box: trim-both cap alphabetic` (built and run:
a 16 px Inter span trimmed to 11.64 px tall, its cap height of 0.728
em) [S74]:

```css
.btn > span { text-box: trim-both cap alphabetic; }
.btn { display: inline-flex; align-items: center; padding-inline: 20px;
  min-block-size: 44px; }
```

Decision rule: use trim for single-line labels in buttons and chips in
Latin; for Arabic, test and add 1 to 2 px of padding to the leaning side
until the ink centres. Depart when the label can wrap.

## Shapes

- Circles and rounds overshoot flat edges by 2 to 3 per cent to look
  equal in height [judgment]; the same for the play triangle, shifted
  toward its point by about one-eighth of its width.
- Icon beside text: 1 to 2 px lower than the cap-centre for Latin.
- Screen icon strokes are 1 to 1.25 px (1.25 px at 16 px and below);
  where they look light beside 400 body, enlarge the icon, not the line.
  [judgment]
- A button's text colour on a saturated fill: test at 4.5:1 [S11].
- Round numbers are not always equal: a 16 px icon in a 44 px box is
  fine; a 14 px icon in a 40 px box needs 13 px each side, not 14.

## Choosing

- Density by pointer and task: comfortable for a customer on a phone;
  default for a form or a staff app on a desktop; compact only for a
  data table on a fine pointer. A coarse pointer never goes below
  44 px targets. WCAG sets 24 px as the floor [S16006].
- Trim or pad a label: `text-box` trimming for a single-line Latin label
  in a button or chip; measured padding for Arabic labels; neither for a
  label that may wrap.
- Centre or start-align: centre a hero line of two lines at most; start
  align all else; the Arabic start edge is the right.
- Optical shapes: apply the 2 to 3 per cent overshoot to circles and
  rounds beside flat shapes; skip it for a lone icon.
- Measure the client's real labels: the offset depends on the string,
  its descenders and the face.

Traps: mixing two density levels in one view; a trimmed label that
clips an Arabic mark; a play icon centred by its box rather than its
visual mass.
