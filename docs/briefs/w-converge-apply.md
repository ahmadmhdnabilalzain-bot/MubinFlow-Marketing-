ROLE: WORKER

# W-CONVERGE-APPLY: build the convergence fix from its specification

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The website-concept step takes 20 to 40 minutes and about USD 10 per
repair: the maker cannot see the gates before it submits, is told one
fault at a time, re-sends the whole 60 to 75 KB document for a
one-field fix, and the reviewer re-reads everything. The repair loop
stays (owner: "lets understand and fix why it takes so long"); each
repair must become fast and cheap. A Fable session diagnosed it and
wrote the specification; you build it (owner rule 4yd: Fable writes
the spec only, a Sonnet or Haiku worker applies the fixes).

## Goal

Implement `docs/plan/w-converge-spec.md` on branch `claude/w-converge`
exactly, in its order. It covers: the pre-submit `artifact_check`
tool (same check code as `artifact_submit`, every fault at once,
files nothing); one gate rule list per step, generated into the maker
and reviewer text; gate lists read from the order's brief, never a
fixed "8 products / 6 coming" rule (owner 4ya: mubinflow.ae shows
only its two live products); field-level patch submission (a
one-field repair re-sends that field only); the reviewer re-checks
only patched fields plus what a patch could break; the fixture replay
of attempts 11 and 12; the mistakes entry with its test (4pt).

If the spec is wrong, impossible or silent on something that matters,
stop and report it to the lead; do not guess.

No gate is loosened, removed or skipped (4lc, 4xx). No paid call of
any kind: model steps are recorded stand-ins in tests (4sm). The lead
runs the live order.

## Out of scope

jobs/**, spend/, lab/w-site-mubinflow/**, LEDGER.md, HANDOVER.md,
apps/web.

## Checks

Every test the spec names, then `node --test tools/*.test.mjs`
(summary only; name any failure that also fails on the base branch),
vitest and `tsc --noEmit` in any package you touch,
`node tools/check-lines.mjs`. The fixture replay is the proof: file
its output in docs/verification/w-converge-apply.txt.

## Branch and report

Work on a new branch `claude/w-converge-apply` from
`origin/claude/w-converge`; push there only; no pull request. Push at
least every 30 minutes. Time limit 2 hours. Stop and report when
blocked; do not loop on one failure more than twice.

Report: docs/verification/w-converge-apply.txt (what was built, files,
tests with counts, the replay result: which refusals of attempts 11
and 12 the check would have caught before submit, the size of a
one-field patch against a full re-send, anything not done), then
send_message it to the lead session
`session_01VEtrwk35GCShxK7z6Jiygu`.
