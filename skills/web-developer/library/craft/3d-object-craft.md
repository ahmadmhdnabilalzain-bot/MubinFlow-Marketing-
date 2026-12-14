# Object craft: lathe, tube, extrude, bevel, clearcoat

Verified: 2026-12-14

When you need X, read from the line of Y: pick the object type under
"Minimal code", then read "Rules".

## Technique

Build props from rounded, bevelled geometry so edges catch light. Three
hero objects in `lab/craft-3d/src/lib/objects.js`: a bevelled book, a
device with a lit screen, and a stamp with a wax seal. Demo:
`03-objects`.

## Who uses it

Stripe Press shows books as lit 3D objects on dark [showcase-study].
Lusion's tiles are rounded lacquer and satin forms, never raw boxes
[S39216].

## Minimal code

Rounded slab (cards, covers, devices):

```js
import { RoundedBoxGeometry } from '@add/geometries/RoundedBoxGeometry.js';
const slab = (w, h, d, r) =>
  new RoundedBoxGeometry(w, h, d, 6, Math.min(r, d / 2 - 1e-3));
```

Lathe over a filleted profile (pucks, handles, bottles):

```js
const pts = [[0, 0], [0.8, 0], [0.9, 0.08], [0.9, 0.2], [0.86, 0.26],
  [0.3, 0.32], [0.2, 0.9], [0.38, 1.55], [0, 1.82]];
new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), 96);
```

Extrude an SVG path with a real bevel (emblems, logos):

```js
const svg = `<svg xmlns="http://www.w3.org/2000/svg">
  <path d="${d}"/></svg>`;
const shapes = new SVGLoader().parse(svg).paths
  .flatMap((p) => SVGLoader.createShapes(p));
// k = size / path extent. Depth and bevel are in SVG units, so divide
// the scene-unit values by k, or the emblem scales to a flat sheet.
const g = new ExtrudeGeometry(shapes, { depth: depth / k,
  bevelEnabled: true, bevelThickness: bevel / k, bevelSize: bevel / k,
  bevelSegments: 4, curveSegments: 24 });
g.rotateX(Math.PI); // SVG y points down; scale(1,-1) flips winding
g.scale(k, k, k);   // then centre it and set its depth in scene units
```

Tube (ribbon bookmark, cable, strap):

```js
new TubeGeometry(new CatmullRomCurve3(points), 96, 0.018, 16);
mesh.scale.z = 0.35; // flatten a round tube into a ribbon
```

Screen on a rounded body: `ShapeGeometry` of a rounded rectangle with
UVs rewritten to 0..1 (`roundedPlane` in `shapes.js`), so the glass
follows the corners.

## Rules

- No `MeshBasicMaterial` on a lit prop. Basic ignores light and
  environment. A screen is an emitter: use `MeshStandardMaterial` with
  `color: '#000'`, `emissive: '#fff'`, `emissiveMap: texture`, so
  glass reflections still land on it.
- Bevel everything a viewer sees: slab radius 0.03 to 0.13 in a
  1-unit-wide object; extrude bevel 0.02 to 0.025 [judgment].
- Emblems are foil, not the cover paint: `m.foil` (gold, metalness 1,
  roughness 0.3, envMapIntensity 3, faint warm emissive) standing
  0.02 to 0.05 proud with a 0.01 to 0.018 bevel. A flat mid-grey
  `satin` star reads as unlit [judgment].
- Ground each object: `position.y -= new Box3().setFromObject(o)
  .min.y` after `updateMatrixWorld(true)`. A stale matrix floats it.
- Keep a tube's last point at floor height, or `ground()` lifts the
  whole group onto the tube.
- Use clearcoat for lacquer and paint (0.5 to 0.8) rather than
  lowering roughness on a flat paint.
- Triangle budget: the three-object scene is about 44,000 triangles.

## Failure it prevents

Boxes and planes with printed faces; unlit cards with no shape; star
or emblem rendered inside-out (negative scale flips winding, rotate
instead); a blank emboss because the emblem uses the cover colour;
a grey, flickering emblem because depth and bevel stayed in SVG units
and the scaled star sits coplanar with the cover.

## Phone version

Same geometry. Lower `RoundedBoxGeometry` segments to 4 and lathe
radial segments to 48 on the low tier [judgment].

## Sources

[S39212] three.js r187 geometries and SVGLoader. [S39216] Lusion.
The Stripe Press note comes from the pack's showcase study
(`library/bar/showcase-study.md`), not from a capture.
