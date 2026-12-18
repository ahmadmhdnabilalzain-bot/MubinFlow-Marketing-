ROLE: WORKER

# w-spend-rule: the owner's "no cap" rule in code; inputs read from the
# signed brief's own version

Branch: none of your own. Work in the lead's tree on
`claude/keen-hawking-l3f8cw`; do not commit, stash or push. Report to
the lead as your final message. Time limit: 60 minutes.

The coded flow this serves: `tools/visual-flow.mjs make <order>
website-concept` and every make step that runs an agent through
`runStep` in tools/lib/make-host.mjs.

## Why

The real order's concept run was refused:
`make-run-failed: creative-director: the run failed: limit: cost
estimate (spent 6118490, next turn 255281, limit 6000000 micro-USD)`.
`LIMITS.maxCostMicros` in tools/lib/make-host.mjs caps every agent run
at USD 6. The owner ruled (LEDGER 4qb, 18 Dec): no spending cap on
anything until the order is finished. The rule was filed as "nothing
to gate"; the cap in code broke it. (am-21)

The same run's first review also found that the business read was
made on client brief v2 while the signed brief is v4: the agents
worked from a stale read. (am-22)

## Decisions (made; do not reopen)

1. **Spend rule in the order (am-21).** An order may hold
   `spend: { cap: 'none', until: 'order-finished', by, said, date }`.
   Add a command `node tools/visual-flow.mjs spend <order> --no-cap
   --by <who> --said <words>` that records it (and `--cap <usd>` that
   sets `cap` to a number), logging a client/owner event the way
   `amend` does (tools/lib/visual-flow-amend.mjs is the model).
   `runStep` reads the order's rule: with `cap: 'none'` the per-run
   cost limit is lifted (no cost limit); with a number, that number;
   with no rule, today's USD 6 default. Turn and time limits stay.
   Usage is still logged and reported per call; `estimateUsd` for a
   no-cap run uses the default as an estimate only.
   If the order schema is strict, add the optional field to the
   contract and regenerate (`pnpm gen`); the store-replay guard
   (tools/store-replay.test.mjs) must still pass.
2. **Stale business read (am-22).** Find what the business read records
   about the brief it was made from (order.businessRead, the read's
   file header, its make record). If it records the brief version: the
   concept make refuses before any paid call when that version is older
   than the signed client brief's, naming both versions and the command
   that remakes the read. If it records nothing: make the business-read
   step record the brief version it read from now on, and the gate
   treat "no version recorded" as stale. Code, not text.
3. **Known review faults as maker rules (am-23).** Add to KEEP_NOTE in
   tools/lib/make-concept.mjs (or a note file beside it) one short
   rule each, for every client:
   - `pagePicture.prompt` describes every layout row down to the
     footer, gives footer lines word for word, and places each named
     screen file as supplied; it never asks the image model to draw an
     interface;
   - a Live mark always names its product ("Live · <product>");
   - every text colour is named with the ground it sits on, and meets
     WCAG AA contrast;
   - Arabic display type has line height at least 1.2 and no negative
     tracking;
   - name the type families (Latin and Arabic).
   Where the document stores these as structured fields (palette hex
   pairs, type line heights), add a gate that measures them (AA
   contrast from hex; Arabic line height) with a pass and a fail case.
   Where it does not, the note alone; say which in the report.
4. Add am-21, am-22, am-23 to org/mistakes-of-agents.json in the
   existing shape. Correct the 4qb row in org/ledger-map/4lc-4mx.json:
   class rule, grade enforced, evidence naming the code and test.
   JSON written with indent 1, ensure_ascii false, trailing newline.

## Out of scope

Any live or paid call. tools/lib/make-host.mjs has one other change in
progress (uaeToday, am-20, by another worker): keep it, and touch only
the limits path there.

## Done when

- Tests show: a no-cap order runs with no cost limit; a numbered cap
  and the default apply; the spend command records and logs; a stale
  business read refuses before any paid call; each new gate passes a
  good and fails a bad concept; tests name am-21, am-22, am-23.
- These pass and you paste their last lines: `node --test
  tools/*.test.mjs`, `node tools/check-lines.mjs`, `pnpm gen:check`,
  and if the contract changed, `pnpm -C packages/contract exec tsc
  --noEmit` and its vitest.
- Lines at most 80 characters; files about 300 lines; functions about
  30. British spelling.

## Report

Files changed, test counts, what the business read records, and
anything the brief got wrong.
