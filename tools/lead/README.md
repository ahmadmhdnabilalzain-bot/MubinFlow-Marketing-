# Lead helpers

Small scripts the lead uses to join work, watch runs and look at a built site.
Run them from the repository root. The browser ones need `pnpm install`.

## Joining a worker's branch

- `join.sh <branch> [worktree]`: merges `origin/claude/<branch>` without a
  commit and keeps our side of generated files.
  `bash tools/lead/join.sh w-example`
- `finish.sh "<message>" [worktree]`: resolves the known conflicts and commits,
  or lists what is left. Put the commit's last lines in `COMMIT_TRAILER`.
  `bash tools/lead/finish.sh "Join w-example"`
- `resolve.py [--ingests]`: the conflict rules `finish.sh` uses.
  `python3 tools/lead/resolve.py`
- `regen.sh [worktree]`: regenerates, registers, checks and stages.
  `bash tools/lead/regen.sh`

## Watching a paid run

- `peek.sh <spend.jsonl> <order> [rows] [log] [since HH:MM]`: money spent and
  the latest steps.
  `bash tools/lead/peek.sh spend/2026-12-22.jsonl my-order 5 run.log 11:00`

## Looking at a built site

- `shot.cjs <site> <out> <page>...`: desktop and phone screenshots.
  `node tools/lead/shot.cjs dist/site /tmp/shots en/index.html`
- `wide.cjs <site> <width> <page>...`: what sticks out sideways.
  `node tools/lead/wide.cjs dist/site 320 en/index.html`
- `weigh.cjs <site> [page]`: download weight and heaviest files.
  `node tools/lead/weigh.cjs dist/site en/index.html`
- `fold.cjs <site> <out> [page]...`: the pictures the site reviewer is shown.
  `node tools/lead/fold.cjs dist/site /tmp/fold`
- `vitals.mjs <site> <report.json> [pages]`: Lighthouse as the build judges it.
  `node tools/lead/vitals.mjs dist/site /tmp/lh.json /en/`
- `sheet.py <out.png> <columns> <width> <picture>...`: pictures side by side
  (needs Pillow).
  `python3 tools/lead/sheet.py /tmp/s.png 3 400 /tmp/shots/*.png`
- `replay.mjs <out> <job> [unit=saved.json]...`: a free replay of a site build
  from saved page designs.
  `node --import tsx tools/lead/replay.mjs /tmp/r jobs/my-site
  page-home=page-home-0123.json`
- `push.sh`: the only way the lead pushes. Runs the pool, line, name and
  weak-test checks side by side and pushes only when all pass.
  `bash tools/lead/push.sh`

## Proving a hash

- `prove.mjs <hash> [--only a,b] [--background] [--plant red,hang]`: a fresh
  work tree of that hash, an install, then every part with its own log in
  `../prove-<hash>/`; the table is `table.md` there. A part cut by its limit
  is `NOT RUN`; the same command goes on after a restart.
  `node tools/lead/prove.mjs origin/main --background`

