# Open repositories, add-ons and free assets: vehicles and action

Verified: 2026-12-14 (read in full). Extension versions, Blender ranges and
licences re-read from the Extensions API the same day (all match this
file); LICENSE files re-read on raw.githubusercontent.com for
H-Style RBD Nodes, Structura, sketch3d FX, create-tracked-cameras,
BlastFX, blender-cars and Jet Fluids (all match; Camera Shakify and
FLIP Fluids keep their earlier readings, no single LICENSE path read;
GitHub's API refused this session, so every "last push" date below is
the earlier reading, not re-read). Licences were read from each
repository's LICENSE or README on raw.githubusercontent.com, and
extension data from the Blender Extensions API
(`extensions.blender.org/api/v1/extensions/`) [S614]. Nothing is vendored here.
"Headless" means runs with
`blender -b` on 5.3; none of the add-ons below was installed and run
in this session unless it says so, so each needs a test first.

Read for: choosing an add-on, a rig, a library or a method source
without a licence mistake (LEDGER 4gu). An add-on's own code keeps its
licence; the render you make is the client's work. Guidance for
marketers, not legal advice; confirm with the licence text or counsel
before acting.

Fits: choosing open add-ons and free assets for vehicles and action work whose
licence allows client use.

Not for: an add-on whose licence forbids commercial use; study its method and
copy no code instead.

## Verdicts in short

- Use (commercial use allowed): Cell Fracture, Camera Shakify, Wheel-O-
  Matic, Handheld Loop, Physical Motion Blur, Add Camera Rigs,
  H-Style RBD Nodes, Rigacar, Structura, sketch3d FX, create-tracked-
  cameras, Poly Haven, ambientCG, FLIP Fluids demo.
- Study only (method, no code copied): BlastFX, blender-cars, Houdini
  destruction guide.
- Reject: SPEEDZONE (declared for 4.3 to 5.1 only), Smashing, Jet Fluids,
  VDBLab, BFDS.

## Use

### Cell Fracture (Blender extension)
- Link: https://extensions.blender.org/add-ons/cell-fracture/ [S614]
- Licence: GPL-3.0-or-later. Version 0.2.1, Blender 4.2 and later.
- Gives: fractured pieces from a mesh (Voronoi style).
- Headless: the operator is `object.add_fracture_cell_objects`, read
  from the extension source 2026-12-14 [S19008]; not run, because the
  code is third-party. [unverified]
- Verdict: use. Needs an install step in `blender -b` (extension
  repo); try it once and keep the pieces as a saved .blend.

### Camera Shakify
- Link: https://github.com/EatTheFuture/camera_shakify [S623]
- Licence: code GPL-3.0; shake data CC0 (two licence files).
  Extension 0.5.1 needs Blender 4.4 or later [S614].
- Last push 2026-02-07. Gives: captured handheld shake curves on a camera.
- Headless: it writes ordinary F-curves; apply, save, render.
- Verdict: use. Curves are the client's work once rendered.

### Wheel-O-Matic (extension)
- Link: https://extensions.blender.org/add-ons/wheel-o-matic/ [S614]
- Licence: GPL-3.0-or-later; 1.0.2; Blender 4.2 and later.
- Gives: automatic wheel rotation in any direction.
- Verdict: use after a test; our driver method is the fallback.

### Handheld Loop, Physical Motion Blur, Add Camera Rigs (extensions)
- Links: https://extensions.blender.org/add-ons/handheld_loop/ ,
  .../physical_motion_blur/ , .../add_camera_rigs/ [S614]
- Licence: GPL-3.0-or-later each; 1.9.0, 1.1.0 and 1.9.2; Blender 4.2
  and later.
- Give: loop-perfect handheld motion; shutter speed and angle
  controls; dolly and crane camera rigs.
- Verdict: use; the shutter is a single property anyway [S609][S620].

### H-Style RBD Nodes
- Link: https://github.com/excifroge/H-Style-RBD-Nodes [S624]
- Licence: GPL-3.0-or-later. Extension 1.0.2, Blender 5.2 and later.
- Last push 2026-12-10. Gives: geometry-nodes fracture, constraints and
  a baked Bullet solver; exports for games.
- Headless: node-based, so likely; not tested here. [unverified]
- Verdict: use; compare with Cell Fracture on one wall.

### Rigacar
- Link: https://github.com/digicreatures/rigacar [S622]
- Licence: GPL-3.0. Last push 2024-04-18; 502 stars.
- Gives: a car rig in seconds, wheel automation, baking for export.
- Headless: not tested on 5.3. [unverified] Stale; test first.
- Verdict: use after a 5.3 test, else use the script here.

