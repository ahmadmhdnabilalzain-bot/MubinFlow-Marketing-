ROLE: WORKER

# Brief: Blender at the top of the craft (U-blender-mastery)

Lead: `session_01CnH9wt6XhAcUhHV3HNiWX3`. Branch
`claude/u-blender-mastery` from
`origin/claude/adoring-franklin-htqrwx`. Push only there, at least
every 30 minutes. Open no pull request. Time limit 210 minutes;
check `date -u`. Progress lines to the lead at 90 and 180 minutes,
report at the end, all with `send_message`. Run
`pnpm install --frozen-lockfile` once.

## Why

`LEDGER.md` 4gs, 4gt and 4gu (read them first). Mastery means no
human uses Blender better. People build whole imagined cities with
towers in Blender, rendered at the level of the newest open-world
games. The shared pack `skills/blender/` (43 files) covers finishing
films well, but has nothing on procedural cities or large
environments, and has not been measured against the best
practitioners' methods.

## Done when

1. **Gap audit.** `docs/assessment/blender-mastery-gaps.md`: for
   each area of the pack, what the best Blender artists and studios
   do that the pack does not say, with a source for each. Close
   every gap found in the pack itself (items 2 to 4 are the known
   ones; add what else you find).
2. **Cities and large environments**, new files in `skills/blender/`
   (each with decision rule, default, when to depart, the trap):
   - procedural buildings and towers with geometry nodes (floors,
     facades, window grids, roofs, variation by seed, LOD);
   - street networks, blocks and districts; real map data (OSM
     import) against an invented city; terrain, water, roads;
   - scattering at city scale: instancing, realize versus instance,
     collections, memory on the GPU, viewport against render;
   - photoreal environment light: sky models (Nishita and newer),
     HDRI, sun and atmosphere, volumetrics and fog at scale, night
     cities (emissive windows, light linking, many lights);
   - materials at scale: trim sheets, procedural grime, wet streets,
     glass towers and reflections, texture memory;
   - traffic and crowds (particles, geometry-node agents, asset
     instancing), and what is too costly to simulate;
   - the flythrough and hero shot: camera paths, lens, scale cues,
     motion blur, depth of field across a city;
   - render cost: Cycles settings, denoising, adaptive sampling,
     tiling and memory for a city frame, and EEVEE where it serves;
     cost a 15 s city flythrough on the rented GPU using
     `skills/blender/render-engines-and-cost.md`.
   - A playbook `playbook-city-and-environment.md` from brief to
     render, driven headless by Python as the rest of the pack is.
3. **Open repositories and add-ons.** Search GitHub (`gh api -X GET
   search/repositories -f q='...'`) and the web for city and
   environment generators, geometry-node libraries, building
   generators, OSM importers, sky and atmosphere tools, scatter and
   asset libraries, and headless render pipelines. For each worth
   using, record in `skills/blender/repos-and-add-ons.md`: name,
   link, licence (read the LICENSE file), last activity, what it
   gives, whether it runs headless in Blender 5.3, and the verdict:
   use (licence allows commercial use), study only (method, no code
   copied), or reject (why). Free asset libraries (for example Poly
   Haven, CC0) are listed the same way. Do not vendor any code or
   asset into this repository.
4. **Script.** `skills/blender/scripts/` gains one headless `bpy`
   script that builds a small procedural block of towers with
   geometry nodes from a seed and renders one frame, plus a
   `.test.mjs` that checks the script's structure and arguments
   (Blender itself need not be installed here; if it is, run it).
5. **Holders.** The film-editor, compositor, film-producer and
   generation-specialist SKILL.md Router lines gain one line for
   cities and environments pointing at the new playbook (within 250
   lines each). Raise `minTopicFiles` for `blender` in
   `org/packs.json` to the new file count.
6. **Evals.** `evals/blender/` gains at least 30 technical questions
   with keys, a third at expert depth, on items 2 and 3 (4gs: no
   practical task).
7. `tools/landed-blender-mastery.test.mjs` proves 1 to 6 are present
   and linked.

## Decisions made

- Licences: use only where commercial use is allowed; otherwise
  study only. Blender's rendered output is the client's work.
- No paid service, asset purchase or rented GPU in this unit.
- UAE only in examples (an invented Gulf city or a UAE skyline is
  fine; no real client). No compliance claims. British spelling.
  Lines at most 80 characters; files under about 300 lines.

## Scope

In: `skills/blender/`, `evals/blender/`, the one Router line in each
holder named above, `org/packs.json` (blender entry),
`docs/assessment/blender-mastery-gaps.md`, the landed test. Out:
everything else; do not run `npm run gen`.

## Checks

`node tools/validate-pack.mjs --all`, `node tools/check-org.mjs`,
`node tools/check-lines.mjs`, `node --test tools/*.test.mjs`,
`node --test skills/*/scripts/*.test.mjs`.

## Report

Branch and tip; gaps found and closed; repositories by verdict;
files added; each check's last line; what the brief got wrong.
