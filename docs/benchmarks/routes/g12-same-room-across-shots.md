# Same room or property across shots and angles

Verdict: **No route yet**

Gap code: G12 (`capability-gaps-2.md`). No media was generated for this note:
every fact comes from free reads, dated 2026-12-10. People in a piece are AI
characters, never a named real person (LEDGER 4cq).

## Route

- Tool and model: for a real property, the client supplies photographs;
  Higgsfield Seedance 2.5 `omni_reference` with up to 30 images per call,
  9:16, 720p, 8 s per shot. For a tower or a plan with no photographs, a
  Blender 5.3 scene on RunPod (see skills/blender), cameras on top.
- Inputs from the client: 8 or more photographs per room, wide and corner
  angles, plus the floor plan; for a tower a 3D model or renders.
1. Pick one wide photograph per room as the locked reference. Put it first in
   `image_references` for every shot of that room.
2. Write the layout in words once (windows left, kitchen island centre) and
paste the same sentence in every shot prompt.
3. One camera move per 8 s shot. Make a still of each angle first (Nano
Banana, reference photographs) and use it as `start_image`.
4. The quality-reviewer lays frames beside the photographs: layout, window
count, finishes. Anything the photographs lack is removed or marked.
5. Put a "generated" label on every frame, as the proof plan says.
- Limit: the model fills unseen areas with invented detail. A tour built only
  from photographs is safe; a tour of rooms with no photograph is not a claim
  about the property and must not be sold as one. For a precise walk-through
  use the Blender route.

## Evidence

- Seedance 2.5 accepts up to 30 image references in `omni_reference` mode
  (Higgsfield catalogue, read 2026-12-10).
- The catalogue also lists a Higgsfield 3D scene tool (`scene_builder_3d_*`,
  `generate_3d`) which turns images into a scene with camera angles. Not run
  here.
- No dated public sample at the needed quality was viewed. PT12 is the first
  look.

## Samples viewed (2026-12-10)

None viewed.

Result: No official sample of one room or property held across angles was
found or viewed. The route text above is a plan, not a proven route. Closes
with: one test, PT12, on 8 photographs of a stand-in property, 4 shots and 3
stills, judged by layout match.

## Cost per piece

- Tour of 4 shots of 8 s at 720p: about USD 11 for one pass; stills USD 0.05
  each; the proof plan estimate is USD 21.95 with retries.
- Blender route: L40S USD 1.09 an hour; a 15 s render is about USD 12 (PT13
  estimate).