### Structura
- Link: https://github.com/bmpq/structura [S625]
- Licence: GPL-3.0. Last push 2024-11-12.
- Gives: connects rigid bodies on contact points with constraints.
- Verdict: use after a 5.3 test; Blender's Connect is the baseline.

### sketch3d FX (explosions)
- Link: https://github.com/alexderbin/sketch3d-blender-explosions [S626]
- Licence: MIT. Last push 2026-11-11; 0 stars (young).
- Gives: explosion layers from baked OpenVDB, with blast-scaling laws;
  its README says it runs Mantaflow headless, on Blender 5.2.
- Verdict: use after a test on 5.3; read it for the layering method.

### create-tracked-cameras
- Link: https://github.com/philipischneider/create-tracked-cameras [S631]
- Licence: GPL-3.0. Last push 2026-06-03. Blender 5.0 and later.
- Gives: Track To and Follow Path camera presets with a focus empty.
- Verdict: use; the script here makes the same rig by code.

### FLIP Fluids demo
- Link: https://github.com/rlguy/Blender-FLIP-Fluids [S628]
- Licence: add-on code GPL-3.0; engine MIT; paid build adds royalty-free
  content. Last push 2026-12-09; about 2,000 stars.
- Gives: a liquid solver for pours and splashes (another unit).
- Verdict: use the free demo to test; the managing-director agent settles any
  purchase.

### Poly Haven and ambientCG
- Links: https://polyhaven.com , https://ambientcg.com [S615][S616]
- Licence: CC0 on both; any use, commercial included, no credit.
- Gives: HDRIs, textures and models for roads, sky and props.
- Verdict: use; check each asset's page for its own licence.

## Study only (method, no code copied)

### BlastFX (OpenSimFX)
- Link: https://github.com/opensimfx/blastfx [S627]
- Licence: GPL-3.0-or-later for the docs and presets in the repo; the
  add-on itself is paid and cannot be built from the repo.
- Gives: the explosion stack and Froude scaling described in the README.
- Verdict: study only; take the method (fireball, column, surge, dust,
  debris, light, delayed shake), not the product.

### blender-cars (MrGipso)
- Link: https://github.com/MrGipso/blender-cars
- Licence: MIT. Last push 2026-11-27; Blender 4.3 tested.
- Gives: an agent skill for scripted procedural cars: a code-first
  project, checks, tagged source dimensions.
- Verdict: study only; its example is a real make, which must not be
  copied. Take the workflow of sources and checks; no client object is
  built by code (5bd).

### Houdini destruction guide (SideFX)
- Link: https://www.sidefx.com/docs/houdini/destruction/overview.html
- Gives: pre-fracture and glue-constraint method [S619]. No code taken.

## Reject

- Smashing: https://github.com/hanoixan/Smashing , no licence file in
  the repository (all rights reserved by default), Blender 2.91 [S630].
- Jet Fluids add-on: https://github.com/PavelBlend/blender-jet-fluids-addon
  , BSD 2-clause, last push 2023-12-09, external engine [S629].
- VDBLab: paid explosion add-on from BeFX [S633]; no purchases.
- SPEEDZONE: https://extensions.blender.org/add-ons/speedzone/ , GPL-3.0,
  car path animation with variable speed; its manifest allows Blender 4.3
  to 5.1 only, so it is not for 5.3 [S614]. Rebuild the idea with the
  script here.
- BFDS (NIST FDS fire simulations): an engineering fire-safety tool, not
  a look tool [S614].
- Ragdoll Kitten (GPL-3.0, character ragdolls) is outside this unit
  [S632]; see the characters unit.

## Not read

The Blender demo files page (blender.org) returned a script check and
could not be read, so no demo scene is listed here. Re-check it by hand.

## Re-read and Choosing (2026-12-14)

Licence field and last push of the repositories named here were read
again today through the GitHub search API [S13922]; none differed
from the verdicts above (rigacar GPL-3.0, FLIP Fluids GPL-3.0,
blender-cars MIT, blastfx GPL-3.0, jet-fluids BSD-2-Clause).

- A car rig for a hero shot: Rigacar (GPL, used as a tool) or the
  agency's own wheel and path rig (vehicle-motion-paths.md); not an
  unlicensed rig.
- Destruction: geometry-nodes fracture and the built-in rigid body
  (destruction.md); not an unlicensed script.
- Fluid bursts for action: FLIP Fluids or Mantaflow; not smoke
  cards for a close shot.
- Camera shake: camera_shakify, whose data is CC0 and code GPL;
  not hand-keyed noise for every shot.
- Near alternative: a game engine for a real-time vehicle, when the
  client wants it to play live (the web-developer pack).
