# Purposeful microinteractions

Verified: 2026-12-14

## Technique

Every control answers the pointer within a frame, and every state
change can be followed by eye. Three layers, each cheap:

1. Registered CSS custom properties (`@property`) carry the state, so
   a plain `transition` animates a colour or a number. Hover, press and
   result states are CSS.
2. Motion springs only where travel needs momentum: a label swap, a
   sliding underline. A spring on a colour change is waste.
3. View Transitions for changes that move content: tabs, filters, a row
   that becomes a page, same-document routes.

The working code is the starter at
`skills/web-developer/templates/micro-starter/` (Vite, TypeScript, Motion; a
real brand page, so the interactions sit in the content). Seed it with
`site_workspace`, then install, build and preview through the same tool, and
prove each width with `site_check` at every width of the list (320, 390, 768,
1024, 1440, 1920 px and a phone held sideways). Edit the copy and tokens; keep
the mechanisms. Stills of the starter are in its `shots/` folder. The build
refuses the starter as it
stands: `src/button.ts` and `src/inputs.ts` write SVG in code (5ad);
swap those glyphs for our listed icons first.

## Evidence from the references [S39540][S39541]

- Stripe: of 400 links and buttons probed, 137 animate colour only,
  0.3 s `cubic-bezier(0.25, 1, 0.5, 1)`; 39 animate background, colour
  and outline together, same 0.3 s. Nav links change colour with no
  movement. Buttons are 40 px tall with a chevron.
- Apple: 227 links animate colour at 0.32 s `cubic-bezier(0.4, 0, 0.6,
  1)`. Movement is rare and slow (a layout morph runs 1 s).
- Neither uses springs, registered properties or reduced-motion rules
  in the linked sheets. Their feel comes from consistency. We add depth
  and spring only where they carry meaning, and add the calm path.
- Honest gap: pointer light, press depth, the cursor companion and the
  canvas are not on either reference; they are our additions.

## Timing and easing scale

Declare once in `:root` (`src/tokens.css`); nothing else holds a time.

| Token | Value | Use for |
|---|---|---|
| `--t-press` | 90 ms | press down and release |
| `--t-hover` | 200 ms | hover, focus, link underline, nav |
| `--t-state` | 280 ms | field line, tab, success or error fill |
| `--t-enter` | 400 ms | row light, list reflow, panel entering |
| `--t-route` | 480 ms | shared element, route body |

| Curve | Value | Use for |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.25, 1, 0.5, 1)` | enters, hover |
| `--ease-io` | `cubic-bezier(0.4, 0, 0.6, 1)` | exits, slides |
| `--spring-snap` | 520 / 34, 350 ms, +3% | toggle bar, underline |
| `--spring-soft` | 260 / 26, 530 ms, +1% | label moves, rows |
| `--spring-pop` | 700 / 22, 580 ms, +23% | icon appearing |

Motion earns its place when it reorients: a route change, a panel
that grows from its trigger, a progress state. It does not earn it by
decorating or by saying "premium"; cut any move that only fills
silence. Use the tokens above, not a new duration. [S46107][judgment]

Rules that held up: exits are faster than enters; nothing above 600 ms
is interaction feedback; press is the fastest; one spring per element.
The durations and cubic curves sit in the measured range of both
references (0.2 to 0.32 s). A spring is a `linear()` easing sampled
from the physics (position of a damped spring at 28 to 36 points,
settle time as duration); paste the points into the token.

## Interactions: what each is and when to use it

### Hover light and press depth (buttons)

Use on the one primary action per view and on a few secondary ones.

```css
@property --glow { syntax: '<number>'; inherits: true; initial-value: 0; }
@property --press { syntax: '<number>'; inherits: false; initial-value: 0; }
@property --mx { syntax: '<length>'; inherits: true; initial-value: 50px; }
.btn { --d: calc((1 - var(--press)) * var(--off, 5px));
  box-shadow: var(--d) var(--d) 0 var(--ink);
  transform: translate(calc(var(--press) * 5px * var(--move)),
    calc(var(--press) * 5px * var(--move)));
  transition: --press var(--t-press) var(--ease-out),
    --glow var(--t-hover) var(--ease-out),
    transform var(--t-press) var(--ease-out),
    box-shadow var(--t-press) var(--ease-out); }
