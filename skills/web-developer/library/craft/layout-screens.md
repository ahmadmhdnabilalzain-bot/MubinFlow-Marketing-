# Product screens: large, cropped, framed, scrubbed

Verified: 2026-12-14

When you need a crop, read "Crop"; a hero screen, "Large"; depth,
"Perspective"; a sequence, "Scrub".

## Technique

Show the real screen big enough to read its text (at least 11 px
effective), or crop to the region that carries the point and
annotate in HTML. Never shrink a 1440 px screen into a 343 px column.
[judgment]

## Evidence [S39115][S39210]

- Netlify frames three product screens at about 672 px in a 1328 px
  grid, with caption columns of 248 px either side: screen centred, text
  beside, alternating.
- Pebble Life pins its hero scroller with `position: sticky` at top 80.
- Our sources: 1440x500, 900x354, 900x513, 780x585 and 780x520 webp.
  At 375 the 1440 screen scales to 0.26: 14 px text becomes 3.6 px.
  The 780 screens reach 0.44.

## Large

```html
<figure class="frame">
  <picture>
    <source media="(max-width: 719px)" srcset="/products/mobile.webp">
    <img src="/products/wide.webp" width="1440" height="500" alt="...">
  </picture>
</figure>
```
```css
.big { width: min(100% - 24px, 1392px); margin-inline: auto; }
```
Break out of the 1200 container to 1392: scale rises from 0.83 to 0.97.
On phone `<picture>` swaps to a mobile-shaped screen (art direction).

## Crop

The crop box works from source pixels, so the zoom follows the width.

```css
.crop { container-type: inline-size; overflow: hidden;
  aspect-ratio: var(--w) / var(--h); position: relative; }
.crop img { position: absolute; max-width: none;
  width: calc(100cqw * var(--sw) / var(--w));
  left: calc(-100cqw * var(--x) / var(--w));
  top: calc(-100cqw * var(--y) / var(--w)); }
```
```html
<div class="crop" style="--sw:900;--x:26;--y:0;--w:500;--h:300">
  <img src="quotes.webp" alt="" width="900" height="513"></div>
```
Pick `--w` at most 500 for a 343 px phone column: scale 0.69, 14 px
text becomes 9.6 px. Use 380 for 12.6 px. Put the point in HTML beside
it (`.ann`), never baked into the bitmap.

## Perspective

```css
.persp { perspective: 1600px; }
.persp .frame { transform: rotateY(calc(-14deg * var(--dir))) rotateX(6deg);
  transition: transform 0.6s var(--ease); }
.persp:hover .frame { transform: none; }
@media (max-width: 719px) { .persp .frame { transform: rotateX(4deg); } }
```
Tilt at most 14 degrees; text past 20 degrees blurs. `--dir` (-1 in RTL)
mirrors the tilt.

## Scrub

Tall wrapper (360vh), sticky stage, frames driven by one custom
property each (`src/scrub.js`):

```js
const p = clamp(-wrap.getBoundingClientRect().top / (h - innerHeight));
frames.forEach((f, i) => f.style.setProperty('--in', clamp(p*(n-1)-i+1)));
```
```css
.deck .frame { opacity: calc(var(--in, 1) * (1 - var(--gone, 0)));
  transform: translateY(calc((1 - var(--in, 1)) * 40px)); }
```
Reduced motion: drop the wrapper height and stack the frames.

## Failure prevented

Screens too small to read; crops that cut the point; screens that cover
the button they explain; a scrub with frames that never fade in.

## Phone and RTL

Phone: swap the source, use crops of 380 to 500 source px, put
annotations below, not over, the screen. Screen content is data and
does not mirror; the frame, annotations and tilt do. Test: the
product text in the crop is at least 9.6 px effective on phone.

## Sources

[S39115], [S39210] lab `3-screens.html`, `src/crop.css`, `src/scrub.js`.
