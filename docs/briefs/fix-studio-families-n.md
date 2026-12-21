ROLE: WORKER

# FIX-STUDIO-FAMILIES-N: register every unregistered studio family

Goal: video family folders keep landing under
packages/studio/src/families/ without being registered (each worker
is told not to touch the shared index). Register every folder that
is on disk but missing from FAMILIES at the moment you start, after
merging origin/claude/magical-wright-yhgtbn.

Find them: compare the folders in packages/studio/src/families/
with the imports in packages/studio/src/families/index.ts. List them
in your report (expected at writing: stylise, geo, particles; more
may have landed).

Done when:
- Each is imported (`import { family as … } from './<folder>'`, or
  the folder's own export name) and added to FAMILIES. A folder that
  exports components but no `family` object: read its index.ts,
  register it the way its neighbours of the same shape are
  registered, and name what you did.
- tests/families.test.ts lists every folder and its title matches
  the count.
- `npm run gen` has been run and the regenerated catalogue committed.
- The whole studio suite passes (tests/rendered.test.ts included),
  as does tsc on both studio configs.
- For each folder, its live proof under lab/cap-map/video-b/<unit>/
  runs again through the real renderer now that it is registered,
  and the result is appended to its docs/verification file.
- `node tools/check-lines.mjs` and `node tools/pool.mjs ingest-check`
  pass.

In scope: packages/studio/src/families/index.ts,
packages/studio/tests/families.test.ts, the generated catalogue, the
lab folders and verification files of the families you register.
Out of scope: everything else. Do not change a family's own code
unless a test proves a bug; then fix it at the cause and name it.

Decided: the lead authorises the edit to src/families/index.ts for
this unit only. No paid calls. Do not judge the look of output (4tr).

Branch: claude/fix-studio-families-n, from
origin/claude/magical-wright-yhgtbn. Push there only; open no pull
request. Time limit: 60 minutes. Report: the folders registered,
test counts before and after, proofs run, spend (expected USD 0).
