# w-council: the concept council (LEDGER 4lm steps 3 and 4, 4lp, 4ly)

Always run through the flow (LEDGER 4lc: no side doors):
`tools/visual-flow.mjs init` opens an order, `tools/visual-flow.mjs
council` runs the council and records the `council-record` only for an
accepted run. The seats are `marketingCouncilMembers` (packages/runner):
Gemini 4 Carbon creative director and two Sonnet seats.

## Run it (from the repository root)

    export NODE_USE_ENV_PROXY=1 MF_JOBS_ROOT=$PWD/lab/w-council/jobs
    W=lab/w-council

Our own site (stand-in brief, existing brand):

    mkdir -p $W/runs/client-zero
    node tools/visual-flow.mjs init $W/runs/client-zero/order.json \
      --job agency-only --stand-in-brief $W/stand-in/client-zero-brief.md \
      --brand existing --brand-file $W/stand-in/client-zero-brand.json \
      --client mubinflow --signed client-brief \
      --read lab/client-zero/work/marketing-strategy/plain-statements.md \
      --read-by marketing-strategist --read-signed-by creative-director
    node --import tsx tools/visual-flow.mjs council \
      $W/runs/client-zero/order.json --run-dir $W/runs/client-zero \
      --screens $W/stand-in/client-zero-screens.json \
      --out $W/runs/client-zero/run.json

The invented client (a client job, signed intake, job C-0001-J001):

    mkdir -p $W/runs/invented
    node tools/visual-flow.mjs init $W/runs/invented/order.json \
      --job client --intake $W/stand-in/invented-intake.json \
      --client palm-courtyard --signed client-brief \
      --read $W/stand-in/invented-business-read.md \
      --read-by marketing-strategist --read-signed-by creative-director
    node --import tsx tools/visual-flow.mjs council \
      $W/runs/invented/order.json --run-dir $W/runs/invented \
      --job-number C-0001-J001 --out $W/runs/invented/run.json

Move an earlier `runs/<name>` to `attempts/<name>-<n>` first: `init`
writes a new order. A refused council records nothing and exits 1.

## Where things land

- `runs/<name>/order.json`: the order; the `council-record` step record
  is in `records` only if the council was accepted.
- `runs/<name>/run.json`: the whole run (accepted or refused): the five
  (`picks`: draft, drafter, backers), notes, reviews, `distinct` (the
  judge's verdict per round), `bench`, per-seat cost, cited rules,
  timings, `refusedWhy`.
- `runs/<name>/members.jsonl`: every question's answer, cost, time.
- `runs/<name>/agent-events/`: the Claude seats' own run events.
- `attempts/`: earlier runs, kept (what each showed is in the commits).
- `faults/run-faults.mjs` plants one fault at a time; `faults/faults.md`
  is its last output.

## Money

The gateway cap is the `capUsd` of
`jobs/internal/INT-council/order-file/cap.json` (own site, metered
Gemini calls) and of
`jobs/clients/C-0001/jobs/C-0001-J001-website/order-file/cap.json`
(the invented client). Every Gemini call is metered into that job's
`usage.jsonl` by `tools/lib/usage.mjs`. Claude seats' costs are the
Agent SDK's own figures, in `run.json` (`seats[].costUsd`, `costUsd`).
