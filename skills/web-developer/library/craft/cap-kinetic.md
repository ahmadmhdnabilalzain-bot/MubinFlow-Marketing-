# Kinetic type and page transitions

Verified: 2026-12-14

When you need moving type or a page-to-page morph, read the demo that
matches: axes (1), split reveal and marquee (2), path and outline fill
(3), view transitions (4), Arabic (5). Code is in `lab/cap-kinetic/`;
stills and filmstrips are in its `shots/` folder. No GSAP: Motion,
Lenis and the browser do all of it.

## Technique

Type is the biggest object on a studio page, so it carries the motion.
Five moves, all built and shot at 1440x900 and 375x812:

1. Variable-font axes (weight, width, optical size) driven by scroll
   and pointer. One CSS custom property per axis, one style write.
2. Words split into lines, each line in a mask that slides up; a
   marquee whose speed and skew follow scroll velocity.
3. Text laid on an SVG path and moved by scroll; headline lines that go
   from outline to filled as they cross the screen.
4. A cross-document View Transition: the clicked card becomes the
   detail hero, its title and price morph with it.
5. Arabic: the same moves, but the unit is the word, never the letter.

## Who uses it

DIKO fills the first screen with a 504px wordmark, runs a full-bleed
marquee strip under it, then a band of rows that alternate solid and
outlined caps with small icons between words [S39400]. Joyco sets a
156px wordmark beside a right-aligned statement and fills a thin band
with mono labels (phone, bracketed line, coordinates, year) as page
furniture [S39401]. The lab pages borrow the technique only: our own
fonts, colours, words and shapes.

## Reference against build

| Move | Reference evidence | Lab result |
| --- | --- | --- |
| Scale | 504px wordmark, edge to edge | fit-to-width word, any axis |
| Rows | solid and outline rows, new colour per band | same, own faces |
| Furniture | mono bracket labels | `.mono` labels, readout |

Honest gap: the references use licensed display faces (wide and
condensed grotesques) and hand-drawn icons. The lab uses Roboto Flex
and Fraunces (OFL), so the voice is tidier; the mechanics match.
The captures did not show a type-on-path or view-transition move on the
pages captured; those two demos come from the platform docs [S39402].

## Round 2: one screenshot idea per demo

Each demo now opens on one full-viewport set piece (stills in
`shots/`, live pointer frames `shots/live-*`):

- 01 lens wall: three rows of STRETCH, each letter's wght (100 to 1000)
  and wdth (112 to 151) set by distance to the cursor, each row then
  scaled (`transform: scale(innerWidth / offsetWidth)`) to span the
  screen. Rows in cream, ink and lime grounds. `lib/wall.js`.
- 02 inverting wall: six marquee rows, filled and outlined, twice; the
  top copy is inverted and clipped by `clip-path: circle(r at x y)`
  that follows the pointer. Both copies get identical marquee state so
  they never drift apart. No layout is animated.
- 03 spiral: text on a clockwise spiral (3.1 turns, 470 to 120). The
  glyphs sit on the outer, fanning side of every bend, so nothing
  crowds; scroll moves `startOffset` in px (about -2400 over the
  section). Fixes the round-1 S-curve.
- 05 Arabic wall: three bands, one whole word each, scaled to the full
  width; the same lens drives wght 250 to 900 and wdth 62 to 100 per
  word. Idle drift on touch and when the pointer has not moved.

Phone: 01 cuts the word in two (STRE / TCH) over six rows so letters
stay tall; 02 uses a larger type size; touch plays the idle drift.
Reduced motion: lens parked at mid values, no marquee, spiral static.
Pitfall: a grid item with an `auto` column grows the layout viewport on
phones; use `minmax(0, 1fr)` or `isMobile` reports a wider screen.

## Side by side, honestly

Against my DIKO and Joyco captures (the other atlas entries were not
re-opened). 02 comes closest: same wall of solid and outline rows, plus
a lens, but no illustrated icons between words. 01 and 05 are bold
full-bleed set pieces with a real interaction, yet type only, with no
character or imagery. 03 is striking and unique, with nothing to match.
I judge 02 close enough to sit beside DIKO's rows, not above them; this
is my own judgement from stills and a few live frames, not a review.

## 1. Variable axes: `01-axes`

Load the file with the axis ranges in `@font-face`
(`font-weight: 100 1000; font-stretch: 25% 151%`), then drive axes
from CSS variables:

```css
.flex { font-variation-settings:
  "wght" var(--wght, 400), "wdth" var(--wdth, 100), "opsz" var(--opsz, 144);
  font-optical-sizing: none; }
```

```js
setAxes(word, { wght: Math.round(lerp(100, 1000, ease(p))),
                wdth: Math.round(lerp(25, 151, ease(pointerX))) });
fitWidth(word, container);   // font-size from a measured width
```