.btn::before { content: ''; position: absolute; inset: 0; z-index: -1;
  background: radial-gradient(150px circle at var(--mx) var(--my),
    rgb(255 255 255 / calc(var(--glow) * 0.5)), transparent 70%); }
.btn:active:not(:disabled) { --press: 1; }
@media (hover: hover) { .btn:hover:not(:disabled) { --glow: 1;
  --off: 8px; transform: translate(-3px, -3px); } }
```

One delegated `pointermove` listener writes `--mx` and `--my` on any
`[data-light]` element (`src/light.ts`); they are never transitioned,
so the light tracks the pointer exactly. Depth is a hard offset shadow:
hover raises it to 8 px and lifts the block 3 px toward the light,
press collapses it flat. Buttons are square (2 px radius), 50 px tall.
Pitfall: a registered property with `inherits: false` is invisible to
`::before` and `::after`; light and glow need `inherits: true`.

### Result button: idle, loading, done, error

Use for any action that takes time: send, pay, save. State lives in
`data-state`; CSS maps it to the fill and to which of four glyphs shows
in one fixed icon slot (arrow, ring, tick, cross). Reserve the width of
the longest label in CSS (`min-width`), swap the label with transform
and opacity (`src/button.ts`), hold success 2.2 s and error 2.6 s so
the message can be read, then return to idle. The label is `aria-live`
and the button sets `aria-busy`. Make the error say what to fix
("Add an email"), not just "Error". Never animate `width` for the
morph. Selector pitfall: `.btn:hover:not(:disabled)` ties with the
state rule; give state rules `:not(:disabled)` and place them later.

### Underline field with live validation

Use on every text field. A rule, not a box: an accent line `scaleX`es
in on focus and takes the ok or error colour on validation; an icon
pops in with `--spring-pop`; the hint line changes text; the field
shakes once (5 px, 320 ms) when it first turns invalid. Never colour
alone: icon and hint change too. Validate on input.

### Typographic toggle and underline tabs

Use for on and off, and for 2 to 4 sibling choices. A toggle is two
words with a bar that slides under the chosen one (translate with
`--spring-snap`, press stretches it with `scale`). Tabs use equal
columns so the underline only translates; arrow keys move focus and
selection. No pills, no thumbs.

### Underline links and filters

An accent line `scaleX`es from 0.35 to 1 on hover and thickens on
press; filter words do the same with a lift of 2 px. Colour may change
as well, never alone.

### Rows that wipe and shift (indexes, lists)

Use when a list is the content: team, work, services. Giant serif name,
hairline rules. Hover: pointer light behind the row, name shifts 18 px.
Press nudges it back. Click opens the detail as a route.

### Cursor companion

A 44 px ring lerped at 0.2 per frame (`src/cursor.ts`),
`mix-blend-mode: difference`. Over `[data-cursor="Open"]` it fills and
shows the word. Use it only when a word helps ("Open", "Back", "Go").
Fine pointers only; the native cursor stays; touch gets nothing.

### Live canvas field

Use once, as the hero's object when no scene is available: a grid of
30 px ticks that turn toward the pointer and lengthen and redden within
220 px (`src/field.ts`). 2D canvas (agent code that draws on one is
refused; only the unchanged starter file passes), DPR cap 2, drifts when
idle (so phones, with no pointer, still move), paused off screen.
Reduced motion draws one settled frame. Text and action never wait for
it.

### View Transitions

```ts
const run = hasTypes
  ? document.startViewTransition({ update, types })
  : document.startViewTransition(update);   // src/vt.ts
