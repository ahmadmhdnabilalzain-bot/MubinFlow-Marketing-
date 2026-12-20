# depth-relight

Gives a flat photo depth: a depth map from a model, parallax that follows
the pointer, point and window light, and shadows cast from the relief. A
second path lights a flat layer (a badge, a cut-out, a logo) from its own
luma or alpha. Original code; it copies no rival's shader or look.

## Parts

- `depth.ts`: the depth port. `estimateDepth` checks the answer, scales
  it to 0..1 (1 is near) and fits the photo; `standInDepth` is the
  recorded stand-in.
- `depth-fal.ts`: the real model, nano_banana_3 `dense-perception`, task
  `metric_depth`, planned and priced by `planFalOp`, sent by the sender
  you give.
- `parallax.ts`: `parallaxUv`, `renderParallax`; 16 layers, near to far.
- `shade.ts`: normals, point light, window panes, and `shadowMap`, which
  marches the depth map toward the light.
- `scene.ts`: `renderScene`, the whole effect on the CPU (the reference).
- `flat.ts`: `lightFlatLayer`, 2D lighting from luma or alpha.
- `shader.ts`, `mount.ts`: the same effect as one WebGL2 shader;
  `mountRelight` and `trackPointer`.

## Use

```ts
const got = await estimateDepth(photo, falDepthModel({ imageUrl,
  send: (op) => runFalOp(ctx, op), decode }));
if (!got.ok) throw new Error(got.message);
const live = mountRelight(canvas, photo, got.depth,
  { lights: [{ kind: "point", x: 0.1, y: 0.3, z: 0.2,
    colour: [1, 0.93, 0.8], intensity: 1, radius: 0.55 }] });
trackPointer(canvas, live);
```

`planDepthOp` prices the call and sends nothing. The model answers a
picture; `decode` turns its file into numbers, and `estimateDepth`'s
`invert` flips a far-is-bright answer.

## Behaviour

- No WebGL2: the photo is drawn as it is (`mode: "still"`).
- Reduced motion: `trackPointer` does nothing.
- Up to three lights in the shader; the CPU reference takes any number.
- Depth map and photo share one pixel size (`estimateDepth` fits it).

## Checks

- `pnpm --filter @payroll/marketing-depth-relight test`: the port, the
  fal plan, parallax, light, shadows and flat layers in node; the shader
  against the CPU reference, the pointer and the fallback in Chromium.
- `pnpm --filter @payroll/marketing-depth-relight live`: the live run
  (one fal call, about USD 0.06); outputs under
  `lab/cap-map/web-a/cap-depth-relight/`.
