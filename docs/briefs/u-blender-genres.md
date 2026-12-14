ROLE: WORKER

# Brief: Blender genre mastery, units B2 to B4 (4gs, 4gt, 4gu)

Your kickoff message names your unit (B2, B3 or B4). Do only that
unit. Lead: `session_01CnH9wt6XhAcUhHV3HNiWX3`. Branch
`claude/u-blender-<b2|b3|b4>` from
`origin/claude/adoring-franklin-htqrwx`. Push only there, at least
every 30 minutes. Open no pull request. Time limit 210 minutes;
check `date -u`. Progress lines to the lead at 90 and 180 minutes,
report at the end, all with `send_message`. Run `pnpm install
--frozen-lockfile` once.

## Why

Read `LEDGER.md` 4gs, 4gt and 4gu (with the owner's note after it)
first. Mastery means no human uses Blender better. Creators post a
different Blender film every day: car films, shooter-style action,
characters, products, abstract loops. With FFmpeg beside it, the
agents must be able to make any of it professionally. A separate
unit (B1, `docs/briefs/u-blender-mastery.md`) covers cities and
environments and the pack-wide gap audit; do not repeat it.

## Common done-when (every unit)

1. New topic files in `skills/blender/` for your unit's genres. Each
   method has a decision rule, a default, when to depart and the
   trap, for Blender 5.3 driven headless by Python as the rest of the
   pack is. Each states render cost on the rented GPU using
   `skills/blender/render-engines-and-cost.md`, and how FFmpeg
   finishes it (link `skills/motion-design/tool-ffmpeg-assembly.md`;
   a fuller FFmpeg pack is being written in parallel).
2. The methods of the best Blender artists for these genres, from
   their public breakdowns, Blender's own manual and studio write-
   ups, with sources added to `skills/blender/sources.md` (use ids
   from S600 up for B2, S700 for B3, S800 for B4, to avoid clashes).
3. Open repositories, add-ons and free asset libraries for your
   genres, found on GitHub (`gh api -X GET search/repositories -f
   q='...'`) and the web, in one file `repos-<unit>.md`: name, link,
   licence (read the LICENSE file), last activity, what it gives,
   whether it runs headless in 5.3, verdict (use where commercial use
   is allowed; study only, no code copied; or reject, why). Nothing
   is vendored into this repository.
4. One playbook per genre, brief to render to FFmpeg finish, with a
   quality gate, and one worked example for an invented UAE business.
5. One headless `bpy` script in `skills/blender/scripts/` for one core
   method of your unit, with a `.test.mjs` that checks its structure
   and arguments (run Blender if it is installed here).
6. At least 30 technical questions with keys in
   `evals/blender/<unit>-questions.md`, a third at expert depth (4gs:
   no hands-on task).
7. One index file `skills/blender/<unit>-index.md` linking all your
   new files, and ONE line added at the end of the Router in
   `skills/blender/SKILL.md` linking that index (keep SKILL.md within
   250 lines; the lead resolves the merge of these single lines).
8. `tools/landed-blender-<unit>.test.mjs` proves 1 to 7.

Rules: UAE only in examples (4fq); no client names; no real brand's
cars, weapons or characters copied (invented designs only, and no
real person's likeness); no claim of compliance or certification;
British spelling; lines at most 80 characters; files under about 300
lines; no paid service, purchase or rented GPU; do not run
`npm run gen`.

## B2. Vehicles and action

Cars and other vehicles: modelling and kitbash, rigs (wheels,
steering, suspension, rig add-ons), driving along paths and by
physics, chases, camera cars and drone moves, speed cues (motion
blur, shutter, wheel blur, road and environment streaks, shake),
car paint, chrome, glass and tyres, night and wet roads. Action:
destruction (fracture, rigid bodies, constraints, debris), fire,
smoke and explosions (Mantaflow and alternatives, OpenVDB caches),
sparks, muzzle flash and tracers for a shooter-style look, impacts,
first- and third-person game-style cameras, slow motion and speed
ramps. Simulation caches and their cost.

## B3. Characters and animation

Characters: modelling, retopology, rigging (Rigify and its
alternatives), skinning, facial rigs and shape keys, motion capture
retargeting and markerless capture from video (open tools), cycles
of walk, run and action, hair and fur, cloth, crowds. Looks: photoreal
skin, stylised and toon shading, NPR, Grease Pencil 2D and mixed 2D
in 3D, anime-style. Lip sync to an ElevenLabs voice (link
`skills/elevenlabs/`). Only invented characters; no real person.

## B4. Product, motion design and the daily-creator workflow

Product films (turntables, exploded views, liquid and splash,
macro, studio light), abstract and satisfying loops, typography and
logo animation in 3D (Arabic text: link
`skills/blender/three-d-arabic-text.md`), fluids, soft bodies,
particles and geometry-node motion design. Then how creators who post
a new Blender film every day work so fast: asset libraries, presets,
node groups, templates, render settings that look expensive and cost
little, batch rendering, and combining Blender with generated
footage, textures or depth (link `skills/generation-specialist/`).
A file that turns that into the agents' own daily production line.

## Scope

In: new files in `skills/blender/` for your unit, the one Router line
in `skills/blender/SKILL.md`, your additions to
`skills/blender/sources.md`, `evals/blender/<unit>-questions.md`,
one script and its test, `tools/landed-blender-<unit>.test.mjs`.
Out: everything else, including existing pack files (name any you
think wrong in your report).

## Checks

`node tools/validate-pack.mjs --all`, `node tools/check-lines.mjs`,
`node --test tools/*.test.mjs`, `node --test skills/*/scripts/*.test.mjs`.

## Report

Branch and tip; files added; repositories by verdict; sources read;
what could not be read and why; each check's last line; what the
brief got wrong.
