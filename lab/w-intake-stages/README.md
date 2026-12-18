# Staged intake questions: proofs and live runs (LEDGER 4pj, 4kg)

Unit w-intake-stages, 18 December 2026. The order conversation of each
service asks the owner's set questions in five stages
(`org/intake/<service>.json`, ten services); the gates refuse an order
while a required answer or the sector is empty, no reference site or
style direction is given, the assets flag is unrecorded, or the client
has not typed "Confirmed" on the current deliverable list.

## Proofs

- `faults.txt`: one planted fault per rule, each seen to fail the
  tests and seen to pass again once removed (`plant.py`, run from the
  repository root).

## Live runs (real chat loop, Sonnet agent, Sonnet reviewer, Sonnet client)

`live-run.ts <profile> [max-usd] [resume.json]` (from `packages/runner`,
`NODE_USE_ENV_PROXY=1 node --import tsx ../../lab/w-intake-stages/live-run.ts
a-dental-new-site 0.85`). Every model call goes through the usage gateway
(`tools/lib/usage.mjs`, `gatedCommand`): `jobs/usage.jsonl` holds one line
per call (88 paid calls, USD 2.7538 in all; no judge call, no picture).
Each folder in `live/<profile>/` has `transcript.md`, `chat-state.json`,
`score.json` and, once signed, `signed-intake.json`, which passes
`signedIntakeProblems` (`[]`) in all three.

| run | service | result | cost USD |
|---|---|---|---|
| a-dental-new-site | website | signed; 2 sites kept; copy flagged missing | 0.705 |
| b-cleaning-nothing | website | signed; no sites, direction picked; copy, photos, logo flagged | 0.541 |
| c-studio-social | organic-social | signed; 2 Instagram handles kept as handles; copy flagged | 0.680 |

Second round (lead's three fixes: merge of w-ref-sector, no invented
addresses, copy wording): (b) and (c) were run again; the first versions
are in `live/earlier-pass/` (b-1, c-1: before the fixes; c-2: the agent's
reply was refused by the runner's own shape check, which still wanted a
`url`, fixed, then (c) was carried on from c-2's saved state). A (c) run
cut off by my own time-out before it finished (about USD 0.40) is in
`jobs/usage.jsonl` only. Metered in all: 145 paid calls, USD 4.371 (round
one 2.754, round two 1.617).

Two earlier passes of (a) failed and are kept in `live/failed-attempts/`
(attempt 1, USD 0.154, was overwritten: the agent wrote the client's
"no website yet" as the site fact and the code refused it four times).
Attempt 2 (USD 0.964): the agent asked for "Confirmed" before it had
settled the brand source, so the confirmation came too early. Both led to
fixes (the site fact is a web address or exactly `none`, now said in the
reply tool and the rules; the read-back is the last turn, the one in
which `ready` is set). Attempt 3 (USD 0.507) was carried on from its saved
state so the paid turns were not asked again; its cost is part of (a)'s
0.705.

## What the runs showed

- (a) A client with a logo and photos but no text: copy flagged, two
  sites stored. The SVG logo could not be read (no reader was wired in
  this lab run). This run predates the sector merge and the handle rule.
- (b) No reference sites: the agent showed the three directions and the
  client picked `warm-minimalist`. All three assets flagged (copy now
  asked about) and the asset plan gives placeholder copy, Nano Banana 3
  pictures marked as placeholders, and the logo service first.
- (c) A social-media order: no site survey, no brand source, service
  `organic-social`. The client typed two Instagram handles and the signed
  intake keeps them as `{handle, platform}`; no address was made up and
  `captureBenchmarks` captures no page for a handle. The reviewer said no
  once (dates for the client's tasks) and yes after the agent fixed it.
- The sector is the merged w-ref-sector record (`sector`, `sectorWords`),
  asked first; the staged set does not repeat it.
- Not run live: the capture of benchmark pages into the private
  references repository (`tools/client-benchmarks.mjs capture`).
