# w-gap-props: our 3D prop library and scene library (LEDGER 4oa)

Unit rows: `3d-prop-library` (310 prop rows of catalogue part b, 19 game
UI rows are not 3D and are reported to the lead), `env-3d` (20 scene
rows) and `w-hx-3d-library` (20 rows of part c: the model and scene
indexes, collections and claims).

## What is here
- `catalogue.json`, `sha256.json`: 310 props, each as `.glb`, `.fbx` and
  `.blend` (held outside git; hashes here), with `covers/<id>.webp` and
  `items/<id>/README.md` + `LICENCE.txt`. `index.html` browses them.
- `scenes/`: 20 real-time three.js scenes (covers, catalogue, index).
  Source: `tools/lib/scenes/`, demo: `tools/lib/scenes/player.html`.
- `verdicts/`, `scene-verdicts/`: the judge's pair verdicts (blind,
  random order, Claude, metered). `verdicts/void/` holds four pairs
  that were voided (see its README). Rival pictures are never filed;
  `refs*.sha256` list the held captures that were used.
- `live-run.md`, `planted-faults.txt`: the same-day run and the faults.

## How
    node tools/props-spec.mjs                    # spec from the rows
    node tools/props-3d.mjs build|render|catalogue [id ...]
    node tools/props-3d.mjs judge-shots [id ...]
    /tmp/bpyenv/bin/python tools/props-blend.py lab/w-gap-props/held
    node tools/scenes-3d.mjs
    node --import tsx tools/props-judge.mjs --id <prop> [--round n]
    node --import tsx tools/scenes-judge.mjs --id <scene>
    node tools/props-rows.mjs                    # rows from verdicts
    node --test tools/props-3d.test.mjs tools/scenes-3d.test.mjs \
      tools/props-judge.test.mjs

`.blend` and `.fbx` come from Blender's own exporters (`pip install bpy`
in a venv outside the repository, as lab/cap-blender does).
