ROLE: WORKER

# FIX-CUTS: no owner rule is cut from a service by guesswork

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## The fault

`tools/lib/pool-ledger-cuts.mjs` cuts lines of the rules digest
(`docs/ledger/rules-in-force.md`) from each service's copy. Its
`cutOf` drops a ledger entry from every agent service when the entry
has no record in `org/ledger-map/` ("a fact or a record: for the
lead"), and drops it from a service when a word match (`governs`)
says it names other services only. Result on the integration branch:
the website copy (`pool/website/order-steps/docs/ledger/
rules-in-force.md`) lacks 4qq ("pricing and payment are parked") and
4un ("paid ads campaign management only"). The exam check
`tools/pool-exam.test.mjs` "six services, 10 to 15 cases each, every
one sittable" fails on web-02, web-03, web-08 for this reason. Audit
check 7 passed only because it uses the same `governs` logic.

Owner rules: 4ut ("common knowledge that is needed in every service
is duplicated"), 4uy (agents actually follow the rules; read LEDGER
entries 4ut and 4uy only).

## Done when

1. Default include: an entry is carried by every agent service unless
   it is cut for a stated reason. Allowed reasons only:
   - the entry is the lead's conduct or the repository (`isLeadRule`),
     or an explicit fact row, by its record's class in
     `org/ledger-map/` (no record means include, never cut);
   - the entry is listed in a new reviewed file
     `org/pool-rule-scope.json` (id, services, why), and its why
     names the owner's ruling that limits it. Start the file with no
     rows; add a row only where the entry clearly governs one
     service's work and carries no boundary (a boundary rule, such as
     what a service does not do, what is parked or held, prices,
     UAE only, the judging and making holds, stays in every service).
2. Audit check 7 (`tools/lib/pool-audit-owner.mjs` or its caller)
   checks against the same reviewed file, not against `governs`: an
   entry missing from a service copy without a row is a fault.
3. A regression test: 4qq, 4un, 4uo and 4fq reach all six service
   copies; a planted entry with no record reaches all six.
4. `node --test tools/pool-exam.test.mjs` passes (all six services
   sittable); `node tools/pool.mjs audit --full` keeps checks 1, 2, 4,
   5, 6, 7 at 0; `node tools/build-pool.mjs --check` current; the
   pool tests you touch pass; `node tools/check-lines.mjs`.
5. Report check 8 door sizes before and after.

## Scope

In: `tools/lib/pool-ledger-cuts.mjs`, `tools/lib/pool-audit-owner.mjs`
and `tools/lib/pool-audit-ledger.mjs` as needed,
`org/pool-rule-scope.json` (new), their tests, the left-out row for
the new json if the coverage check needs one. Out: the door's
retrieval (FIX-REACH owns `tools/lib/model-door.mjs` and passages),
pack texts and map rows other than the digest's (FIX-PACK-TEXT),
`evals/`, `HANDOVER.md`, `LEDGER.md`.

## Branch and report

Branch `claude/fix-cuts` from `origin/claude/magical-wright-yhgtbn`;
push there only; no pull request. Time limit 60 minutes. Live proof:
`node tools/pool-exam.mjs reach website` and the exam check output in
`docs/verification/fix-cuts.txt`. Report: what changed, the test and
audit outputs, the door sizes.
