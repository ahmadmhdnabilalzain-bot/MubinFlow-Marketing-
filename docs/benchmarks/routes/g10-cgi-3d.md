# G10. CGI, 3D, towers and animated looks

Dated 2026-12-10. Free reads only; nothing was generated.

## Route

- Tool and model: Blender 5.3 on a RunPod L40S (USD 1.09 an hour
  per our pack), Cycles for hero frames, EEVEE for previews; motion
  design for the reveal, wireframe, glow and particles.
- Settings: 1080p, 25 fps, adaptive sampling with denoising; one
  EEVEE proof first, then Cycles.
- Inputs from the client or developer: the building model (IFC,
  FBX, OBJ or GLB) or elevations and site photographs; brand
  colours; storyboard. Without a model: build a massing model from
  the drawings, or make a GLB from photographs with Hyper3D Rodin or
  Tripo multiview (Higgsfield catalogue), then rebuild by hand where
  accuracy matters; say so to the client.
- Mascots: a character sheet (G04), image-to-3D with rigging (Meshy
  rigging and 678 animation clips in the catalogue), then Blender.
- Steps:
  1. Storyboard and camera path approved first.
  2. Build or import the model; set materials and lights.
  3. EEVEE proof, then Cycles render in frames.
  4. Compositor adds glow and grade; film-editor cuts to the bed.

## Evidence

- Blender render choice and cost: `skills/blender/render-engines-and-cost.md`;
  headless run on RunPod: `skills/blender/headless-troubleshooting.md`.
- Catalogue read: multiview and rigging models (2026-12-10).
- Blender manual: https://docs.blender.org/manual/en/latest/
- No dated public sample of a client-quality tower reveal from our
  stack was reviewed here.

## Viewed samples

Viewed 2026-12-10 through the Gemini relay (flash model, low resolution); the
viewer did not show upload dates.

- Link:
  https://www.youtube.com/watch?v=NrSOR-t7O00
  What it shows: 9 min 53 s Blender 3.3 tutorial (2022) on wireframe and glow
  shaders.
  Meets the bar: No. It works on a test head, not a tower; no particles;
  viewport only.
- Link:
  https://www.youtube.com/watch?v=gGfoRxpiGzY
  What it shows: 16 min 54 s Blender 3.4.1 tutorial building a twisted
  skyscraper, 1080x1920.
  Meets the bar: Partly. Smooth camera after smoothing keys and a clean denoised
  render, but no wireframe reveal and no particles.

## Verdict: No route yet

What would close it, or the limit: A viewed Blender tower reveal with wireframe,
glow and particles at 1080p. The two samples show the pieces separately.

## Cost per piece (2026-12-10)

- Study estimate for a 15 s, 375-frame Cycles reveal: USD 12.20
  (`capability-gaps.md`, PT13), including one proof. An EEVEE-only
  motion graphic is a few dollars.
