# sdf-solids

Seven raymarched 3D solids and five materials, drawn in one WebGL2
fragment shader over a page picture: sphere, torus, gem, blob, star,
chain link and ribbon strip; clay, lacquer, metal, glass and matcap.
Glass refracts the page behind it (with a little dispersion). Twist,
bend and taper deform any shape. Licence: CC0 (see `LICENCE.md`).

## Use

```ts
import { budgetSize, solidRenderer } from "@payroll/marketing-sdf-solids";

const size = budgetSize(cssWidth, cssHeight, devicePixelRatio, 1.5);
canvas.width = size.width; canvas.height = size.height;
const r = solidRenderer(canvas.getContext("webgl2")!);
r.setBackdrop(pageCanvasOrImage);        // what the glass refracts
r.draw(seconds, { shape: "gem", material: "glass", twist: 1 });
```

`solidDefaults()`, `solidNormalise(raw)` and `SOLID_CONTROLS` give the
settings in the shader library's control shape (choice, colour, range,
toggle): `shape`, `material`, `colour0..4`, `size`, `spin`, `tilt`,
`twist`, `bend`, `taper`, `light`, `ior`, `dispersion`, `steps`,
`maxDpr`, `transparent`. Unknown keys and wrong types throw; numbers
are clamped.

- `transparent: true` writes premultiplied alpha, empty outside the
  solid, so a canvas can sit over the live page.
- `setMatcap(image)` paints a `matcap` solid from a picture; with none
  it paints from the five palette colours.
- Programs are built per shape and material pair, once, then kept.

## Phone budget

Two caps (`src/budget.ts`): at most 600 000 rendered pixels
(`budgetSize` lowers the ratio on a dense screen) and at most 48 march
steps a pixel (`steps`, default 48, down to 16). The debug view paints
steps a pixel, so the cost of a shape is measured, not guessed.

## Checks

- `pnpm --filter @payroll/marketing-sdf-solids test`: settings, budget
  and assembled GLSL (node); every shape and material compiles and
  draws, silhouettes, material behaviour, refraction, twist, bend,
  taper and march steps (headless Chromium, software WebGL2).
- `pnpm --filter @payroll/marketing-sdf-solids live`: seven shapes in
  four materials (and the matcap row) over a landing page, one phone
  frame each, with the budget measured, under `lab/cap-map/web-a`.

Not yet registered in library-mcp; that waits for the lead.
