# Provenance: blender-core

- Source: EL4CTEO/blender-skills, folder skills/blender-core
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
- Tools: run_in_blender (host runner), env_report.
- Read:
  `SKILL.md`
  `references/api-changes-5x.md`
  `references/bpy-patterns.md`
  `references/workflows.md`
  `scripts/_bpyx.py`
  `scripts/env_report.py`
  `scripts/run_in_blender.py`
  `scripts/skill_aliases.txt`

## What was changed, and why

- `references/workflows.md` line 22: heading reworded from "Downloaded or
  generated asset" to "Imported or generated asset" (a heading that the deny
  list reads as advice to download; the meaning is the same).
- `references/api-changes-5x.md` line 92: the words "removed from Bone"
  reworded to "no longer on Bone" (a table row that the deny list reads as a
  database query; the meaning is the same).

## Where our pack wins

`skills/external/_blender-bridge/SKILL.md` lists every rule of the
brought-in Blender skills that skills/blender overrides. Read it
first.
- The runner starts only the Blender program (and `wslpath` on WSL).
- Its `--expr` and positional-script modes run code the caller names:
- a job uses a named tool only.
- `skill_aliases.txt` is kept as published (the runner reads it).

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
