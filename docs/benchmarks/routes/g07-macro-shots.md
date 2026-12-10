# G07. Macro product, food and jewellery shots

Dated 2026-12-10. Free reads only; nothing was generated.

## Route

- Tool and model: Seedance 2.5 from a plate (`start_image` plus
  image references) for the pour, pull, steam or glint; Kling 4.0 or
  Hailuo 2.3 as a physics second opinion; for jewellery, a 3D route
  as a fallback (below).
- Settings: 5 s, 720p, 9:16; short clips, one motion each.
- Inputs from the client: sharp macro photographs on a neutral ground
  from three angles; for jewellery, a turntable photo set or the CAD
  file; stone count and setting noted in the brief.
- Steps:
  1. Generate the motion from the plate; reviewer checks physics
     (liquid, cheese, steam) and fidelity (stone count, setting).
  2. Jewellery: if the generated stone count or setting is wrong,
     build the piece in 3D from the CAD file or from 4 photographs
     (Hyper3D Rodin Gen-2.5 or Tripo H3.1 multiview, both in the
     Higgsfield catalogue), then render it in Blender Cycles, which
     supports gem dispersion in 5.3 (`skills/blender`).
  3. Composite the real plate where the product is read.

## Evidence

- Catalogue read: Seedance 2.5 reference roles; multiview-to-3D
  models for 2 to 5 views (Higgsfield model list, 2026-12-10).
- Blender 5.3 dispersion in glass or gems: our pack
  `skills/blender/render-engines-and-cost.md`.
- No dated sample of jewellery with exact stone count held was found.

## Viewed samples

Viewed 2026-12-10 through the Gemini relay (flash model, low resolution); the
viewer did not show upload dates.

- Link:
  https://www.youtube.com/watch?v=sMADC2DYY_E
  What it shows: 12 min comparison of Seedance 2.5 and Kling 4.0 on the same
  prompts.
  Meets the bar: No. It holds no macro food or jewellery shot. Both models show
  geometry morphing, clipping and duplicated objects; Seedance 2.5 was near
  client quality only on basic product shots (09:44 to 10:01).

## Verdict: No route yet

What would close it, or the limit: A viewed sample of a macro pour, cheese pull
or gem close-up with the stone count held; failing that, a viewed 3D gem render.

## Cost per piece (2026-12-10)

- Seedance 2.5, 5 s, 720p: 35 credits, USD 1.72. Two attempts:
  about USD 3.45.
- 3D fallback: model USD 1 to 3 (quote first), render USD 1 to 3.
