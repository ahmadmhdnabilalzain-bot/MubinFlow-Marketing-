ROLE: WORKER

# Quote flow rewrite: shared rules for units A1 and A2

## Why

The owner wants a quote in minutes. Every agent the service needs
plans the work before the quote, down to the final generation
prompts; after the client accepts, the agency only presses generate.
Read `LEDGER.md` 4hd to 4hh, then `docs/plan/quote-flow-design.md`
(the design map; sections B and C are the plan you apply).

## Decisions already made (do not reopen)

- E1. Packages: 12, 16, 20 pieces a month (LEDGER 4hh). Plan the
  20-piece package once; 16 and 12 are subsets.
- E2. `agency-recommendation` is the quote. `proposal` leaves the
  social-media path.
- E3. Before the quote, at most one reviewer plus the signer on every
  document. The gulf-reader checks at release, not before the quote.
- E4. `win-plan` leaves the social-media path; other services keep it.
- E5. Opus writes final generation prompts: generation-specialist
  (footage), graphic-designer (images), sound-designer (voice, music).
  The managing director also runs Opus. `org/runtime.json` belongs to
  another unit: do not touch it.
- E6. The one acceptance gate is client approval on
  `agency-recommendation`. `design-deliverable` and `rough-cut` need it.
  Strategy, guidelines and calendar approvals ride on the same click.
- E7. Rivals: the top five of each category in Dubai, from the stored
  file `org/category-rivals.json`; Dubai is the bar for every emirate.
  The trend-analyst refreshes it monthly, the strategist signs it, it
  is stale after 45 days.
- E8. Keep stage tags; change `needs`, reviewers and order only.
- LEDGER 4hf: no fixed script and no timers in code. Order comes from
  `needs`; agents reason. Code only starts agents, fetches, stores,
  shows progress and does the arithmetic.

## Rules

- Branch from `origin/claude/ecstatic-sagan-pzwc9n`; push only to the
  branch your brief names. Open no pull request.
- Lines at most 80 characters, SKILL.md at most 249 lines, files under
  about 300 lines, functions under about 30. British spelling. UAE
  only. No client names, figures or claims of compliance.
- Never hand-edit `agents/`; run `npm run gen`.
- Out of scope for both units: `org/runtime.json`,
  `skills/costing-analyst/`, `skills/document-shapes/`,
  `packages/contract/tests/`, `tools/lead-checks.sh` (other units own
  them).

## Checks

`bash tools/lead-checks.sh` must end `EXIT 0`, with the one known
failure "nothing under packages or apps was changed by this unit" and
no other. Time limit: 90 minutes. If stuck past 30 minutes on one
point, stop and report.

## Report

Send to the lead session: branch, last commit, what changed per file
group, the lead-checks tail, and anything the brief got wrong.
