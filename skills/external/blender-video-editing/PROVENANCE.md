# Provenance: blender-video-editing

- Source: EL4CTEO/blender-skills, folder skills/blender-video-editing
  (https://github.com/EL4CTEO/blender-skills)
- Commit: 164b01d081a3a45920402b527c0dddb4b02a3b14
  (committed 2026-12-16; the repository has no release tag)
- Fetched: 2026-12-21, a shallow clone of the public repository into
  an empty scratch folder. Nothing was installed with npx or any
  command line tool of the source, and no settings were changed.
- Licence: MIT (file `LICENSE`, the repository file as published)
- Fixed version: the SHA-256 of each file, in
  `org/external-skills.json`
- Line numbers below are those of the published file.

## Vetting

- Every file listed here was read to its end, scripts included.
  `agents/openai.yaml` was read too (see "What was left out").
- No script opens a network connection, downloads, installs,
  sends usage anywhere or reads outside the scene and the paths it
  is given. The only program a script starts is Blender.
- No line tells an agent to edit a rule or settings file.
- Nothing names a country, a law or a market.
- Tools: vse_edit; track_camera (live window only).
- Read:
  `SKILL.md`
  `scripts/_bpyx.py`
  `scripts/track_camera.py`
  `scripts/vse_edit.py`

## What was changed, and why

- Nothing. Every file is as published.

## Where our pack wins

`skills/external/_blender-bridge/SKILL.md` lists every rule of the
brought-in Blender skills that skills/blender overrides. Read it
first.
- `vse_edit --audio` loses to our mix outside Blender.
- `track_camera` needs a window and is not used in a job.

## What was left out

- Of this skill folder: `agents/openai.yaml` only. It is display
  text for another tool (a name, a one-line summary and a prompt
  that names the skill with a dollar sign). It was read in full.
  Its folder name `agents` is reserved by the deploy tool, so
  `npm run org` refuses it under skills/.
- Of the repository: the other 17 skills, the command line
  installer, the tests, the comparison pages and the examples.
- Skills this one links to that are not here: follow the matching
  file of `skills/blender` instead.
