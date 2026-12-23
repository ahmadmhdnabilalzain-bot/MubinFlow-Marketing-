ROLE: WORKER

# W-SITE-3D: a directed real-time 3D scene, made by our agents

Read `docs/briefs/attachments/lean-rules.md` first and follow it. Do the
work yourself, start no sub-sessions, skip any plugin set-up prompt.
Never read `HANDOVER.md` or `LEDGER.md`.

Rule 5ai: the scene holds 30 to 60 frames a second on desktop and phone,
measured while it moves.

## Goal (rule 5af)

The owner's least for a client's website is an award-level real-time 3D
experience: a photoreal model or place, lit like a film, with a camera
that travels as the visitor scrolls. We have the parts: picture to model
(`tools/lib/asset-3d/photo-model.mjs`), Blender on a GPU
(`engines/gpu-studio`, `engines/blender-image`), model checks
(`tools/lib/model-checks.mjs`), compression (`packages/asset-pipe`),
page scenes (`packages/site-runtime`, `packages/scene-kit`,
`packages/env-scenes`). Nothing joins them into one scene a seat can
direct. You build that; you design no scene yourself.

## The step, inside the website order

1. **Storyboard (design seat, passed by the creative director).** From
   the approved concept: chapters, subject, camera path and lens, light,
   what the pointer does, where the words stand, and the phone version.
2. **Models.** Client's own model or photographs first; else a generated
   reference picture, then image to 3D, then Blender: clean mesh, real
   scale, UVs, PBR maps, baked light and occlusion, separate moving
   parts where the storyboard opens or explodes the object. Places are
   built in Blender from such models, never from bare shapes. Each file
   carries its record and licence.
3. **Scene.** Real-time page scene from the storyboard as data: image
   based light, clear-coat, glass, water, cloth and skin materials,
   depth of field, grain and colour grade, shadows, camera rail with
   ease and inertia, pointer reaction, page transitions that keep the
   scene, optional sound that starts only on the visitor's tap.
4. **Look check.** Frames along the whole path, desktop and phone, go to
   the creative director. A point goes back to the step that can mend
   it. After three returns a new storyboard, never "best so far".
5. **Gates (code).** Every object comes from a model or picture file with
   a record; textures and triangles enough for how close the camera
   comes; first words readable before the scene is there; words, links
   and contact work without it; reduced motion shows stills; weight and
   frame time inside the phone budget, measured on the GPU studio, not
   guessed from software drawing; memory freed on leaving.

## Proof

Scripted seats in tests, a planted fault per gate. Then one live run on
the real job, the home opening of `jobs/mubinflow-ae-site` on the concept
the owner approved: storyboard, models, scene, look check, by our seats.
Stop there: the lead shows that one scene to the owner. Do not rebuild
the site and publish nothing. If the result is weak, say so plainly
with what limits it.

## Rules and checks

Every call through the model door with its guides opened and its usage
recorded; no spend figure stops the run; no paid call made twice for the
same input; machines rented for a job are stopped after it, also when it
fails. No key in a file. New steps go in `org/action-steps.json` and
`org/action-sites.json`. Lines at most 80 characters, files about 300,
functions about 30, British spelling, UAE only. The repository is
public: no list of weaknesses in a pushed file; large models and films
stay out of it. Never skip or loosen a test, never delete a folder, do
not edit `LEDGER.md`, `HANDOVER.md` or the ledger files in `org/`. Run
the tests and types of every package you touched, `npm run gen:check`
and `node tools/check-lines.mjs`.

## Report

Branch `claude/w-site-3d`, based on `claude/dazzling-meitner-68qe52`:
push there only, no pull request, at least every 30 minutes. Do not stop
to ask: decide and say so. Your last message is the report: what works,
where the frames of the live scene are, calls, time and cost by step,
and what still stands between it and the owner's references.
