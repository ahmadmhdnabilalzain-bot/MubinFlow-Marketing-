# Timing and easing: the rules of the best motion designers

Use when you set a duration, an ease or a stagger; when a reviewer
says motion "feels off", "cheap" or "slow"; and before you sign a
motion spec. It turns published timing guidance into numbers, adds a
spring you can use in CSS, and gives a review method.

Decision rule: motion is judged by what the visitor waits for. Enter
fast and settle slowly (ease-out), leave quickly (ease-in or a short
fade), move things that stay on screen with an in-out curve, and keep
UI under 300 ms. Slow, long motion belongs only to a showpiece scroll
story where the visitor controls the pace. [S629][S631][S632]

Verified: 2026-12-13. The spring below was generated and run in
Chromium 158 with Playwright; no console error.

Map: durations, line 21; curves, line 40;
the spring, line 62; review, line
113.

## Durations

- Simple feedback (toggle, checkbox, press): about 100 ms. [S629]
- A modal or panel moving into view: 200 to 300 ms; the further it
  moves, the longer it may take. [S629]
- A big move across the screen: up to about 400 ms; at 500 ms
  animations start to feel like a drag. [S629]
- Material 3's duration tokens run in 50 ms steps in four bands:
  short 50 to 200, medium 250 to 400, long 450 to 600, extra long 700
  to 1000 ms. [S631]
- A practitioner rule of thumb: UI animation stays under 300 ms;
  dropdowns and tooltips are faster, and a tooltip that was just shown
  skips the delay for the next one. [S632]
- Exit takes about half the time of the enter. [judgment]

Default for the agency's sites: press 120 ms, element in 300 ms,
element out 150 ms, page change 350 ms, scroll story beats 0.7 to
1.0 s per beat because the visitor sets the pace. [judgment]

## Curves

- Default to a strong ease-out for anything entering or responding:
  it starts fast, so it feels quick at the same duration. The
  built-in CSS curves are mild; a custom cubic-bezier reads better.
  [S632]
- Material 3's curves: standard `cubic-bezier(0.2, 0, 0, 1)`;
  emphasized decelerate (entering) `cubic-bezier(0.05, 0.7, 0.1, 1)`;
  emphasized accelerate (leaving) `cubic-bezier(0.3, 0, 0.8, 0.15)`.
  [S631]
- The strong ease-out used in this pack's examples is
  `cubic-bezier(0.22, 1, 0.36, 1)`. [judgment]
- Ease-in on UI makes the dropdown feel slower than an ease-out of
  the same length: it delays the moment the visitor watches most.
  [S632]
- GSAP's default ease is `power1.out`; name your own. [S605]
- `linear` is for scrub (the scroll sets the pace), progress bars and
  looping rotations. Easing a scrub fights the scroll.

Depart when: the motion represents a physical thing with weight (a
drawer, a sheet dragged by hand): use a spring (below).

## A spring as CSS linear()

CSS `linear()` takes many points and joins them with straight lines,
so a sampled spring runs as a plain CSS easing, including overshoot.
[S614] The function below samples a damped spring and returns the
easing string and a duration:

```js
// A damped spring sampled into a CSS linear() easing string.
export function springLinear({ stiffness = 170, damping = 14,
  mass = 1, steps = 40 } = {}) {
  const w0 = Math.sqrt(stiffness / mass);
  const z = damping / (2 * Math.sqrt(stiffness * mass));
  const wd = w0 * Math.sqrt(Math.max(1 - z * z, 0.0001));
  const at = (t) => 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t)
    + (z * w0 / wd) * Math.sin(wd * t));
  let end = 0.1;
  while (Math.abs(1 - at(end)) > 0.002 && end < 5) end += 0.02;
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    pts.push(+at((i / steps) * end).toFixed(4));
  }
  pts[steps] = 1;
  return { easing: `linear(${pts.join(', ')})`,
    duration: Math.round(end * 1000) };
}
```

Measured with the defaults (stiffness 170, damping 14, mass 1): 41
points, a duration of 480 ms, the animated box reached a maximum of
227 px on a 200 px move (overshoot) and finished at exactly 200 px,
with no console error.

Rules: 12 to 60 points; end on exactly 1; use `transform` or
`translate`, not layout properties. Depart when the browser lacks
`linear()` (older phones): the declaration is dropped and the default
easing applies; that is acceptable, so write `ease-out` first and the
`linear()` declaration after it.

Trap: overshoot on text or a hit target: the target moves under the
pointer. Spring for decoration and sheets; ease-out for buttons.

## Stagger

- Step 40 to 90 ms between items; total stagger at most 400 ms.
  A list of twelve items at 80 ms is nearly a second of waiting.
- Stagger from where the eye is: from the clicked item, or from the
  first line of text, not from the corner.
- Stagger in the reading direction: left to right in English, right
  to left in Arabic ([type motion](type-and-arabic.md)).

## Reviewing a motion

Work through these with the motion running and then frame by frame:

1. Name its job (cause, orientation, feedback, attention). No job: cut.
2. Duration within the bands above; ease named, not default.
3. Starts within 100 ms of the action: the visitor must see
   something at once. [S629]
4. Moves only `transform` and `opacity`. [S617]
5. Under reduced motion, the end state with no movement.
6. In Arabic, the direction follows reading.
7. At 4x CPU slowdown and a mid-phone profile the frames still land.
8. Two motions never compete: one thing moves at a time per region.

Failure modes of taste: everything easing in at once (nothing is
the focus), 1.2 s entrances on a pricing table, parallax on body text,
and loops that never stop beside the call to action.

## Choosing

- **Ease-out, 150 to 300 ms**: the default for anything entering. Fits
  buttons, menus, panels.
- **Spring (as CSS `linear()` or in Motion)**: a sheet, drawer or
  draggable item whose physical feel is the point. Wrong on buttons and
  text: it wobbles meaning.
- **Linear**: a scrubbed or scroll-linked move; easing a scrub fights
  the visitor's hand.
- **Long entrance (over 500 ms)**: a brand hero only; never pricing or
  forms.
- **Stagger**: a short list of equal items; skip it past about eight
  items, where the last waits too long. [judgment]
- Decide by what the visitor is doing: reading, choosing or watching.

## Fits and does not fit

Fits: Setting any duration, ease or stagger; springs for sheets and drawers.
Does not fit: Springs on buttons or text; long entrances on pricing or forms;
  easing a scrub.
Fallback when it does not fit: ease-out at 150 to 300 ms. Name why this choice
  fits the
brief and why the near alternatives do not; no technique here is a
default (LEDGER 4gx).
