ROLE: WORKER

# RV units: one rival-gap unit from `docs/plan/rival-units.md`

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Your unit

The session prompt names one unit id (for example `rv-site-proof`).
Its section in `docs/plan/rival-units.md` is your brief: the rows it
closes, the files it creates and changes, its tests, its needs and its
live proof. Read that section and "Rules for every unit" in the same
file, nothing else of the plan.

## The lead's rulings for every unit

- Files: create and change only the files your section names. If the
  work truly needs another file, stop and report; never touch a file
  another unit names. Shared host files (`packages/host-prod/src/
  worker.ts`, `runner-wiring.ts`, `index.ts`) and
  `packages/worker-service/src/index.ts` belong to gu-ads-wire: put
  the export or registration you need in your report instead.
- Do not edit `org/rival-gaps/*.json` or `org/workflow-gaps.json`;
  list the rows you close, with code, test and proof paths, in your
  report.
- 4tr (visual making paused): tool, component and library code is
  free to build and test. Nothing visual is generated with a model or
  an image service, and nothing is judged good; tests use small
  hand-made fixtures.
- Listening and crisis belong to the ads service (4uo): replies and
  ads live only there.
- UAE only (4fq): English, Modern Standard Arabic or Emirati Arabic;
  UAE law, calendar and market only.
- No price shown or stored (4ro). A model step uses its recorded
  stand-in (4sm). No real account, credential or person (4uo).
- Knowledge units: through `node tools/pool.mjs ingest` only (4uv), as
  "Rules for every unit" says; `node tools/pool.mjs audit --full` and
  `ingest-check` must show no new finding after.
- Checks: your new tests and every existing test file of each package
  you change (all files), `tsc --noEmit` where TypeScript changed,
  `node tools/check-lines.mjs`. A new package must be added to the
  workspace so `pnpm -r typecheck` and its tests run; do not change
  the lockfile beyond what `pnpm install` writes for it. Not the whole
  `npm run check`.
- Live proof (4kg): as your section says, in
  `docs/verification/<unit id>.txt`.
- 80-character lines, files under about 300 lines, functions under
  about 30, British spelling, no client names or figures.

## Branch and report

Branch `claude/gu-<unit id>` (for example `claude/gu-rv-site-proof`)
from `origin/claude/magical-wright-yhgtbn`, fetched fresh; push there
only; no pull request; no sub-sessions. Time limit 3 hours. Report by
send_message to the lead: files changed, test outputs, the live proof,
the rows closed with their pointers, exports or registrations needed.
