# Adding to a family

For a worker who builds a family of effects: type in motion, joins,
camera, picture, finish, graphics and data, brand. Read
`src/components/headline.ts`, `src/families/type-in-motion/` and the
three pattern kinds (`families/joins/dissolve.ts`,
`families/camera/push.ts`, `families/finish/vignette.ts`) first.

## How the studio works, in one minute

- A composition (`src/schema.ts`) is JSON: canvas, safe zone, fonts,
  sources, tracks of clips (each track has a camera `depth` and may be
  `fixed`), joins, camera moves, finish steps, sound cues.
  `src/validate.ts` refuses it with the clip, the property and what is
  allowed.
- Four kinds of thing are built, each a pure function of its
  properties and a frame number that may be fractional (motion blur
  samples between frames):
  - a **component** (`src/component.ts`): `render(props, ctx)` returns
    plain nodes (`src/node.ts`) for one clip;
  - a **join** (`src/join.ts`): a transition between two clips over a
    window, `apply(props, progress, env)` returns a box effect for
    each clip and optional nodes drawn above both;
  - a **camera move** (`src/camera.ts`): `at(props, progress, env)`
    returns a camera state; tracks are moved by their depth;
  - a **finish step** (`src/finish.ts`): `apply(image, props, env)` on
    the finished frame, in Node, in linear light.
- The page (`src/runtime.ts`, bundled by esbuild in `src/page.ts`)
  builds the elements; `src/renderer.ts` captures with Chromium and runs
  the finish chain; `src/render.ts` encodes with FFmpeg.
- A **box effect** (`src/box.ts`) is data, `{ style?, filters? }`:
  CSS on the clip's box (the `div` the page makes per clip) and SVG
  filter primitives (`{ name, attrs }`) the page chains into one
  filter. They combine in a fixed order: the camera, then the joins in
  the order the composition lists them. `transform` strings are written
  in that order, `opacity` multiplies, other keys take the last value.
- `npm run gen` writes the generated skill `skills/studio-catalogue/`
  from each kind's `meta`, `props` and worked example. The example must
  itself validate.

## Where each file goes

A family is a folder, `src/families/<id>/`, and nothing else:

- `index.ts` exports `family`: `id`, `title`, `components`, `cases`,
  `joins`, `moves`, `finishes` (lists; any may be empty). Import your
  kinds there.
- `cases.ts`: rendered cases of your components (see `Case` in
  `src/family.ts`).
- one file per component, join, move or finish kind, in the same
  folder. Existing components stay in `src/components/`; new ones of a
  family live in its folder.
- tests in `tests/families/<id>/`.

Look kinds up by an id that comes from a composition only with
`componentOf`, `joinOf`, `moveOf` and `finishOf` (own keys only, so
"toString" is unknown, not a crash).

Never touch: `src/families/index.ts`, `src/registry.ts`,
`src/runtime.ts`, `src/schema.ts`, `src/validate.ts`,
`src/validate-scene.ts`, `src/scene.ts`, `src/scenefx.ts`,
`src/renderer.ts`, another family's folder. If a kind needs something
there, stop and report it to the lead.

## Steps: a component

1. Write `src/families/<id>/<name>.ts` with `defineComponent`. Declare
   properties with `p.*` from `src/props.ts`: name, description,
   limits and default are what the validator and the catalogue both
   read. Give every number a `min` and `max`.
2. Give `meta`: `id`, `family` (your folder id), `purpose`, `notFor`,
   `languages`, one `example` (clip `from`/`to` and `props`).
3. Add refusals in `check(props, env)` for anything the limits cannot
   say. Reasons are sentences naming the property.
4. List it in your `index.ts` (`components`) and add cases to
   `cases.ts`, one per language and variant. `tests/rendered.test.ts`
   then proves each: an element in every frame, text inside the safe
   zone once at rest, contrast of 4.5 or more behind the text, the same
   frame twice byte-identical. Unit tests of the frame mathematics go in
   `tests/families/<id>/`; they need no browser.
5. `tests/references/test-piece.json` must not change: run
   `UPDATE_REFERENCES=1 pnpm --filter @payroll/marketing-studio test`
   only if the test piece itself was meant to change, look at the
   frames, and commit the file.
