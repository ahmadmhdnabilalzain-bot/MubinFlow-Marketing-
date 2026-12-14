# Purposeful microinteractions

Verified: 2026-12-14

## Technique

Every control answers the pointer within one frame, and every state
change can be followed by eye. Three layers, each cheap:

1. Registered CSS custom properties (`@property`) carry the state
   (`--fill`, `--press`, `--glow`). A plain `transition` then animates
   a colour or a number, so hover, press and success are CSS, not JS.
2. Motion (springs) only where travel needs momentum: a width morph,
   a sliding pill. A spring on a colour change is waste.
3. View Transitions for state changes that move content: tabs,
   filters, a tile that becomes a page, same-document routes.

Demos run in `lab/cap-micro/` (Vite, Motion 12.23). Pages:
`index.html` (controls), `transitions.html`, `timing.html`.

## Evidence from the references [S39540][S39541]

- Stripe: of 400 links and buttons probed, 137 animate colour only,
  0.3 s `cubic-bezier(0.25, 1, 0.5, 1)`; 39 animate background, colour
  and outline together, same 0.3 s. Nav links go slate to ink with no
  movement. Buttons are 40 px tall, radius 4 px, with a chevron.
- Apple: 227 links animate colour at 0.32 s `cubic-bezier(0.4, 0, 0.6,
  1)`. Hover is colour first; movement is rare and slow (a layout
  morph runs 1 s ease-in-out).
- Both: no springs, no registered properties, no reduced-motion rules
  in the linked sheets. The tier-1 feel comes from restraint and
  consistency, not from effects. We add depth and spring only where
  they carry meaning, and add the reduced-motion path they lack.
- Honest gap: hover light that follows the pointer, press depth and
  morphs are not in either reference. They are our additions in the
  manner of tier-1 product sites; judge them against the scale below.

## Timing and easing scale

Declare once in `:root`; nothing else may hold a duration.

| Token | Value | Use for |
|---|---|---|
| `--t-press` | 90 ms | press down and release, thumb stretch |
| `--t-hover` | 200 ms | hover, focus, link underline, nav wash |
| `--t-state` | 280 ms | field border, tab, success or error fill |
| `--t-enter` | 400 ms | card light, tile reflow, panel entering |
| `--t-route` | 480 ms | shared element, route body |

