# Layer stack

An effect layer stack for the web: layers of an image, a video, text or
a flat colour are laid bottom to top over one canvas, each with a blend
mode, opacity, sizing, an optional mask and its own effect passes. It is
the base the effect units (blur and glow, distortion, colour and the
rest) plug into. Closes capability T21 of the web-a map.

## Use

```ts
import { mountStack } from "@payroll/marketing-layer-stack";

const m = mountStack(canvas, {
  width: 1280, height: 720,
  layers: [
    { id: "photo", source: { kind: "image", image: loadedImage } },
    { id: "glow", source: { kind: "solid", colour: "#ff7a1a" },
      blend: "screen", opacity: 0.85,
      mask: { source: { kind: "image", image: spot },
        sizing: { fit: "none", scale: 2.6, offset: [0.18, -0.12] } } },
    { id: "title", source: { kind: "text", text: "دبي", size: 150 },
      sizing: { fit: "none" },
      effects: [{ id: "blur", params: { radius: 28 } }] },
  ],
});
m.draw(0);        // one frame; m.play() runs every frame (video)
m.mode;           // "webgl", "still" or "refused"
m.reason;         // why it is not "webgl" (null when it is)
```

- **Layers** run bottom (first) to top (last). A layer can be hidden
  with `visible: false`.
- **Blend modes**: normal, multiply, screen, overlay, darken, lighten,
  color-dodge, color-burn, hard-light, soft-light, difference,
  exclusion, add. The W3C formulas, with alpha, as plain code
  (`composite`) and as the shader; the tests hold the two together.
- **Sizing**: `fit` (cover, contain, fill, none), `scale`, `offset` (a
  fraction of the canvas) and `rotation` (degrees), for a layer and for
  its mask separately.
- **Masks**: another source read by alpha or by luma, optionally
  inverted.
- **Effects**: per layer, run in order. Each pass reads one buffer and
  writes the other of a ping-pong pair; the layer's result is then
  blended into a running composite held in a second pair. Four buffers
  serve any stack.
- **Fallback**: without WebGL2 (or when a shader fails) the same layers
  are drawn once on a 2D canvas with blend, opacity and mask; effects
  are left out and the reason says so. A canvas that already went to
  WebGL is replaced (`mounted.canvas` is the one to show).
- **Limits** refuse with a reason and draw nothing: 16 layers, 8
  effects per layer, 64 passes in all, sides 1 to 4096, hex colours
  only, params inside their range.

## Adding an effect (the one interface)

```ts
import { registerEffect } from "@payroll/marketing-layer-stack";

registerEffect({
  id: "red-blue-swap", label: "Swap red and blue", params: [],
  passes: 1,                                   // up to 8 full passes
  glsl: `vec4 fx(vec4 c, vec2 uv) { return vec4(c.b, c.g, c.r, c.a); }`,
});
```

`fx(c, uv)` gets the layer's colour so far and returns the new one. It
may call `px(vec2)` for another point and read `u_res`, `u_time`,
`u_pass` and `u_<param>` (float, vec3 for a colour, vec2). Params are
`float` (with min and max), `colour` (hex) or `vec2`.

## Check

```
pnpm --filter @payroll/marketing-layer-stack test
pnpm --filter @payroll/marketing-layer-stack typecheck
pnpm --filter @payroll/marketing-layer-stack live   # the proof frames
```

The browser tests and the live run need Chromium (`CHROMIUM_PATH`, or
`/opt/pw-browsers/chromium`); without it the browser tests skip.
