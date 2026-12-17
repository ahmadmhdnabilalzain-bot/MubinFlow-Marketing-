# w-kit-visual: pictures and live run (LEDGER 4kg, 4mg)

Our own pictures are tracked (`pictures/`). The side-by-sides hold rival
pictures, so they are never committed: `side-by-side/` is ignored.

Rebuild them (needs the rival captures in `lab/w-visual-evidence/shots/`,
made with `node --import tsx tools/capture.mjs <url> --out <dir>`, and
the rendered files of the live run in `/tmp/ev2`, see live-run.txt):

    sh lab/claude/w-kit-visual/build-side-by-side.sh

Live run: `live-run.txt`. Planted faults: `faults.txt`.
