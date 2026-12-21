# particle-form

Particles that form a word or any SVG path, scatter from the pointer and
flow home. Closes capability T31 of the web-a map. Plain TypeScript,
canvas 2D, no WebGL and no third-party runtime.

## Use

```ts
import { formFromWord, formFromPath, mountParticleForm }
  from "@payroll/marketing-particle-form";

// A word (Arabic or English), shaped whole by the font's own rules.
const shape = await formFromWord("الإمارات", { width: 800, height: 320 });
// Or any SVG path.
const logo = formFromPath("M50 0 L61 35 ...", { width: 400, height: 400 });

mountParticleForm(canvas, shape, { colour: "#f5d28a",
  label: "Emirates" });
```

## What it does

- `formFromPath(d, o)`: reads every SVG path command (absolute and
  relative, curves, arcs), flattens it, spreads points along the outline
  (`edgeShare`, default 0.3) and evenly inside it. Closed runs fill;
  `mode: "stroke"` follows open lines instead.
- `formFromWord(word, o)`: the whole word is shaped as one run, so
  Arabic keeps its joined forms and Latin its kerning, then fitted by its
  outline and not by the font's line box. The four extreme vertices are
  always kept, so a descender, a hamza below the line or a tail is never
  cut. `shape.gap` says how far the points stop short of the outline
  (nil by construction); `shape.shaped` reports glyph and joined counts.
  One script to a word; a lone Arabic letter is refused.
- `createSim(home, o)`: a spring to each home, a pointer push with a
  quadratic fall-off, fixed 1/120 s steps (a slow frame cannot blow it
  up), seeded so a run repeats.
- `mountParticleForm(canvas, shape, o)`: assembles from scattered (or
  `start: "formed"`), scatters from the pointer (mouse, pen and touch;
  touch keeps vertical scroll), returns home, then sleeps. Off-screen it
  pauses. Reduced motion draws the formed shape once and nothing moves.
  `label` sets `role="img"` and `aria-label` on the canvas.

## Limits

- Arc flags must be written as separate numbers (`a1 1 0 0 1 5 5`).
- Fonts come from vector-kit's run-time cache; a word needs a font id it
  knows. Latin and Arabic in one word are refused.
- 2D canvas: some thousands of particles; the default is 3000.

## Checks

`pnpm --filter @payroll/marketing-particle-form test` (pure maths, real
Arabic and Latin shaping, and the mount in headless Chromium) and
`pnpm --filter @payroll/marketing-particle-form live` for the live run.

## On a client's page

The `particle-form` block takes a `word` or a `path` (the `d` of one path
of the client's own mark). A set `path` wins; the points are shaped at
build time by `formFromPath`, so no font is needed. A path with no
outline is refused in words.
