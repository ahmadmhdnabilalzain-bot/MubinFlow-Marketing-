# lottie-kit

Writes Lottie JSON from code: shapes, keyframes with easing, trim path,
fills, strokes, group transforms, and text outlines from vector-kit.
Closes capability T32 of the video-b map. Plain TypeScript, no runtime
dependency.

```ts
import { loader, successTick, validate, weight }
  from "@payroll/marketing-lottie-kit";

const file = loader();           // 200 x 200, 30 fps, 60 frames, loops
validate(file);                  // [] when the file is well formed
weight(file);                    // bytes of the shipped JSON
```

- `move([{ t, v, ease }...])` is an animated property; `still(v)` a fixed one.
  Easing is stored as the bezier handles Lottie keys carry.
- `group`, `path`, `rect`, `ellipse`, `fill`, `stroke`, `trim` are the
  drawing parts; `animation` and `shapeLayer` build the file.
- `outlineShape(name, outline, hex)` takes a vector-kit `Outline` (its
  `d` path string) and returns a filled group; arcs are refused in words.
- `validate` is a structural check written for this package (required
  fields, key order, easing present, path lengths). It is not the
  official JSON Schema; a schema validator can replace it later.

`pnpm --filter @payroll/marketing-lottie-kit live` writes the loader, the
tick and an Arabic word under `lab/cap-map/video-b/cm-vb-lottie-out/`.
