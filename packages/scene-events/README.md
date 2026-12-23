# scene-events

Binds page events to a scene's parameters: appear, scroll in view, while
scrolling, hover, mouse move, a stage timeline, breakpoints and a
pointer-scrubbed frame sequence. Closes capability T34 of the web-a map.
Plain TypeScript, no third-party runtime. It speaks to any scene through
one interface: `setParam(name, value)`.

An order reaches all eight kinds through the `scene-events` web block; the
flat spec an order writes is turned into the package's own by
`src/block-spec.ts`, which also gives the refusals in words.

## Use

```ts
import { mountEvents } from "@payroll/marketing-scene-events";

const scene = { setParam(name: string, v: number) { /* set a uniform */ } };
mountEvents(heroEl, scene, [
  { kind: "appear", duration: 800, threshold: 0.5,
    params: [{ param: "opacity", from: 0, to: 1 }] },
  { kind: "hover", duration: 250, touch: "tap",
    params: [{ param: "glow", from: 0.1, to: 1 }] },
  { kind: "mouseMove", smoothMs: 90, params: [
    { param: "shiftX", axis: "x", from: -50, to: 50 }] },
  { kind: "breakpoints", base: { scale: 0.7 },
    rules: [{ name: "desktop", minWidth: 1024, params: { scale: 1.15 } }] },
]);
```

`createHub(scene, env)` is the same without the DOM: add specs, call
`hub.tick(dt)` on your own clock and feed each binding its inputs. That is
how the unit tests run and how a server-side or video render can drive it.

## The bindings

| kind | what moves the parameters |
| --- | --- |
| `appear` | time, once the element is in view (delay, duration, once) |
| `scrollInView` | 0..1 progress of the element's pass through the viewport |
| `whileScrolling` | scroll speed; settles back to rest when it stops |
| `hover` | the pointer entering and leaving, eased |
| `mouseMove` | the pointer's place in the element, smoothed |
| `stages` | a timeline of named stages (play, pause, seek, loop) |
| `breakpoints` | the viewport width; mobile first, wider rules override |
| `scrub` | the pointer picks a frame (position) or travel advances it (trail) |

Every range takes an easing: `linear`, `in`, `out`, `inOut`. A bad spec is
refused with the reason (`SpecRefused`) before anything is written.

## Touch and reduced motion

Touch has no hover, so each binding says what a touch does:

- `hover`: `touch: "tap"` (default) toggles it on a tap; `"ignore"` leaves it.
- `mouseMove` and `scrub`: touch is ignored by default so a finger drag
  stays a page scroll; `touch: "track"` / `"drag"` opts in (set
  `touch-action` on the element yourself).

Reduced motion, read from the visitor's own setting and re-read if they
change it: appear shows its last value at once; stages land on the last
stage and never play; scroll in view holds its last value; while scrolling
and mouse move stay at rest; hover switches with no easing; scrub holds its
poster frame. The frame loop sleeps whenever nothing is moving.

## Notes

- `appear` uses an IntersectionObserver; `threshold` is the share of the
  element that must show. For an element taller than the viewport, use a
  low threshold or it may never count as in view.
- Scrub needs the frames drawn by you: `onFrame(index)` fires once per
  change of frame; `param` also writes 0..1 progress to the scene.

## Check

`pnpm test` (unit tests plus a Chromium run when a browser is present),
`pnpm typecheck`, `pnpm live` (the proof in
`docs/verification/cap-scene-events.txt`).
