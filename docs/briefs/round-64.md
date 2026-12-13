ROLE: WORKER

# Round 64: one chain from the shop's site to the paid preview

Owner direction: `LEDGER.md` 4ez (the 12 steps), 4fa (download,
one report per piece, the last 30 posts), 4dc (best upload size, no
4K unless asked), 4cl (price = cost x 5), 4ev and 4eg (no paid or
live call until the build is done). Base branch `claude/r64-base`.

Rounds 63 and 66 built each step as its own package with its own
tests: `shop-read` (1), `rival-find` (2), `ig-fetch` and `ig-study`
with per-piece dossiers (3 to 5), `beat-gate` (6), `package-plan`
(7 and 8), `spec-cost` (9 and 10), and the payment gate and
revisions in `engine`, `queue`, `marketing`, `worker-service` and
`apps/web` (11 and 12). This round joins them and closes the gaps
the units reported. Four units with file sets that do not overlap;
C3 starts after C1 and C2 are merged.

## Rules for every unit

- No live call to any outside service and no key. Every outside
  service stays behind its interface with a recorded adapter for
  tests and a live adapter that is off unless switched on.
- Fixtures are written by you or made with ffmpeg test sources.
  Nothing downloaded from any site is committed.
- The test case is the invented "Nursery Nook" (Dubai baby
  furniture) with invented rivals, as in round 63. No client names.
- Lines at most 80 characters, files about 300 lines, functions
  about 30. British spelling. No claim of compliance anywhere.
- Checks: `npx tsc --noEmit -p .` and `npx vitest run` in every
  package you touch, `node tools/check-lines.mjs`,
  `node --test tools/*.test.mjs`. Run `npm run gen` if you change
  anything it generates, and commit the result.
- Time limit 3 hours. Push only to your branch, open no pull
  request, report to the lead with send_message: what was built,
  files, check results with counts, and anything the brief got
  wrong.

## C1 social-chain: steps 1 to 10 as one call (new package only)

Files: new `packages/social-chain` only.
- `runSocialChain(input, seams)` takes the client's site address,
  handle and package choice (9, 17 or 30 posts a month) and runs:
  shop read and profile; rival search and the top five verified
  rivals; the study of the client's and each rival's last 30 posts
  with a dossier per piece; the bar per `PieceKind` and dimension
  from the dossiers; the package plan moved by the study; the media
  spec and cost; the price (x5, next AED 10). Each step's output is
  the next step's input; no value is typed in by hand between steps.
- Typed result per step, with `ok`, `stopped` (a wall, too few
  rivals, no posts of a kind) and the reason. A stopped step stops
  the chain and says which step and why; it never invents data.
- A `ChainRecord` that keeps every step's output (profile, shortlist
  with evidence, study reports, bars, plan, cost sheet, price) and
  the cost of watching the videos, for the account manager's
  proposal.
- End-to-end test: Nursery Nook through steps 1 to 10 on recorded
  adapters only, asserting each step consumed the previous step's
  output (for example the plan's mix moved by the study's gaps, and
  the price equal to the sum of the cost lines x 5 rounded up).
  Plus tests for a walled rival, fewer than five rivals and an
  account with fewer than 30 posts.

## C2 money and revisions in the contract and the hosts

Files: `packages/contract`, `packages/host-prod`, `packages/engine`
(only `marketing/pay-gate.ts`, `marketing/revisions.ts` and their
tests), `packages/marketing` (only `services/revisions.ts`,
`services/pay-month.ts` and their tests), `packages/queue` (only
the resume path and its tests).
- Contract: a revision kind field (`minor` or `full`) on the client
  change record, replacing the "[minor] " and "[full] " prefixes;
  `payment` as a blocked reason; the package size stored on the
  month's plan, so the 25% rework allowance counts the package, not
  posts due.
- `host-prod`: `service-host.ts` passes `maySpend` into the
  orchestrator and the queue worker gets `spendGates(...).unit`.
- A unit held for payment resumes by itself once the month is paid;
  test it.
- A change order is created (not only refused) when a request goes
  past the allowance, with the refused piece and the reason.

## C4 seeing, judging and size limits

Files: `packages/viewer-av`, `packages/ig-study`, `packages/beat-gate`.
- viewer-av: the Gemini route uploads a local file over 14 MB
  through the Files API (resumable upload, wait until the file is
  active, then ask), recorded in tests. Small files stay inline.
- ig-study: split `buildDossier` into functions of about 30 lines;
  no change of behaviour.
- beat-gate: a `Judge` with a recorded adapter and a live adapter
  (off) that asks the viewer to compare two files blind on one
  dimension, both orders, from the dossier stills and the files.
  The measured-rule scores stay as a floor; the judge decides.

## C3 the chain inside the agency (after C1 and C2)

Files: `packages/marketing` toolhost and orchestrator services,
`packages/engine` lifecycle and artifacts, `packages/contract`
artifact shapes. Brief written when C1 and C2 are merged.