6. `npm run gen` and commit the regenerated `skills/studio-catalogue/`.
7. `npm run check` and the rendered tests must pass.

## Steps: a join

1. `defineJoin` from `src/join.ts`. `meta` has `id`, `family`,
   `purpose`, `notFor` and `example` `{ at, frames, props }`.
2. `apply(props, progress, env)` returns `{ out, in, over? }`:
   `out` and `in` are box effects for the clip that leaves and the clip
   that arrives; `over` is a list of nodes drawn above both for the
   window (a flash, a matte). `progress` runs 0 to 1 across the window
   (`at` to `at + frames - 1`) and may be fractional. Outside the window a
   clip is held at progress 0 (the one that enters) or 1 (the one that
   leaves), so an entering clip never shows early and a leaving one never
   comes back.
3. The window is validated for you: both clips must be alive across it,
   and the refusal names the clip and the frames to add. Add `check` for
   anything else.
4. List it under `joins` in `index.ts`; tests go in
   `tests/families/<id>/`: the mathematics (start, end, monotone,
   smooth at fractional progress) and one rendered frame from the middle
   of the window. Look at the frame before you report.

## Steps: a camera move

1. `defineMove` from `src/camera.ts`. `at(props, progress, env)`
   returns `x`, `y` (pixels at depth 1), `zoom` (1 is none), `roll`
   (degrees) and optionally `focus` and `aperture`. A move acts only
   inside its own window; overlapping moves add `x`, `y` and `roll`,
   multiply `zoom`, and take `focus` and `aperture` from the last
   listed move that sets them. If the move should hold after it arrives,
   build the hold into `at` (as `push` does with `travel`).
2. For a clip on a track of depth `d` the page shifts by `-x/d, -y/d`,
   scales by `1 + (zoom - 1)/d`, rolls, and blurs by
   `aperture * |1/d - 1/focus|` pixels. A `fixed` track is never moved.
   When it blurs, the box is overscanned by three blur radii a side,
   because a filter draws in transparent pixels at the box's edge.
3. A moved track shows its own edge when the shift is larger than the
   picture's margin. Say so in the move's `check` where it can be told
   from the properties, and write in `notFor` what it cannot cover.
4. List it under `moves`; test the state at the start, at the end, at a
   fractional progress and after the travel, and render one frame.

## Steps: a finish kind

1. `defineFinish` from `src/finish.ts`. `apply(image, props, env)`
   gets a `FinishImage`: RGBA, linear light, floats 0 to 1, row by row.
   It may change the image in place and return it; it keeps no state.
   `env` holds the frame number, the canvas and a seed derived from the
   step's id: noise comes from the seed and the frame number, never
   from `Math.random` or a clock.
2. Pure TypeScript, no GPU, no new dependency: the same numbers on every
   machine. The chain is decoded once and encoded once per frame
   (`src/pngcodec.ts`, `src/finishrun.ts`), about 0.2 s at 1080 by 1920
   plus your own step, so keep a step to a few passes over the pixels.
3. Test the mathematics on small flat or gradient images, and render a
   frame: the step must show in `capture()` as it shows in the file.

## SVG nodes

A component may return nodes with `tag` `svg`, `g`, `path`, `rect`,
`circle`, `line`, `defs`, `linearGradient`, `radialGradient`, `stop`,
`mask` or `clipPath`, and an `attrs` record (`d`, `viewBox`, `fill`,
`offset`, `stop-color`, `clip-path`). The page builds them in the SVG
namespace; `style` and `children` work as for other nodes. Ids you use
for gradients and masks (`url(#id)`) must be unique inside the frame:
derive them from the clip id. `tests/svg-nodes.test.ts` is the pattern.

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
`mixBlendMode` (`screen`, `plus-lighter`, `multiply`). For SVG,
return SVG nodes (below).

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
- A component no longer lays its own plate on a picture (`LEDGER.md`
  4ai withdraws the floating plate of round 2): read 4ai for what
  protects type instead, and do not add a plate or a local blur.
  Provide `band(props, env)` so the renderer can measure the picture
  behind the text and the validator can keep clips clear of each other
  (48 px).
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