- Scroll progress `p` comes from a 340svh section with a sticky pin.
- `fitWidth` measures the word once per frame after the axes are
  written and scales `font-size`, so the word spans the line at every
  weight and width. It is one layout read per frame.
- Proximity: split Latin text into letter spans, read every rect first,
  then write every axis (one layout). `k = (1 - dist/R) ** 1.4`,
  `wght = lerp(120, 1000, k)`, `wdth = lerp(70, 130, k)`, R about 20vw.
- Optical size: turn `font-optical-sizing` off and set `opsz` yourself
  so it can follow scroll (8 at small sizes, 144 at display size).
- Cost: `fitWidth` is one forced layout per frame and axis writes
  restyle text every frame. Accepted for this technique; keep it to one
  hero word and one short line, never body copy.
- Round axis values to integers: sub-integer writes only cost style
  recalculation.

Phone: no hover, so a slow sine (`0.5 + 0.5 * sin(t * 0.8)`) plays the
width axis; scroll still drives weight. Reduced motion: weight 800,
width 100, proximity frozen at 0.3, no loop writes.

## 2. Split text, masks, marquee: `02-reveal`

`splitLines` wraps words in spans, groups them by `offsetTop` (that is
what the browser really wrapped), and rebuilds each group as
`.line > .in`. The mask clips; the inner block animates:

```js
animate(lines, { transform: ['translateY(110%)', 'translateY(0%)'] },
  { duration: 1.0, ease: [0.2, 0.7, 0.1, 1],
    delay: stagger(0.09, { startDelay: 0.15 }) });
```

- Wait for `document.fonts.ready` before measuring or lines are wrong.
- Re-split on width change only (`ResizeObserver`, compare widths).
  Never replay the reveal after a resize.
- Give the mask a little padding and an equal negative margin
  (`0.08em`) or descenders are clipped.
- Reveal on view: `inView(node, run, { amount: 0.35 })`.
- Screen-reader text: keep the full sentence in `aria-label`, mark the
  split spans `aria-hidden`.
- Marquee: each row holds its content twice; the offset wraps by one
  copy width. Speed is `base + |velocity| * 38`, skew is
  `clamp(-0.35 * velocity, -14, 14)deg`, both smoothed with
  `1 - exp(-dt * 6)`. Rows alternate direction. Lenis supplies
  `velocity`; one rAF drives Lenis, marquee and everything else.

Tuned: line stagger 0.09s, duration 1.0s, ease `[.2,.7,.1,1]`, marquee
base 55 to 70 px/s, filled row plus outline row (`-webkit-text-stroke:
2px`), type 11vw.

Phone: same code; Lenis does not smooth touch, so velocity stays near
zero and the marquee runs at base speed. Reduced motion: lines are
final at once, the marquee does not move (transform stays unset).

## 3. Path text and outline to fill: `03-path`

```html
<svg viewBox="0 0 1440 800"><path id="curve" d="M-120 560 C ..."/>
  <text><textPath id="tp" href="#curve" startOffset="0%">
    SLOW ROADS FAST SITES * ...</textPath></text></svg>
```

- Move the text by writing `startOffset` (a percentage). Repeat the
  string until it is longer than the path or a gap appears.
- Keep the curve gentle: glyphs fan out on a convex bend and collide on
  a concave one. Add `word-spacing: 0.35em`; plain letter-spacing does
  not fix it.
- A ring badge is a closed circle path with `textLength` equal to its
  circumference (615 for r=100) and `lengthAdjust="spacing"`; without
  it the text overprints itself. Rotate the whole SVG with a CSS
  variable from scroll.
- Outline to fill: split into lines (so each wrapped line has its own
  progress), then
  `color: transparent; -webkit-text-stroke: 2px; background:
  linear-gradient(90deg, ink calc(var(--f) * 100%), transparent 0);
  background-clip: text`. `--f` is
  `clamp((vh * 0.9 - top) / (vh * 0.42))` per line.
- The fill line must be `width: fit-content`, or the sweep runs across
  the whole container instead of the word.

Phone: a different `viewBox` and curve (560x1212, one gentle S) at the
phone's aspect, smaller type, ring moved to the lower right. Reduced
motion: offset and rotation fixed, every line `--f: 1`.

## 4. View Transitions: `04-shop` to `04-detail`

Two real pages, no framework. Opt both in and tune the morph:

```css
@view-transition { navigation: auto; }
::view-transition-group(art) { animation-duration: .75s;
  animation-timing-function: cubic-bezier(.2,.7,.1,1); }
::view-transition-old(art), ::view-transition-new(art) {
  height: 100%; width: 100%; object-fit: cover; }
```

Names must be unique per page, so name only what is clicked, at the
moment it matters [S39402][S39403]:

```js
addEventListener('pageswap', (e) => {            // leaving page
  if (!e.viewTransition) return;
  const id = new URL(e.activation.entry.url).searchParams.get('id');
  name(find(id));                                // art, title, price
});
addEventListener('pagereveal', async (e) => {    // arriving page
  if (!e.viewTransition) return;
  name(find(idFromUrl));
  await e.viewTransition.finished; clear(find(idFromUrl));
});
```

- The back link works the same way: the shop page names the card the
  visitor came from (`navigation.activation.from.url`).
- The detail page must contain its target in the first paint. A tiny
  inline script in `<head>` sets `data-id` on `<html>` and CSS shows the
  right article; a module script would paint an empty page and the
  card would morph into nothing.
- The tile is a real photograph (`<img>`, `object-fit: cover`, set
  `width` and `height`), so the same file serves two aspect ratios.
  Images are read from `/assets/generated/<id>.jpg`, never drawn.
- Make the title match across pages (same case and weight): the browser
  cross-fades two snapshots, and mixed case against caps looks like a
  smear.
- Firefox and old browsers ignore the rule: the navigation just
  happens, so the pages must work without it.

Phone: identical. The card is smaller so the morph travels less; frames
are in `shots/film-04-transition-phone.jpg`. Reduced motion: the CSS
sets `navigation: none` and the script calls `skipTransition()`.
To film it: slow the document with CDP
`Animation.setPlaybackRate` (0.08) and screenshot in steps
(`tools/vt-film.mjs`).

## 5. Arabic: `05-arabic`

Never split Arabic into letters. Each letter in its own `inline-block`
(needed for transforms) is shaped alone, so every letter takes its
isolated form, the word breaks apart, and a line can wrap between
letters. The page shows the wrong way and the right way side by side.

Right way:

- The unit is the word or the line: `splitLines` works unchanged
  because it groups words by their real wrap position.
- `dir="rtl"` on `<html>`. The reveal enters from the start side:
  `translateX(110%)` (the right edge), the mirror of a Latin rise.
- Animate axes on the whole word or element (`wght` 200 to 900, `wdth`
  62 to 100 on Noto Sans Arabic), never per letter.
- The Arabic marquee mirrors the Latin one: `data-dir="-1"` moves the
  content to the right. In an RTL box the track grows to the left, so
  the loop offset is `x` in `[0, copy)` rather than `-x`
  (`makeMarquee` handles both).
- `letter-spacing: 0` on every Arabic element; tracking breaks joins.
- Line masks need more room than Latin: `padding-block: 0.3em` with an
  equal negative margin, or the dots and tails are cut.
- `line-height` 1.25 to 1.45; Latin line heights crush Arabic.
- Mono labels stay `direction: ltr; unicode-bidi: isolate`.

Phone: the two panels stack, headline 15vw, marquee 20vw. Reduced
motion: split spans stay in place (the wrong demo shows its broken
joins statically), the right panel is final, axes rest at weight 800.

## Images: jobs the agent runs itself

No render ships in the lab. `lab/cap-kinetic/jobs.json` lists four jobs
`{id, prompt, width, height, seed}` (lantern, cup, tote, rug; 1024x1280;
seeds 4101 to 4104; Z-Image-Turbo). Run them with `tools/gpu.mjs`
(arriving on `claude/agent-toolbox`; its exact flags are not confirmed
here) so each result lands as
`lab/cap-kinetic/public/assets/generated/<id>.jpg`. That folder is
git-ignored. Until then demo 04's tiles are plain dark boxes: never fill
them with drawn shapes. Re-shoot 04 afterwards and keep the
side-by-side with an atlas reference.

## Pitfalls hit while building

- `getBoundingClientRect().width` of a block heading is the container,
  not the text: use `width: max-content` before fitting.
- A `position: sticky` child of height 0 still places its absolutely
  positioned child past the section end; give the wrapper
  `height: 100svh; margin-top: -100svh`.
- A class selector beats `article { display: none }`; raise specificity
  (`html article.detail`) or every article shows.
- Fixed bars with `mix-blend-mode: difference` turn cyan on a tomato
  ground; use a solid bar.
- Stills of scroll effects: pin the clock (`?still=1` freezes the time
  and disables Lenis) and scroll the window, not the loop.

## Test

`npm ci` in `lab/cap-kinetic`, `npx vite`, then
`node tools/shoot.mjs <page> <fractions...>` (stills, plus reduced
motion), `tools/film.mjs` (live load and wheel scroll),
`tools/vt-film.mjs` (transition frames). Check no console errors and no
horizontal scroll at 375.

## Sources

[S39400] DIKO. [S39401] Joyco. [S39402] MDN View Transition API.
[S39403] MDN pageswap. [S39404] Fontsource packages (fonts, licences).