```

- Filters: name every row `t3` and give them `view-transition-class:
  tile`; hide non-matches in `update`; style `(*.tile)` with
  `--spring-soft`. Clear the names when finished.
- Row to page: name the row's title `hero`; in `update` render the
  detail whose heading is also `hero`; back names the row again. Name
  the container `body` for routes only.
- The header keeps `view-transition-name: top` with no animation.
- Names last for one transition. Permanent names turn every change
  into a page-wide animation.

Pitfalls: pseudo-elements belong to `:root`, so write
`:root[data-x]::view-transition-old(*)` with no space; a class rule
(`(*.tile)`) beats `(*)`, so the reduced override must list `(*)`,
`(*.tile)` and `(hero)`; `display: grid` beats `hidden`, so add
`.tile[hidden] { display: none }`; `getAnimations({ subtree: true })`
is needed to see the pseudo animations when debugging. Support (our
judgement from memory, not re-tested here): Chrome and Edge 111+,
types 125+; Safari 18+; Firefox lacks it, and `update()` then simply runs.

## Look, and the owner bans it must respect

Warm bone ground with tonal gradients and a multiplied grain overlay,
ink serif display type, one vermilion accent carrying every action, one
full-bleed accent band for the contrast beat (the brief form), hairline
rules instead of boxes. No pills, rounded cards, widget panels, mock UI
or boxes on dark. No build term as visible copy, no technique labels,
numbers only on true steps, no GSAP, and nothing animates width,
height, margin or padding. Copy is the brand's own, factual, in plain
words. The starter's copy describes this agency from its own org chart;
replace it, never leave it.

## Reduced motion keeps feedback

`--move` is 1, or 0 under `prefers-reduced-motion: reduce` (and with
`?motion=reduced` for review). Multiply every distance by it; colour
and opacity never use it.

- Press: travel goes; the shadow still flattens and the fill changes.
- Loading ring pulses instead of spinning; the tick still draws.
- The toggle bar jumps (position is the state); words recolour.
- The field does not shake; line, icon and hint still change.
- View transitions: group duration 0.001 s, old and new cross-fade
  200 ms, so the change is announced without travel.
- Springs go through `move()`, which sets the end value at once.
- Entrances drop to opacity; the canvas shows one still frame.

## Phone

Hover light is off for touch; on `pointerdown` the light lands at the
finger. Hover rules sit inside `@media (hover: hover)` so a tap leaves
no stuck hover. Targets are 50 px; `touch-action: manipulation`;
`-webkit-tap-highlight-color: transparent`. Rows stack name over line;
the canvas shrinks to 300 px and drifts; the header keeps three short
words. Check every width through `site_check`, never by eye alone.

## Responsiveness proof

Measure Event Timing on the built page through `site_check` (INP is the
worst interaction): good is 200 ms or less. Earlier measurements of
these interactions, headless Chromium 158, software rendering, 4x CPU
throttle: worst 96 ms on routes and filters, 48 ms on controls, 48 ms
on the timing page. Handlers only write classes, attributes and custom
properties; the browser animates. A handler that holds the thread for
320 ms read 340 ms, so the failing case is easy to see. Keep both the
grain overlay and the blurred header: they cost about double in
software rendering but stay inside the limit.

## Side-by-side judgement

Per-control timing, curves and restraint match the references. Not
matched: they have brand type, photography and content depth; the
starter has a serif, a live canvas and real copy but no imagery, so a
tier-1 page would add generated or photographed art. No atlas frames
exist in the pack, so the comparison here is by measured behaviour only.

## Checks before shipping

- Every duration reads a `--t-*` token; no literal times in components.
- Tab through the page: every control shows `:focus-visible`.
- Reduced motion on: nothing travels; every state change still shows.
- Every width of the list clean; INP at or under 200 ms with CPU throttled.
- No width, height, margin or padding in any motion rule.
