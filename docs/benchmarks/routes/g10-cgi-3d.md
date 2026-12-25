# G10. CGI, 3D, towers and animated looks

Note (2026-12-24): dated study. Film is now made only with Muse Video 2 or
Happy Wan, and pictures only with Nano Banana 3, Flux 3.1 or Muse Image 2
through fal; other models named here are not used.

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
  4. Film Editor adds glow and grade; film-editor cuts to the bed.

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

## Verdict: Route with a limit

Built and rendered free on a stand-in tower: sky, sun, a floor-by-floor
rise, a climbing camera and a shaped Arabic title. Wireframe, glow and
particles are not built; the real developer model and a paid proof close
the rest.

## Cost per piece (2026-12-10)

- Study estimate for a 15 s, 375-frame Cycles reveal: USD 12.20
  (`capability-gaps.md`, PT13), including one proof. An EEVEE-only
  motion graphic is a few dollars.

## Built and proved free, 2026-12-10 (BG1)

- Templates: `blender-tpl-tower.ts` (reveal, `makeTitle`) and
  `blender-tpl-turntable.ts` (product turn), scripts in
  `engines/blender/`; playbook `skills/blender/playbook-3d-routes.md`.
- Tower reveal: multiple-scattering sky with the sun set by elevation
  and azimuth (12 degrees, long shadow), a 60-floor twisted glass stand-in
  that grows from the ground floor by floor, a camera that climbs and turns,
  and the title "برج الأفق" shaped by HarfBuzz (Pillow raqm) from DejaVu
  Sans Bold (a stand-in; the client font replaces it) and laid on a plate,
  faded in over 72 to 88% of the film. Stills at 1080x1920, 24 samples,
  Cycles on CPU: 25 to 50 s a frame. EEVEE needs a GPU; on this box the
  template says so and stops.
- Turntable: a bottle lathed from one side picture, art wrapped on the
  front, plain back, one whole turn in 200 frames (8 s at 25 fps),
  1080x1920, 32 samples, about 50 s a frame on CPU. Loop closes by
  construction (360 degrees over the frame count; tested).
- Frame checks, Gemini flash viewer, 2026-12-10 (stills only, so motion
  was not judged): tower stills "fit a floor-by-floor reveal", title
  "correct, joined, right to left, legible on its plate"; faults named
  and fixed: floors hanging in the air at the start, a dark band at the
  horizon, title over the tower with no plate. Faults still named:
  featureless ground, glass without rich reflections, sharp horizon.
  Turntable: shape and label judged not at client bar; art smeared at the
  sides until the wrap was changed; shape from one picture is a stand-in.
  Limit left: the back takes each row's median colour, so a row crossed by
  artwork leaves a stripe on the back; a client model has no such limit.
- A 5 s tower film at 540x960 was rendered to prove the mp4 path
  (half size, motion proof only; not delivery size).
- Not built: wireframe-to-solid, glow, particles. Add in the film editor
  after the proof if the storyboard asks.
- Cost of the Gemini checks: 12 requests, about 20,000 tokens, under
  USD 0.10 (estimated from token counts; the relay returns no price);
  one request was refused for the model name and one by the host.

## Proof still needed

Paid test, to be approved by the owner (LEDGER 4cy): one 12 s tower reveal
(300 frames, 1080x1920, 25 fps) of a real developer model, `renderTower`,
Cycles, 64 samples, on RunPod L40S, plus a 6 s turntable (150 frames)
of a client model with `renderTurntable`.
Cost (2026-12-10): the study's estimate for a 15 s Cycles reveal is USD
12.20 including one proof (`capability-gaps.md`, PT13); a 12 s film is
under that. Our CPU timing predicts a GPU cost of USD 1 to 3 for the
reveal and under USD 1 for the turntable (estimates, not measured).
Pass when the title reads right to left with its marks, the client's
model is shown whole and true, the sun and shadows match the brief, and a
viewer who watches the film (not stills) finds the camera smooth.
