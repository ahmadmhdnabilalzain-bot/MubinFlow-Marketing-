ROLE: WORKER

Standards: docs/standards/judge-standards.md

# Brief: close one gap unit from the audit

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
The unit and branch are given in your start message. Branch from
`claude/keen-hawking-l3f8cw` and push only to the branch named.
Open no pull request. Time limit: 4 hours.

## Goal and done-when

Your unit is a section of `docs/audit/gap-units.md` (`### Uxx`).
Do the following:

1. **Rows.** For each row in the unit, read the LEDGER entry and any
   later entry named in `docs/audit/gap-reconcile.md`. The later
   entry wins.
2. **Change.** Change only the files the unit lists. If another file
   must change, stop and report to the lead first. A file used by
   another unit is off limits (the units file says which files
   belong to which unit).
3. **Proof.** For every row, write the proof test the unit names. It
   must fail when the rule is broken. Plant the fault, run the test,
   record the failure output, remove the fault and see it pass.
   File these runs in `lab/gaps/<unit>/proofs.md`.
4. **Live scenario.** Run the unit's live scenario the same day
   (LEDGER 4kg): the real tool or app and a realistic case. File the
   output in `lab/gaps/<unit>/`.
5. **Ledger map.** Update the unit's rows in `org/ledger-map/*.json`
   to grade "enforced", with the evidence (file and test name).

## Decisions already made

- The ledger is the source of truth. Code follows it.
- Agents decide the content of the work. Code enforces the gates
  (order, approvals, no skipped step, spend recorded and capped) and
  the rules that must never break (LEDGER 4lc).
- Our own site goes through the same flow as a client (4ky, 4lc).
- Site copy uses no "AI" (4kl). Make no compliance, certification or
  regulator claims. UAE only (4fq). Use British spelling.
- No paid call, unless the unit's live scenario needs one. Make it
  through the metered gateway (`tools/lib/usage.mjs`, 4la) under an
  internal job with a cap of 0.20 USD.

## If the brief is wrong

If a row cannot be closed as written, stop that row and say why in
your report. Examples: the rule is unclear, it needs an owner
decision, or the file is missing. Do not guess and do not ask the
owner.

## Checks

- `pnpm install --frozen-lockfile`
- `pnpm -r typecheck`
- `npx vitest run` in each package you changed (for apps/web, add
  `--exclude "tests/e2e/**"`)
- `node --test tools/*.test.mjs`
- `npm run -s check:a`
- `npm run -s gen:check` (fix with `npm run gen`)
- `node tools/check-lines.mjs`
- `node tools/validate-pack.mjs skills/<id>` for each pack you changed

## Report

For each row:
- its new grade;
- the test that proves it and the failure it caught;
- the live scenario result;
- any row left open, with the reason;
- the checks you ran.