| Curve | Value | Use for |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.25, 1, 0.5, 1)` | enters, hover |
| `--ease-io` | `cubic-bezier(0.4, 0, 0.6, 1)` | exits, slides |
| `--spring-snap` | 520 / 34, 350 ms, +3% | switch thumb, pill |
| `--spring-soft` | 260 / 26, 530 ms, +1% | width morphs, tiles |
| `--spring-pop` | 700 / 22, 580 ms, +23% | icon appearing |

Rules that held up: exits are faster than enters (280 ms out, 400 ms
in); nothing above 600 ms is interaction feedback; press is always the
fastest; one spring per element. The first three durations and the
two cubic curves are the measured range of both references (0.2 to
0.32 s). Springs are generated, not guessed:
`node lab/cap-micro/tools/spring-linear.mjs 520 34 28` prints the
`linear()` easing and its settle time. Paste the output into the token.

## Pattern 1: hover light, press depth

```css
@property --glow { syntax: '<number>'; inherits: true;  initial-value: 0; }
@property --press { syntax: '<number>'; inherits: false; initial-value: 0; }
@property --mx { syntax: '<length>'; inherits: true; initial-value: 50px; }
@property --fill { syntax: '<color>'; inherits: true; initial-value: #0e1a2b; }

.btn { background: var(--fill); isolation: isolate; overflow: hidden;
  transform: translateY(calc(var(--press) * 1px * var(--move)))
    scale(calc(1 - var(--press) * 0.03 * var(--move)));
  transition: --fill var(--t-state) var(--ease-out),
    --press var(--t-press) var(--ease-out),
    --glow var(--t-hover) var(--ease-out); }
.btn::before { content: ''; position: absolute; inset: 0; z-index: -1;
  background: radial-gradient(170px circle at var(--mx) var(--my),
    rgb(255 255 255 / calc(var(--glow) * 0.42)), transparent 70%); }
.btn:active:not(:disabled) { --press: 1; }
@media (hover: hover) { .btn:hover:not(:disabled) { --glow: 1; } }
```

```js
// One delegated listener. No handler per element.
addEventListener('pointermove', (e) => {
  const el = e.target.closest('[data-light]');
  if (!el || e.pointerType === 'touch') return;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
}, { passive: true });
```

`--mx` and `--my` are written by JS and never transitioned, so the
light tracks the pointer exactly. `--glow` is the only thing that
fades. Tuned: glow 0.42 white on a dark button, 0.11 tint plus a 0.85
edge ring on a card; press = 1 px down, scale 0.97, shadow shrinks
from 22 px blur to 6 px, 3 px accent ring. Card lift is 3 px.

Look: dark warm ground, one amber accent carrying every action, a
grain overlay (SVG fractalNoise, 11 percent, overlay blend), layered
shadows from our own `--lift` token, a light contrast band, a split
hero around a real invoice panel, and open ledger rows instead of a
card grid. The never list applies to demo chrome too.

Pitfall (cost us a shot): a registered property with `inherits: false`
is invisible to `::before` and `::after`, which see the initial value.
Light and glow need `inherits: true`.

## Pattern 2: loading to done, error

State lives in `data-state` (idle, loading, done, error). CSS maps the
state to `--fill` and to which of four glyphs shows in one fixed icon
slot (arrow, ring, tick, cross: opacity and `--spring-pop` scale). The
button has a reserved `min-width`, so nothing reflows. JS only awaits
the task and swaps the label with transform and opacity:

```js
await animate(label, { opacity: 0, y: -8 }, { duration: 0.09 }).finished;
btn.dataset.state = state;
label.textContent = btn.dataset[key];            // data-label-done etc.
await move(label, { opacity: [0, 1], y: [8, 0] }, SPRING.snap).finished;
```

Never animate `width` for this (an earlier version did, as a FLIP; it
breaks the owner's rule against animating layout properties). Reserve
the width for the longest label instead. The same rule applies to the
tab pill (equal columns, translate only) and the switch thumb (press
stretch is `scale: 1.25 1` with the origin on the travel side).

Tick and cross are one SVG path each with `stroke-dasharray: 24`.
Success fill holds 1.8 s, error fill 2.4 s (longer, so the message can
be read), then the button returns to idle. Label is `aria-live`, and
the button gets `aria-busy` while loading.

Selector pitfall: the hover rule `.btn:hover:not(:disabled)` ties with
`.btn[data-state='error']`. Give state rules `:not(:disabled)` too and
put them later in the file, or hover paints over the result colour.

## Pattern 3: field validation

Border colour is a registered `<color>` (`--edge`) so it fades over
280 ms. Icon scales in with `--spring-pop`; hint text changes colour;
on first entry into invalid the box shakes once (5 px, 320 ms). Valid
and invalid never rely on colour alone: icon and hint text change too.
Validate on input, not on blur, once the field has been touched.

## Pattern 4: View Transitions

```js
export async function transition(update, types = []) {
  if (!document.startViewTransition) { await update(); return; }
  const hasTypes = typeof ViewTransition !== 'undefined'
    && 'types' in ViewTransition.prototype;
  const run = hasTypes
    ? document.startViewTransition({ update, types })
    : document.startViewTransition(update);
  try { await run.finished; } catch { /* skipped; state is set */ }
}
```

- Tabs: name the panel `panel` for that one transition only; type
  `forward` or `back` by index; CSS slides 28 px out (280 ms) and in
  (400 ms) with `html:active-view-transition-type(back)` reversing it.
- Filter: give every tile a unique `view-transition-name` (`t3`) and a
  shared `view-transition-class: tile`; hide non-matches in `update`;
  style all with `::view-transition-group(*.tile)` (400 ms,
  `--spring-soft`). Clear the names when finished.
- Card expand and route: hash router (`#/` and `#/client/3`). Before
  the transition, name the clicked tile `hero`; in `update` render the
  detail whose header carries `hero`. Back reverses it by naming the
  tile again in `update`. Name the route body `body` only for routes.
- Header stays put: `view-transition-name: top` and
  `::view-transition-group(top) { animation: none }`.

Pitfalls hit: (a) the pseudo-elements belong to `:root`, so write
`:root[data-x]::view-transition-old(*)` with no space; a descendant
space silently matches nothing. (b) Names set permanently turn every
tab switch into a page-wide animation; set them per transition. (c)
`getAnimations()` needs `{ subtree: true }` to see the pseudo
animations when debugging. (d) A class selector rule
(`(*.tile)`) beats `(*)`, so the reduced-motion override must list
`(*)`, `(*.tile)` and `(hero)`. (e) `display: grid` beats the `hidden`
attribute; add `.tile[hidden] { display: none }`.

Support (from memory, not re-tested here): Chrome and Edge 111+, types
125+; Safari 18+, types 18.2+.
Firefox lacks same-document transitions: `update()` runs and the state
changes with no animation, which is the intended fallback.

## Reduced motion keeps feedback

`--move` is 1 normally and 0 under `prefers-reduced-motion: reduce`
(or `data-motion='reduced'` for previews). Multiply every distance by
it; colour and opacity never use it.

- Press: depth and travel go; fill darkens and the ring still shows.
- Loading ring stops spinning and pulses opacity; tick still draws.
- Switch thumb jumps (the position is the state) and the track fades.
- Field shake is skipped; border, icon and hint still change.
- View transitions: group duration 0.001 s (nothing travels), old and
  new cross-fade 200 ms, so the change is still announced.
- Springs go through `move()`, which sets the end value at once.
- Staged entrances (`enter.js`) drop to opacity only.

Shots: `lab/cap-micro/shots/reduced-*`.

## Phone

- Hover light is off for touch; on `pointerdown` the light is placed
  at the finger, so a tap still flashes. Hover rules sit inside
  `@media (hover: hover)` so a tap never leaves a stuck hover.
- Targets are 48 px tall; `touch-action: manipulation` removes the
  tap delay; `-webkit-tap-highlight-color: transparent` since we draw
  our own press.
- Tiles reflow to two columns; the shared hero shrinks (96 to 72 px).
  Shots: `shots/*-375.jpg`.

## Responsiveness proof

`node tools/inp.mjs` drives each page (click, type, tab, route) and
reads Event Timing; INP is the worst interaction. Result 2026-12-14,
headless Chromium 158, software rendering:

| Page | Interactions | Worst, 1x CPU | Worst, 4x CPU |
|---|---|---|---|
| controls | 16 | 88 ms | 72 ms |
| transitions | 5 | 96 ms | 112 ms |
| timing | 3 | 64 ms | 80 ms |

All under 200 ms (the full-screen grain overlay and blurred header roughly
doubled the cost in software rendering; keep both),
including every view transition (the handler
returns at once; the browser animates). Event Timing rounds to 8 ms.
`timing.html` shows a live meter and a button that blocks for 320 ms:
the meter reads 328 ms in red, so the failing case is visible too.
Keep handlers to class, attribute and property writes; do layout reads
once per event.

## Side-by-side judgement

Per-control timing, curves and restraint match the references. What
we do not match: Stripe and Apple have real brand type, icons and
content depth; ours is a neutral component demo. Spring and light
effects are richer than either reference, by design, and used on
buttons, cards and switches only.

## Checks before shipping

- Every duration reads a `--t-*` token; grep for `ms` or `s` literals.
- Tab through the page: every control shows `:focus-visible`.
- Emulate reduced motion: nothing travels, every state change still
  shows by colour, icon or fade.
- Run the INP script at 4x CPU; worst under 200 ms.
