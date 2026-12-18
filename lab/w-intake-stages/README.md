# Staged intake questions: proofs and live runs (LEDGER 4pj, 4kg)

Unit w-intake-stages, 18 December 2026. The order conversation of each
service asks the owner's set questions in five stages
(`org/intake/<service>.json`, ten services); the gates refuse an order
while a required answer or the sector is empty, no reference site or
style direction is given, the assets flag is unrecorded, or the client
has not typed "Confirmed" on the current deliverable list.

## Proofs

- `faults.txt`: one planted fault per rule (27), each seen to fail the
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
| b-cleaning-nothing | website | signed; no sites, direction picked | 0.449 |
| c-studio-social | organic-social | signed; 2 sites; copy flagged | 0.482 |

Two earlier passes of (a) failed and are kept in `live/failed-attempts/`
(attempt 1, USD 0.154, was overwritten: the agent wrote the client's
"no website yet" as the site fact and the code refused it four times).
Attempt 2 (USD 0.964): the agent asked for "Confirmed" before it had
settled the brand source, so the confirmation came too early. Both led to
fixes (the site fact is a web address or exactly `none`, now said in the
reply tool and the rules; the read-back is the last turn, the one in
which `ready` is set). Attempt 3 (USD 0.507) was carried on from its saved
state (the `resume` argument) so the paid turns were not asked again; its
cost is part of (a)'s 0.705.

## What the runs showed

- (a) A client with a logo and photos but no text: `assetsMissing` copy
  true, photos false, logo false. Two reference sites were stored as
  benchmarks (`benchmark records` in the transcript). The SVG logo was
  sent but could not be read (no reader was wired in this lab run, so the
  agent said so and asked again; the intake reader itself is not part of
  this unit).
- (b) No reference sites: the agent showed the three directions and the
  client picked `warm-minimalist`. Missing assets: photos and logo
  flagged and the asset plan gives Nano Banana 3 pictures marked as
  placeholders and the logo service first. Finding: the owner's website
  asset question named no copy, so the agent left `copy` false although
  the client had no text. The question now says "written text for the
  pages" and the rules say to ask about all three kinds; this run was not
  repeated (cost).
- (c) A social-media order: the same five stages with the social set; no
  site survey, no brand source; the signed intake is of service
  `organic-social`. The agent turned the client's Instagram handles into
  made-up web addresses; a capture of them would fail loudly, as
  `captureBenchmarks` reports a failed capture and exits 1.
- The reviewer (account manager, cold read) said yes for each brief and
  listed nice-to-haves.
- Not run live: the capture of the benchmark pages into the private
  references repository (`tools/client-benchmarks.mjs capture`): it needs
  the clone and a browser; tests cover the paths and the failure.
