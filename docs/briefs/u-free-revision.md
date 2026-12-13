# U-free-revision: the one free revision is a cost line

ROLE: WORKER

Branch `claude/u-free-revision`, from `claude/adoring-franklin-htqrwx`.
Time limit 90 minutes. Push within 30 minutes. Open no pull request.
Report to the lead session `session_01CnH9wt6XhAcUhHV3HNiWX3` with
`send_message` when done or blocked: files changed, checks with output.

Read first: `CLAUDE.md` (Worker, Everyone); `LEDGER.md` 4de, 4ez step
12, 4fu (lead's reading), 4fx; the costing-analyst pack in full
(`skills/costing-analyst/`), and `skills/managing-director/checklists/`
`plan-and-field-work-checks.md`.

## Why

Money is taken in advance and every piece carries one free minor
revision (owner). The lead's reading of 4fu, now ruled: the sheet
books that revision as cost, because it can happen. Today
`frameworks/retries-and-rejects.md` says default sheets show "none"
for revision rounds; that is wrong for the free revision.

## Decisions already made

1. Every sheet carries one free-revision line per piece: the cost of
   re-making the piece's costliest single element once (its runs and
   generations priced like the original, generation lines at 1 / 0.9),
   inside the agency total that is multiplied by 5.
2. It never includes a reshoot or any field-work line; a reshoot is a
   change order, paid first.
3. Paid revision rounds beyond the free one stay as they are now (own
   line when sold).
4. The 1 / 0.9 pass-rate allowance stays; the free-revision line is
   not folded into it and does not replace it.

## Scope

In: `skills/costing-analyst/` (retries-and-rejects, method-and-formula,
the cost-sheet checklist, templates, the worked examples whose totals
change: recompute them), `skills/managing-director/checklists/`
`plan-and-field-work-checks.md` (one check line), and
`evals/costing-analyst/` (add `scenarios-rev.md`, `rubric-rev.md`, 3
cases). Out: everything else.

## Checks

`node tools/validate-pack.mjs skills/costing-analyst` and
`skills/managing-director`; `node tools/check-lines.mjs`;
`node --test skills/costing-analyst/scripts/*.test.mjs`; every worked
example's arithmetic recomputed by a script you run (paste output).
