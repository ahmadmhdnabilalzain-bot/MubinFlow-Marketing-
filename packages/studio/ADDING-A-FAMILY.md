# Adding a family of components

For a worker who builds the next family (transitions, camera, finish,
data, sound, more picture or brand). Read `src/components/headline.ts`
and `tests/cases.ts` first: they are the pattern.

## How the studio works, in one minute

- A composition (`src/schema.ts`) is JSON: canvas, safe zone, fonts,
  sources, tracks of clips, sound cues. `src/validate.ts` refuses it
  with the clip, the property and what is allowed.
- A component (`src/component.ts`) is `meta` + `props` + `render`.
  `render(props, ctx)` returns plain nodes (`src/node.ts`) for one
  frame. `ctx.frame` is local to the clip. It is a pure function: no
  clock, no unseeded random, no network, no reading the DOM.
- The page (`src/runtime.ts`, bundled by esbuild in `src/page.ts`)
  calls `render` for every clip alive at a frame, builds the elements
  and waits for fonts and images. `src/renderer.ts` captures it with
  Chromium; `src/render.ts` encodes with FFmpeg and mixes the sound.
- `src/catalogue.ts` writes the pack files from `meta`, `props` and
  the worked example. The example must itself validate.

## Steps

1. Write `src/components/<name>.ts`. Declare properties with `p.*`
   from `src/props.ts`: name, description, limits and default are
   what the validator and the catalogue both read. Give every number a
   `min` and `max`; unbounded numbers are how bad frames happen.
2. Give `meta`: `id`, `family`, `purpose`, `notFor`, `languages`, and
   one `example` (clip `from`/`to` and `props`). Add the family's
   title to `FAMILY_TITLES` in `src/catalogue.ts`.
3. Add refusals in `check(props, env)` for anything a writer can get
   wrong that the limits cannot say (an animation longer than the clip,
   Arabic used in a way that breaks it). Reasons are sentences naming
   the property.
4. Register it in `src/registry.ts`. A component not registered is not
   in the catalogue.
5. Add cases to `tests/cases.ts`, one per language and variant. The
   rendered tests then prove, for each case: an element in every frame
   of the clip; text inside the safe zone once at rest; measured
   contrast of 4.5 or more behind the text; the same frame twice
   byte-identical. Add unit tests in `tests/scene.test.ts` for the frame
   mathematics (they need no browser) and refusals in
   `tests/validate.test.ts`.
6. Run `UPDATE_REFERENCES=1 pnpm --filter @payroll/marketing-studio
   test` only if the test piece should change, look at the frames, and
   commit the reference file. Then `npm run gen` and commit the
   regenerated `skills/motion-design/studio-catalogue*.md`.
7. A new family file also needs a link in the `motion-design`
   `SKILL.md` router (the validator names it). The router is at its
   150-line limit: shorten an entry to make room.
8. `npm run check` and the rendered tests must pass.

## Plugging in a canvas, SVG or WebGL drawing

A component may return a node with `tag: 'canvas'`, a `size`, and a
`draw(canvas)` function (see `src/components/glow.ts`). The page
attaches the element, then calls `draw` once for that frame. `draw`
must be a pure function of what the component closed over (the
frame, the props): no clock, no `Math.random`, no state kept between
frames, because every frame is a fresh page build. A WebGL or shader
clip does the same with `canvas.getContext('webgl')`: create the
program inside `draw`, set the time uniform from the closed-over
frame, draw, and let the context go. Seed any noise from the props.
Keep scene-sized buffers modest (`size`) and blend with
`mixBlendMode` (`screen`, `plus-lighter`, `multiply`). For SVG, build
`div`/`span`/`img` nodes with `style`; raw SVG is not yet a node
kind: add one in `node.ts` and `runtime.ts` (`build`) and test it
as `glow` is tested in `tests/features.test.ts`.

## Pictures with alpha, and capture settings

