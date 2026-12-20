# Distortion and feedback

Six distortions that plug into the layer stack, and a feedback engine
with a pointer brush and a light trail. Closes capability T23 of the
web-a map (liquify, shatter, stretch, polar, swirl, flow, feedback,
light trail).

## The six distortions

```ts
import { mountStack, ensureBuiltins } from "@payroll/marketing-layer-stack";
import { registerDistort } from "@payroll/marketing-fx-distort";

ensureBuiltins();
registerDistort();          // distort-liquify, -swirl, -polar, -stretch,
                            // -flow, -shatter; safe to call twice
mountStack(canvas, { width: 1280, height: 720, layers: [
  { id: "photo", source: { kind: "image", image },
    effects: [{ id: "distort-swirl",
      params: { centre: [0.7, 0.5], radius: 0.55, strength: 7 } }] }] });
```

- **distort-liquify**: a slow two-octave wobble. Params: amount, scale,
  speed.
- **distort-swirl**: turns the picture about a point, most at the
  centre. Params: centre, radius, strength.
- **distort-polar**: the picture as a ring, or a ring as a picture.
  Params: centre, amount, unwrap.
- **distort-stretch**: magnifies a band along an axis. Params: centre,
  angle, amount, width.
- **distort-flow**: reads along a divergence-free flow, smeared.
  Params: amount, scale, speed, smear.
- **distort-shatter**: jittered shards fly out, turn and dim; cracks
  show what is below. Params: centre, cells, amount, spin, shade.

Every effect is a formula in plain code (`maths.ts`, `shatter.ts`) and
the same formula as a shader (`glsl.ts`); the browser tests hold the
two together pixel by pixel. Time moves liquify and flow (`u_time`).
Values outside a param's range are refused by the stack with a reason.

## Feedback and the light trail

A stack effect never sees the last frame, so feedback has its own
engine. Each frame the last frame is zoomed, turned, drifted, dimmed
and hue-shifted; then the source (`inject`) and the pointer brush are
added with a screen blend. A screen blend of values in 0 to 1 stays in
0 to 1, so the loop cannot blow up (tested over 60 frames at the
harshest settings).

```ts
import { mountFeedback, LIGHT_TRAIL } from "@payroll/marketing-fx-distort";

const fb = mountFeedback(canvas, { width: 960, height: 540,
  source: photo, params: { decay: 0.93, zoom: 1.015, rotate: 1.2 } });
fb.step([{ x0, y0, x1, y1 }]);   // segments the pointer drew this frame
// uv, v up; at most 8 a frame. fb.mode is "webgl", "cpu" or "refused".
```

`LIGHT_TRAIL` is a preset: nothing enters the loop from the source,
the source stays beneath (`base` 1), and what the pointer draws lingers
and fades, its colour turning a little each frame (`shift`).

- **GPU**: two half-float buffers swap each frame (needs WebGL2 and
  `EXT_color_buffer_float`).
- **No GPU**: the same loop runs in plain code (`FeedbackSim`) on a 2D
  canvas; `fb.mode` is `cpu` and `fb.reason` says why. Slower, the same
  picture (tested to within 2.5 of 255 on average).
- **Limits** refuse with a reason and draw nothing: sides 1 to 2048,
  every setting inside its range, a hex colour, at most 8 segments.

## Check

```
pnpm --filter @payroll/marketing-fx-distort test
pnpm --filter @payroll/marketing-fx-distort typecheck
pnpm --filter @payroll/marketing-fx-distort live   # the proof run
```

The browser tests and the live run need Chromium (`CHROMIUM_PATH`, or
`/opt/pw-browsers/chromium`); without it the browser tests skip. The
live run also needs `ffmpeg` for the clip.
