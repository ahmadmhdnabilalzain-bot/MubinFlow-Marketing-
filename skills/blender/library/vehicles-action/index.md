# Vehicles and action: index

Verified: 2026-12-13 (Blender 5.3.1). Unit B2 (LEDGER 4gs, 4gt, 4gu).

Read for: any film with a moving vehicle, destruction, fire, smoke,
explosions or a game-style shooter look. Start with the playbook for
the genre, then the topic files it names. Cost for the rented
graphics card is in [the cost page](../../render-engines-and-cost.md);
FFmpeg finishing in
[FFmpeg assembly](../../../motion-design/tool-ffmpeg-assembly.md).

## Playbooks

- [Car and vehicle film](playbook-car-film.md): read for a car reel,
  chase, rental or launch film, brief to FFmpeg.
- [Destruction and explosion](playbook-destruction-explosion.md): read
  when something breaks, burns or blows up.
- [Shooter-style action](playbook-shooter-style.md): read for a
  first- or third-person game look, tracers, flashes.

## Topics

- [Vehicle modelling and rigs](vehicle-modelling-rigs.md): read for
  car models, wheels, steering, body motion, rig add-ons.
- [Driving, chases, camera cars](vehicle-motion-paths.md): read for
  paths, physics hand-off, chases, drones.
- [Speed cues and speed ramps](speed-cues-and-camera.md): read for
  motion blur, shake, slow motion, FFmpeg ramps.
- [Paint, glass, night and wet roads](vehicle-materials-lighting.md):
  read for car shaders and street lighting.
- [Destruction](destruction.md): read for fracture, rigid bodies,
  glue, debris.
- [Fire, smoke, explosions](fire-smoke-explosions.md): read for
  Mantaflow, OpenVDB, blasts, volume shading.
- [Shooter-style action](shooter-style-action.md): read for flashes,
  sparks, impacts, game cameras, bullet time.
- [Caches and cost](sim-caches-and-cost.md): read for baking from a
  script, disk size and pricing a physics shot.

## Repositories and the script

- [Repositories and add-ons](repos-vehicles-action.md): read before
  using any add-on, library or free asset; licences and verdicts.
- Script: `tools/blender/vehicle-path-rig.py` (a driven car on a road path),
  with its test `tools/vehicle-path-rig.test.mjs` (the pack allows only
  Markdown, so the script lives in `tools`); method in
  [driving and chases](vehicle-motion-paths.md).
- Questions: `evals/blender/b2-questions.md` (outside the pack).

## Known limit

The `bpy` module wheel cannot bake Mantaflow; use the full binary
([why](fire-smoke-explosions.md)).