- A source of kind `sequence` (numbered PNG files, pattern
  `frames/%05d.png`) or `footage` with `alpha: true` (WebM VP9 with
  alpha, MOV ProRes 4444) is extracted to PNG frames and placed with
  the `overlay` component, over or under type by `layer`. A 3D or
  particle render handed over as an image sequence with alpha works
  as is.
- The composition's `render` block sets `blurSamples`, `shutter` and
  `scale`. Blur renders sub-frames at fractional frame numbers, so a
  component must be smooth in a fractional `ctx.frame` (every
  component here is) and average them with FFmpeg. Cost is linear in
  `blurSamples`. Supersampling (`scale: 2`) changed text by 0.04 of
  255 on average: not worth four times the time.
- Fractional frames mean: never index arrays by `ctx.frame` without
  flooring, and never assume it is a whole number.

## What round 2 taught

- An invariant that passes while the frame fails the eye is a wrong
  invariant. Round 1 measured contrast in a flat band over a gradient
  and over the text's box, passed, and shipped white text across a
  brick roofline. Measure behind the text's own ink (the pixels the
  text changed), on the rendered frame, in its entry and at rest, over
  a bright, a dark and a busy real photograph (`tests/fixtures`,
  `tests/contrast.test.ts`). Then look.
- Every family worker looks at full-size frames of real pictures
  before reporting: crop a frame at full size, read it, and say what is
  cheap. A contact sheet hides exactly the faults that matter.
- A component that sits on a picture carries its own protection (the
  soft plate of `src/scrim.ts`, via `plateFor`), sized to its own
  block, so the protection follows the text. Provide `band(props,
  env)` so the renderer can measure the picture behind it and the
  validator can keep clips clear of each other (48 px).
- Anything that changes on whole frames (a number, a word, a page)
  must use `Math.round(ctx.frame)`, never the fractional frame: motion
  blur samples fractional frames and would average two values.
- Do not change a registered component's id or property names: the
  catalogue, compositions and tests of other families depend on them.
  Add properties with defaults instead. Do not change `Ctx`, `StudioNode`
  or `ComponentDef` incompatibly. Do not add a flat band or a
  full-width bar behind text.

## Rules that cost the pilot time

- Arabic: never split a word, never add letter-spacing, direction
  `rtl`, enter from the reading start. `textkit.ts` does this; use it.
- Use `fitPx` and `clampY` so text stays in the safe zone. The font's
  own box is taller than its line: `INK_SLACK`.
- Layers that must not move at rest have no per-frame randomness; any
  jitter is derived from the props (seed it).
- Anything that depends on the picture behind (a scrim, a colour pick)
  is measured before the render: give the component an `analyse`
  function and read `ctx.derived`, as `picture.ts` does.
- Fonts load explicitly; `prepare` reads each font's cmap and refuses
  text whose characters have no glyph, so nothing falls back.
- Components never fetch. Footage arrives as extracted frames; read
  them with `sourceUrl` in `picturekit.ts`.
- Keep lines at 80, files near 300 lines, functions near 30.
- Do not add GSAP, Remotion or anything that is not MIT, Apache-2.0,
  BSD or ISC; report what you wanted it for.

## Why the page renderer, not HyperFrames

HyperFrames 0.10.15 (Apache-2.0) was tried for the 40 minutes the brief
allows. It installed, scaffolded and rendered a 10 s sample headless in
this container (16 s, MP4; MOV and WebM with alpha are offered), so the
route is real. Not chosen: (1) its timeline contract is GSAP (the
scaffold loads GSAP from a CDN; the licence is not on the approved
list), or a seek event for canvas and 3D runtimes, which would leave
the studio writing the same page runtime anyway; (2) it captured in
"screenshot" mode (BeginFrame unavailable here) with a second browser
driver (`puppeteer-core`) and about two dozen dependencies, version
0.10 and moving; (3) the studio's own components need exact frame
determinism and measured layout (ink boxes, contrast), which a page we
own gives directly. The interface `MarketingStudioRenderer` keeps the
choice open: an implementation on HyperFrames needs `capture`, `ink`,
`background`, `census` and `ratio`.
