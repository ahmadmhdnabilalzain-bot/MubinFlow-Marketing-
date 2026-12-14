# U-revision-on-us: the free revision is ours; get it right first time

ROLE: WORKER

Branch `claude/u-revision-on-us`, from `claude/adoring-franklin-htqrwx`.
Time limit 90 minutes. Push within 30 minutes. Open no pull request.
Report to the lead session `session_01CnH9wt6XhAcUhHV3HNiWX3` with
`send_message` when done or blocked: files changed, checks with output.
Do not reuse branch `claude/u-free-revision`; it is dropped.

Read first: `CLAUDE.md` (Worker, Everyone); `LEDGER.md` 4fu, 4ft,
4gg; `skills/costing-analyst/frameworks/retries-and-rejects.md`.

## Decisions already made (owner, LEDGER 4gg)

1. The one free revision per piece is on the agency. It is never a
   line on the cost sheet or the quotation; the cost x 5 is what
   covers it. Paid rounds beyond it stay as they are (own line when
   sold). The 1 / 0.9 generation allowance stays.
2. The agency avoids revisions by working smart: the aim is that the
   first delivery is accepted.

## Work

1. Costing pack: state decision 1 plainly where revisions are costed
   (`retries-and-rejects.md`, the cost-sheet checklist, the method).
   Add the wrong answer "a free-revision line on the sheet" to its
   common mistakes. Totals do not change.
2. Every pack that mentions the free revision (find them with
   `grep -rn -i "free revision" skills`): make sure none prices it or
   adds it to a quotation; fix any that does. Do not rewrite text that
   is already right.
3. First-time-right: one framework,
   `skills/creative-director/frameworks/first-time-right.md`, linked
   from the creative director's, account manager's and client
   onboarding's SKILL.md (one line each). It lists, in order, what
   stops a revision before anything is made: the brief read back to
   the client in plain words with reference examples; the direction
   (references, look, words on screen) approved before making; the
   preview of 4ft before the final; feedback taken as one consolidated
   list from one decision-maker; the checks the quality reviewer runs
   before the client sees anything; and, after any revision, the cause
   recorded so the same miss is not repeated. Ground each step in a
   recognised industry practice (creative brief sign-off, approval of
   the concept before production); no invented statistics.
4. One eval: `evals/creative-director/scenarios-ftr.md` and
   `rubric-ftr.md`, 3 cases (a vague client brief, a client who wants
   to skip the direction approval, a revision caused by a missed
   brand rule).

## Scope

In: `skills/costing-analyst/`, the free-revision lines of other packs
(only where they price it), `skills/creative-director/frameworks/`
`first-time-right.md`, three SKILL.md link lines, the two eval files.
Out: everything else.

## Checks

`node tools/validate-pack.mjs` on every pack you changed;
`node tools/check-lines.mjs`; `node --test tools/*.test.mjs` (run
`pnpm install --frozen-lockfile` first); paste the outputs.
