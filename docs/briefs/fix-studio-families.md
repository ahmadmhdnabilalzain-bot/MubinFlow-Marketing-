ROLE: WORKER

# FIX-STUDIO-FAMILIES: register the four new studio families

Goal: four video families are merged into the integration branch but
not yet registered: write-on, path-morph, data-race (bar race) and
text-warp. Because of that, tests/families.test.ts fails and their
rendered cases do not run.

Done when:
- All four are listed in packages/studio/src/families/index.ts
  (`import { family as … } from './<folder>'`, then added to FAMILIES).
- tests/families.test.ts lists every folder, and its title matches the
  count.
- `npm run gen` has been run and the regenerated catalogue committed.
- The whole studio suite passes (tests/rendered.test.ts included), as
  does tsc on both studio configs.
- The live proofs run through the real renderer:
  - lab/cap-map/video-b/cm-vb-writeon/run.mts
  - lab/cap-map/video-b/cm-vb-path-morph/prove.ts (through the
    renderer this time, not only renderPng)
  - lab/cap-map/video-b/cm-vb-bar-race/make.mjs
  - lab/cap-map/video-b/cm-vb-text-warp/proof.mts
- Each family's docs/verification file has the results appended.
- `node tools/check-lines.mjs` and `node tools/pool.mjs ingest-check`
  pass.

In scope: packages/studio/src/families/index.ts,
packages/studio/tests/families.test.ts, the generated catalogue, the
four lab folders and their verification files. Out of scope:
everything else. Do not change the families' own code unless a test
proves a bug; if it does, fix that at the cause and name it.

Decided: the lead authorises the edit to src/families/index.ts for
this unit only. No paid calls. Do not judge the look of the output
(4tr).

Branch: claude/fix-studio-families, from
origin/claude/magical-wright-yhgtbn. Push there only; open no pull
request. Time limit: 60 minutes.

Report (send_message to session_01MHFn2qZfGw49HcEZ9PSRiG): the files
changed, the test counts before and after, the proof outputs, and
anything left open.
