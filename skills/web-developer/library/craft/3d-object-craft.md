# Object craft: finish a supplied model

Verified: 2026-12-23

When you need X, read from the line of Y: "Rules" is how to light and
ground a model you were given.

## Objects are never drawn in code

A thing a visitor would name (an object, a building, a plant, a person,
a place) is a generated picture or film, the client's own picture, or a
3D model that is generated, scanned or supplied. Do not build one from
boxes, spheres, lathes, tubes or extrusions. Ask the picture seat for
it. The client's own mark may be extruded from its SVG file.

## Technique

Load the supplied glTF, give it a lit environment, and ground it.

## Who uses it

Stripe Press shows books as lit 3D objects on dark [showcase-study].
Lusion's tiles are rounded lacquer and satin forms [S39216].

## Rules

- No `MeshBasicMaterial` on a lit prop. Basic ignores light and
  environment. A screen is an emitter: use `MeshStandardMaterial` with
  `color: '#000'`, `emissive: '#fff'`, `emissiveMap: texture`, so
  glass reflections still land on it.
- Ground each object: `position.y -= new Box3().setFromObject(o)
  .min.y` after `updateMatrixWorld(true)`. A stale matrix floats it.
- Use clearcoat for lacquer and paint (0.5 to 0.8) rather than
  lowering roughness on a flat paint.
- Emblems from the client's SVG: give the extrusion a bevel and a foil
  material, or it reads as flat [judgment].

## Failure it prevents

Unlit cards with no shape; a model that floats; a flat, grey emblem.

## Phone version

The same model. Ship a smaller texture set on the low tier [judgment].

## Sources

[S39212] three.js r187 geometries and SVGLoader. [S39216] Lusion.
The Stripe Press note comes from the pack's showcase study
(`library/bar/showcase-study.md`), not from a capture.
