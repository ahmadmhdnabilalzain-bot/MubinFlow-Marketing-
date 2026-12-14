# Type signatures: five ways to give a headline a face

Verified: 2026-12-14

When you need one, read its heading: "Serif accent", "Outlined
numerals", "Blend wordmark", "Drawn stroke", "Oversized wordmark".

## Technique

One grotesk does the work; one device makes it ours. Pick one device
per page, two at most. [judgment]

## Evidence [S39115]

- Netlify: 600-weight grotesk, -0.04em, one word in a second colour
  inside quotes. MORAL: a serif at 100 px, line height 1.1, with an
  italic accent, plus a second face for uppercase labels (40 px).
  Stripe Press: a 137 px light serif, -0.03em. Pitch: a mono uppercase
  label at 16 to 18 px over a 48 px bold grotesk.
- Teenage Engineering: one face, weights 100 and 300, lower case, no
  other device: the system is the signature.

## Serif accent

```css
.accent-word { font-family: 'Fraunces Variable', Georgia, serif;
  font-style: italic; font-weight: 400; letter-spacing: -0.03em;
  color: var(--accent); font-variation-settings: 'SOFT' 100; }
```
```html
<h1 class="display">Your marketing team, <span class="accent-word">on
one desk</span>.</h1>
```
One accent phrase per headline, at most four words.

## Outlined numerals

```css
.s-out { font-size: clamp(120px, 24vw, 280px); font-weight: 700;
  line-height: 0.85; letter-spacing: -0.06em; color: transparent;
  -webkit-text-stroke: 2px var(--signal); }
```
Use for one number per page. Give it `aria-label` with the value.

## Blend wordmark

```css
.s-blend { font: 700 clamp(64px, 10.5vw, 150px) / 0.85 serif;
  background: linear-gradient(100deg, #e9d9b8 50%, #0e6b58 50%);
  color: #101b17; mix-blend-mode: difference; padding: 0.1em 0.12em; }
```
The word inverts across a split ground, so it reads as printed on the
photo. Keep the full word inside the box: at 150 px, five capitals of
this serif need 7 columns. Do not use on body text.

## Drawn stroke

```css
.hl svg { position: absolute; inset-inline: -4%; bottom: -0.18em;
  width: 108%; height: 0.32em; overflow: visible; }
.hl path { fill: none; stroke: var(--signal); stroke-width: 4;
  stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 1;
  vector-effect: non-scaling-stroke;
  animation: draw 1.1s var(--ease) 0.3s forwards; }
@keyframes draw { to { stroke-dashoffset: 0; } }
```
`pathLength="1"` on the path makes the dash one unit. Under reduced
motion set `stroke-dashoffset: 0`.

## Oversized wordmark

```css
.wordmark { font-size: calc((100vw - 2 * var(--margin)) / 5.3);
  font-weight: 700; line-height: 0.82; letter-spacing: -0.06em; }
```
Divisor 5.3 fits nine mixed-case letters in the lab; measure the string
once (`scrollWidth`) and set the divisor so it fits whole at 375 and 1440.

## Failure prevented

A headline in one weight, one colour, one voice; a wordmark cropped
by the viewport.

## Phone and RTL

Phone: sizes via clamp; keep `-webkit-text-stroke` 2px. RTL: Arabic has
no italic and no tracking; the accent becomes weight 700 plus colour
(`:lang(ar) .accent-word { font-style: normal; font-weight: 700 }`).
Outlined numerals work with Arabic-Indic digits; test the face has them.

## Sources

[S39115], [S39210] `1-type.html`, `src/type-page.css`.
