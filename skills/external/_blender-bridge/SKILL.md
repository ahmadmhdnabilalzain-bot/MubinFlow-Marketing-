---
name: blender-bridge
description: >-
  How the open Blender skills brought in from public sources (blender-core
  and ten specialists) fit this product: their tools run inside a render
  job on the rented machine, never as a command typed by an agent; where
  skills/blender wins when the two disagree; what is not used. Read this
  first, before any skills/external/blender-* skill, and whenever one of
  their lines names a command, a flag or a question to the user.
---

# Bridge to the brought-in Blender skills

Our own text. Held with those skills and listed before them. Source and
version of each skill are in its `PROVENANCE.md`.

## What you are and are not

You have no shell and write no files. The skills beside this one were
written for an agent that runs `python run_in_blender.py` itself. Take their
craft: the order of checks, the numbers, the failure signs. A tool runs
only as a step of a render job on the rented graphics machine, named in
the job file, and you read its one line of JSON in the job report.

- `ok` means the tool ran. `pass` means the check accepted the work. A
  report with `ok` and no `pass` is a run, not an acceptance.
- A tool that returns `pass: false` is a finding. Fix it or report it. Never
  report a pass the tool did not return.
- Until `skills/blender/engine-support.md` lists a tool as built, do not
  specify it in a job: the engine refuses by name and the machine is paid
  for. Use these skills as knowledge until the lead wires a tool in.

## Command to job

- **`run_in_blender.py --tool NAME -- ...`:** a job step with that tool and
  the same arguments. The runner finds Blender; the job file names the
  version (5.3.1, as the pack).
- **`--list`, `--which`, `-- --help`:** nothing; the engine note lists the
  tools and their flags.
- **`--require-pass`:** read `pass` in the report; a rejected check stops
  the job.
- **`--save`, `--out //path`:** the job's own working folder; never a path
  outside it.
- **Ask the user, show the user the cost, get approval:** do not ask. The
  signed brief and the job's approved budget decide; see "Where our pack
  wins".
- **Install, update, copy to a skills folder:** nothing.
- **Live bridge, Clip Editor, an open scene with unsaved edits:** not
  available in a job. `track_camera` needs a window and is not used.

## Where our pack wins

Where a rule below differs from the brought-in text, follow this list.

- **Cost and approval.** `blender-rendering` says to show the user the time
  and cost and get approval before a farm or cloud render. Here the estimate
  is in `render-engines-and-cost.md`, the spend stays inside the job's
  approved budget, a rented machine is never left running, and no price is
  written into any client text.
- **Sound.** `vse_edit --audio` and `--audio-fade` build a music bed with a
  fade and an AAC mix. The final mix, loudness and true peak are made
  outside Blender (`sound-in-blender.md`). Use the bed only as a guide
  track in a rough cut.
- **Lens.** `blender-lighting-lookdev` starts a product at 50 to 85 mm. Our
  product hero is 85 to 135 mm (`three-d-lighting-camera.md`).
- **Web delivery.** The `web` preset compresses meshes with meshopt and
  textures to WebP, and the skill gives its own size budget. For a model on
  a page, export plain `gltf` and let the web build compress it inside its
  own weight budget (`website-product-hero-scene.md`).
- **Samples and cost.** The `render_batch` presets are starting points. The
  settings, device check and measured times in `cycles-settings.md` and
  `render-engines-and-cost.md` decide; read `device` in the report, because a
  silent CPU fallback multiplies the cost.
- **Colour.** One view transform, once, at the end (`colour-ocio-aces.md`).
  A brand colour on a product takes Khronos PBR Neutral. `vse_edit` sets
  Standard on its own scene so footage passes through; that is for a cut,
  not for a finished grade.
- **Frame rate and size.** `vse_edit` defaults to 30 fps and the skills
  show other rates. Use 24 for a cinematic film and 30 to 60 for all
  other motion. Export 1080p or 720p, never past 1080p.
- **Judging.** An agent reports measures and says what it could not see. It
  never calls a picture good. The "inspect the render" steps mean: read the
  numbers and the frames the report returns, and write "not checked" for
  the rest (`judging-a-finish.md`). A "listen" step is the same: agents
  check sound by its measures, and no piece waits for a person's ear.
- **Scripts that run drivers or startup code.** Never enabled for a client
  file (`python-headless.md`).

## Not used

(`blender-export` is the published `blender-export-pipelines`, renamed
here to keep paths short.)

- The Unity, Unreal, Roblox and Godot notes in `blender-export`,
  and the `unity`, `unreal` and `roblox` presets: the product serves
  websites, social content and identity, not game engines. Keep `gltf` and
  `usd` for a model that goes to a page.
- Gaussian-splat, character, hair and clothing skills: not brought in.
- Every link in a brought-in skill to a skill that is not here
  (`blender-scene-setup`, `blender-pbr-materials`, `blender-texture-baking`,
  `blender-retopology-uv`, `blender-character-rigging` and others): follow
  the matching file of `skills/blender` instead.

## Where it serves

- **Website 3D:** `blender-export` and `check_export` (a model on
  a page), `blender-asset-qa`, `blender-camera-framing`,
  `blender-lighting-lookdev`.
- **Social video:** `blender-rendering`, `blender-compositing`,
  `blender-video-editing`, `blender-animation` (loops) and
  `blender-camera-framing` (safe areas for a phone crop).
- **Logo 3D:** `blender-geometry-nodes`, `blender-lighting-lookdev`,
  `blender-asset-qa`, `blender-camera-framing`, with the logo rules in
  `skills/blender/b4-logo-and-type-3d.md`.
- **Motion on solid objects:** `blender-simulation` and `blender-animation`.

UAE only: nothing in these skills sets a market, a calendar or a rule of
law; the UAE rules stay in the packs that carry them.
