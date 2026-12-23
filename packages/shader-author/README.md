# @payroll/marketing-shader-author

Turns a maker's brief into custom GLSL ES 3.00 background shaders:
one pass or several, the maker's sliders kept, and nothing accepted
that fails to compile, is blank, does not move, jumps at the loop seam
or is too heavy. The model sits behind a port, so the same path runs on
the session's model today and on a recorded stand-in in tests.

## The path

```
brief -> buildPrompt -> ShaderModel (port) -> parseReply
      -> checkPasses (static) -> assemble -> Checker (browser) -> judge
```

On a refusal the reasons go back to the model for one more try
(`maxAttempts`, default 2); after that the result is `ok: false` and
no passes are returned. The code never calls a picture good: accepted
means compiled, moving, not blank, looping and light enough.

```ts
import { authorShader, recordedModel }
  from "@payroll/marketing-shader-author";

const result = await authorShader(brief, model, { checker });
// result.ok, result.passes (full GLSL), result.attempts (each refusal)
```

## The contract the model writes to

The model writes only the body of `vec3 shade(vec2 p)` plus helpers,
in up to three ```` ```glsl ```` blocks (first line `// pass: name`).
The host adds `#version 300 es`, precision, the uniforms, the helpers
(`hs vn fbm rot lp ramp`) and `main`:

- `u_a` the loop angle over the 12 s loop (use it only in whole-number
  `sin`, `cos` or `lp`, so the last frame meets the first), `u_res`,
  `u_i`, and the five-colour palette through `ramp(t)`.
- One `u_<key>` float for each slider in the brief. A shader that never
  reads one of them is refused (`control-dropped`).
- From the second pass on, `prev(uv)` reads the pass before it; each
  pass but the last is drawn to a texture, the last to the canvas.

## What is refused, and where

- no-code, too-many-passes, too-long (parse and static): no shader, over
  3 passes, a body over 6000 characters.
- forbidden (static): `#version`, own uniforms or `main`, `discard`,
  samplers, GLSL ES 1.00 words, uniforms that were not given.
- control-dropped (static): a slider asked for is never read.
- unbounded-loop, heavy-static (static): `while`, a loop without literal
  bounds or over 64 steps, over 400 weighted noise reads a pixel.
- compile (browser): the log, with line numbers moved onto the model's
  own lines.
- blank, static, no-loop (browser): a flat picture, nothing moving, a
  jump at the seam of the loop.
- heavy-measured (browser): a frame over 250 ms at 320x180 on software
  WebGL2.

The static cost count cannot see a loop hidden in a helper that is
called many times; the measured frame time is the second line for that.
The 250 ms limit is for software rendering and is deliberately far
above what a phone's graphics chip needs for the same shader.

## The stand-in

`recordedModel(table)` answers by brief id and attempt number from
replies written in advance (`recordings/replies.ts`). It tests the
path, never the model's taste. The mashrabiya brief's first recorded
reply is a flat colour on purpose, to show the render check refusing
it and the second try being taken.

## Run

- `pnpm --filter @payroll/marketing-shader-author test` (the browser
  tests skip if no Chromium is found at `/opt/pw-browsers/chromium` or
  `$CHROMIUM_PATH`).
- `... live` runs the three briefs end to end, films each as a 12 s
  loop and writes `docs/verification/cap-shader-author.txt`.

## Licence

CC0, see LICENCE.md. The work is original; no shader code from any
other product is in it.
