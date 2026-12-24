# Kinetic type and page transitions

Verified: 2026-12-14

Read this when a site needs moving type or a page-to-page morph. The working
code is the starter `skills/web-developer/templates/kinetic-starter/` (its
README says how to adapt it). Work in a workspace made with `site_workspace`,
check with `site_check` at every width of the list (320, 390, 768, 1024, 1440,
1920 px and a phone held sideways), and make every image with `media_make`. No
GSAP: Motion and the browser do all of it.

## Technique

Type is the biggest object on a studio page, so it carries the motion.
Pick one big idea per page and build it at full scale (edge to edge,
a new ground per band, grain over every ground), then support it:

1. Type wall with a lens (in the starter): rows of solid and outlined
   caps that run as marquees, plus an inverted copy clipped to a circle
   that follows the pointer.
2. Line reveals (starter): words grouped into lines, each line in a
   mask that rises in turn.
3. Axis lens: variable-font weight and width set per letter by distance
   to the cursor, each row then scaled to span the screen.
4. Spiral text: type on a clockwise spiral scrubbed by scroll.
5. Cross-document view transition: a card morphs into the detail hero.
6. Arabic: the same moves, but the unit is the word, never the letter.

## Who uses it

DIKO fills the first screen with a 504px wordmark, runs a full-bleed
marquee strip under it, then a band of rows that alternate solid and
outlined caps with small icons between words [S39400]. Joyco sets a
156px wordmark beside a right-aligned statement and fills a thin band
with mono labels as page furniture [S39401]. Take the technique only:
own fonts, colours, words and shapes.

Honest gap: the references use licensed display faces and hand-drawn
icons between words. The starter's wall matches the mechanics (rows,
alternating outline, a new ground per band) and adds a lens, but has no
illustrated glyphs. Add real imagery or art-directed glyphs from
`media_make` to close it; never draw shapes as stand-ins.

## 1. Type wall with a lens (starter: `src/wall.js`)

Two identical stacks of rows. The top stack is inverted and clipped:

```css
.layer.inv { clip-path: circle(var(--r) at var(--cx) var(--cy)); }
```

- Write `--cx`, `--cy`, `--r` from the pointer each frame. `clip-path`
  changes paint only; no layout moves.
- Give both stacks the same marquee state (same speeds and direction)
  so the copies never drift apart.
- Idle path: when no pointer has moved (touch, or untouched), drift the
  lens on slow sines so the page is alive. Reduced motion: marquee
  stops, lens parked at 80 percent radius.
- Rows: filled on odd, `-webkit-text-stroke: 2px` outline on even.
- Phone: type 15vw; the same code, no hover needed.

## 2. Split text and masked lines (starter: `src/lib/split.js`)

`splitLines` wraps words, groups them by `offsetTop` (what the browser
really wrapped) and rebuilds each group as `.line > .in`. The mask
clips; the inner block animates:

```js
animate(lines, { transform: ['translateY(110%)', 'translateY(0%)'] },
  { duration: 1.0, ease: [0.2, 0.7, 0.1, 1],
    delay: stagger(0.09, { startDelay: 0.15 }) });
```

- Wait for `document.fonts.ready` before measuring.
- Re-split on width change only (`ResizeObserver`); never replay.
- Mask padding `0.08em` with equal negative margin so descenders live.
- Keep the whole sentence in `aria-label`; mark split spans
  `aria-hidden`.
- Reveal on view: `inView(node, run, { amount: 0.35 })`.

## 3. Velocity-reactive marquee (starter: `src/lib/marquee.js`)

Each row holds its content twice; the offset wraps by one copy width. Speed is
`base + |velocity| * 38` and skew `clamp(-0.35 * velocity, -14, 14)deg`, both
smoothed by `1 - exp(-dt * 6)`. The loop reads velocity from native scroll; one
`requestAnimationFrame` drives the marquee and the lens (`src/lib/loop.js`).
`data-dir` is the visual direction (1 moves left, -1 right); the offset logic
also handles right-to-left rows. Reduced motion: no transform at all.

## 4. Axis lens on variable fonts

Load the file with its ranges in `@font-face` (`font-weight: 100 1000;
font-stretch: 25% 151%`) and drive axes through CSS variables:

```css
.unit { font-variation-settings:
  "wght" var(--wght, 400), "wdth" var(--wdth, 100); }
```

```js
// per unit, per frame: read every rect first, then write every axis
const k = clamp(1 - dist / (0.34 * innerWidth)) ** 1.5;
setAxes(unit, { wght: Math.round(lerp(100, 1000, k)),
                wdth: Math.round(lerp(112, 151, k)) });
// then one read per row, one write per row
row.style.transform = `scale(${innerWidth / row.offsetWidth})`;
```

