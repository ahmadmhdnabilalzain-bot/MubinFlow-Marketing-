# G07. Macro product, food and jewellery shots

Note (2026-12-24): dated study. Film is now made only with Muse Video 2 or
Happy Wan, and pictures only with Nano Banana 3, Flux 3.1 or Muse Image 2
through fal; other models named here are not used.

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

## Verdict: Route with a limit (jewellery, our 3D route)

Pours, cheese pulls and steam stay with the generated route above and are
not proved here. For jewellery the 3D route is built and proved free on a
stand-in ring: the stone count is held by code, the look is not yet at the
client bar. What closes it is the proof below, on a real cut stone model.

## Cost per piece (2026-12-10)

- Seedance 2.5, 5 s, 720p: 35 credits, USD 1.72. Two attempts:
  about USD 3.45.
- 3D fallback: model USD 1 to 3 (quote first), render USD 1 to 3.

## Built and proved free, 2026-12-10 (BG1)

- Template: `packages/edit/src/blender-tpl-gems.ts` with
  `engines/blender/tpl_gems.py`; playbook
  `skills/blender/playbook-3d-routes.md`. Blender 5.3.1, Cycles, CPU.
- Stand-in: a gold band, seven round stones in bezels (12 facets), made by
  us; no client piece. Delivery size 1080x1350 (4:5), 192 samples, f/22,
  135 mm, glass at index 2.42 with dispersion.
- Exact count: the job refuses a count that cannot sit on the arc, then
  the scene casts a ray from the camera to each stone and requires it to
  be the first hit and inside the frame. Report for the run: built 7,
  visible 7, asked 7, with the frame position of each stone. A wrong
  count stops the render with the number found.
- Time: about 60 s a frame on 4 CPU cores.
- Faults found and fixed on the way: the ring half cut away by the
  camera's default clip start (0.1 m); stones invisible in a dark room
  (they need a lit dome seen only through glass); gold speckled by a
  chequer dome seen by gloss rays.
- Frame checks, Gemini flash viewer (2026-12-10), three views of the
  frame as it changed: it counted 7 stones each time. Verdicts: first
  version "washed out, low-poly band, no settings"; last version "gold
  plausible in hue, stones read as generic sparkle not true diamond fire,
  depth of field falls off hard on the lower band". Not at the bar.
- Limit that stays: the stone is a 12-facet stand-in. A real round
  brilliant (57 facets) or the client's CAD stone is needed for fire that
  passes a jeweller. Macro depth of field at 0.1 m is physical; focus
  stack in the film editor if the whole shank must be sharp.
- Renders are not committed.

## Proof still needed

Paid test, to be approved by the owner (LEDGER 4cy): one 6 s jewellery
macro of a real client piece, 1080x1350, 25 fps (150 frames).
1. Model from four photographs: Hyper3D Rodin Gen-2.5 or Tripo H3.1
   multiview (Higgsfield catalogue). The read-only catalogue shows no
   price; quote it with the free estimate first. Route estimate
   (2026-12-10): USD 1 to 3.
2. Render on RunPod L40S with `renderGems`, 192 samples: an estimate of
   5 s a frame (not measured; our CPU run was 60 s) is 13 minutes, about
   USD 0.25 at USD 1.09 an hour.
Pass when the report says visible equals the brief and a viewer counts
the same stones on the frame and the stone fire reads as a cut gem.
Cost of the proof: about USD 1.3 to 3.3 (2026-12-10).
