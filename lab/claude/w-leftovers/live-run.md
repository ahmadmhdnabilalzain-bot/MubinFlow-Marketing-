# w-leftovers live runs, 2026-12-17

## 4mm: a real Claude command call leaves its pending line first

Real tool: `tools/lib/claude-ask.mjs` (the Claude command line, Haiku 5.5)
through `gatedCommand`, job `INT-leftovers`, cap 1 USD.

    while the command runs: [{"outcome":"pending","basis":"pending","callId":true}]
    answer: Al Quoz is a practical choice: ... | model claude-haiku-5-5 | cost 0.0007686
    after: [{"outcome":"pending","basis":"pending","costUsd":"unknown","sameCall":true},
            {"outcome":"ok","basis":"reported","costUsd":0.000769,"sameCall":true}]
    one line a call: 1

The pending line was on disk while the command ran; the answer line closed
it under the same call id. Cost of the run: USD 0.0008.

## 4el, 4iq: the launch gate on a real site_check run

Real tool: `runChecks` of `packages/site-check/src/bar` (Chromium) on a plain
cafe page served locally, filed with `marketingFileSiteBar` and the launch
closed through `marketingCloseStep` with hosting, floor, approval and live
check all recorded:

    real site_check: 14 results; 4 FAIL: voids, states, canvas, pure black or white
    no site bar filed: REFUSED: not live: the site bar was not checked on version 10: ...
    site bar filed from the real run: REFUSED: not live: site_check fails "voids": largest empty 77.2% ...;
      site_check fails "states": ...; site_check fails "canvas": ...; site_check fails "pure black or white": ...

A page with failing required checks is not launched; the reasons come from the
real run.

## Not run live

- 4lh phase gate and 4ma batch path: no Meta test account and no Anthropic
  API key are on this seat (Claude runs through its command line), so both
  run against scripted seams only (packages/connect-meta tests/phase.test.ts,
  packages/queue tests/batch.test.ts).

## Item 11: the Claude command runs in a clean directory

Caller cwd held a CLAUDE.md naming a planted brand (ZEBRAQUILL); the call
went through `claudeAsk` (Haiku 5.5):

    answer: NONE | cost 0.0007

Plant: `claudeCwd` returning the caller's directory made
tools/leftovers.test.mjs fail (3 pass, 1 fail); restored, 4 pass.