- Letters need `display: inline-block` spans; rows are `width:
  max-content` with `transform-origin: left center`.
- Keep `wdth` high (112 to 151) so rows are naturally wide and the scale
  stays near 1; a narrow range crops letters vertically.
- Phone: cut the word in two (`STRE` / `TCH`) over six rows so letters
  stay tall; idle sine for the lens.
- Cost: this restyles text every frame and forces one layout per frame.
  Use it on one hero word or a few rows, never body copy.
- Any grid holding such a row needs `minmax(0, 1fr)` columns, or phones
  report a wider layout viewport.

## 5. Spiral text

Not buildable today: the build refuses inline SVG that is not one of our
icons or the logo file (5ad). The notes below are the record of the lab.

Generate the path in JavaScript (a clockwise polyline, 3 degree steps,
radius 470 to 120 over 3.1 turns) and lay the text on it:

```html
<svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">
  <path id="curve" d="" fill="none"/>
  <text><textPath id="tp" href="#curve" startOffset="0">...</textPath></text>
</svg>
```

- Clockwise puts glyphs on the outer, fanning side of every bend, so
  they never crowd. An S-curve with concave bends does crowd; avoid it.
- Scroll writes `startOffset` in px (about `-p * 2400`); repeat the
  string until it outlasts the path.
- Add `word-spacing: 0.3em` and keep type near 118 units for a
  1000-unit box. Reduced motion: offset fixed.
- Outline to filled headline lines: split into lines, then
  `color: transparent; -webkit-text-stroke: 2px; background:
  linear-gradient(90deg, ink calc(var(--f) * 100%), transparent 0);
  background-clip: text; width: fit-content;` with `--f` from each
  line's position in the viewport.

## 6. View Transitions between two pages

Opt both pages in and tune the morph [S39402][S39403]:

```css
@view-transition { navigation: auto; }
::view-transition-group(art) { animation-duration: .75s;
  animation-timing-function: cubic-bezier(.2,.7,.1,1); }
::view-transition-old(art), ::view-transition-new(art) {
  height: 100%; width: 100%; object-fit: cover; }
```

Names must be unique per page, so name only the clicked card, in
`pageswap` on the leaving page and `pagereveal` on the arriving one, and
clear them after `viewTransition.finished`. Go back the same way using
`navigation.activation.from.url`.

- The detail page must hold its target in first paint: an inline
  `<head>` script sets `data-id` on `<html>` and CSS shows the right
  article. A module script would paint an empty page.
- The tile is a real `<img>` with `object-fit: cover`.
- Match title case and weight across pages or the cross-fade smears.
- Unsupported browsers just navigate; the pages must work without it.
- Reduced motion: `@view-transition { navigation: none; }` in the media
  query and `skipTransition()` in the events.

## 7. Arabic

Never split Arabic into letters. A letter in its own `inline-block` is
shaped alone: isolated forms, a broken word, lines that wrap between
letters. Split by word or line.

- `dir="rtl"` on `<html>`; reveals enter from the start side
  (`translateX(110%)`), the mirror of a Latin rise.
- Animate `wght` and `wdth` on whole words (Noto Sans Arabic: wght 100
  to 900, wdth 62.5 to 100); the lens treats each word as one unit.
- Marquee rows move the other way (`data-dir="-1"`).
- `letter-spacing: 0` on every Arabic element.
- Line masks need `padding-block: 0.3em` with an equal negative margin;
  line height 1.25 to 1.45.
- Latin labels inside: `direction: ltr; unicode-bidi: isolate`.
- A word wall: one word per band, scaled to full width; row height about
  `min(56svh, 52vw)` so no word is cropped badly.

## Images

Product and project images are never drawn. The starter's `jobs.json`
holds the job shape `{id, prompt, width, height, seed}`; rewrite the
prompts for the client (art-directed, no text or logos, one subject) and
run them through `media_make`. Files land in `public/assets/generated/`
(git-ignored); the pages read `/assets/generated/<id>.jpg` with `width`,
`height` and a real `alt`. A slot with no picture is removed, never
left as a box.

## Pitfalls

- A block heading's measured width is its container: use `width:
  max-content` before fitting.
- A sticky child of height 0 leaks its absolute child past the section:
  give the wrapper `height: 100svh; margin-top: -100svh`.
- A class selector beats `article { display: none }`; raise specificity.
- Fixed bars with `mix-blend-mode: difference` turn cyan on orange; use
  a solid bar.
- Flat colour grounds read as lifeless: keep the grain overlay.
- Do not animate width, height, top, left, margin or padding; the axis
  lens is the one accepted exception and is bounded as noted above.

## Sources

[S39400] DIKO. [S39401] Joyco. [S39402] MDN View Transition API.
[S39403] MDN pageswap. [S39404] Fontsource packages (fonts, licences).
