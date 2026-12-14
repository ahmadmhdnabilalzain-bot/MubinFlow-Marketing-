ROLE: WORKER

# U-org-7: the gaps U-org-6 could not close without the contract

Repository: ahmadmhdnabilalzain-bot/MubinFlow-Marketing- (public).
Start from branch `claude/ecstatic-sagan-pzwc9n` (it holds U-org-6).
Push only to `claude/u-org-7`. Open no pull request. Time limit 75
minutes. Read `CLAUDE.md` first; its "Worker" and "Everyone" rules
apply (80-character lines, British spelling, UAE only, no claims of
compliance).

## Goal

Close five gaps left open by U-org-6. Each needs a small additive
change to the contract package or to a pinned test. Every new field is
optional, so existing documents stay valid. No host behaviour change
beyond what a new optional field needs to pass through.

## Decisions (made; do not reopen)

1. **Package routes.** Add five routes to `org/services.json`:
   `content`, `scheduling`, `campaigns`, `all-in-one`,
   `all-in-one-plus-rework`. Services: content and scheduling =
   always + organic-social + standalone; campaigns = that + paid +
   paid-social; all-in-one = that + paid-search, search-optimisation,
   search-keywords, website; all-in-one-plus-rework = all-in-one +
   logo-identity. Pricing strings: campaigns and the all-in-one routes
   at x 20 on the work, the others at the standard multiple; follow
   the wording of the four routes already there. Add the ids to
   `ROUTE_IDS` in `tools/lib/routes.mjs`, the list in
   `tools/check-org.test.mjs` (~line 58), and update the pinned list
   in `packages/contract/tests/marketing-routes.test.ts` (lines 11-13).
   Changing that expectation is intended.
2. **Single-service clients need no strategy.** `scheduling` skips
   marketing-strategy, content-pillars, roadmap-90d and
   budget-allocation (route `skips`). Check that no document is left
   unreachable. `content` skips the same unless a check shows a
   content document needs one of them; then skip only the rest and
   say which in the report.
3. **Shoot rows.** Add an optional `shoots` table to
   `MarketingProductionPlanBody`
   (`packages/contract/src/marketing-art-production-plan.ts`). One row
   per shoot: `shooter` (agent id or a named outside supplier as
   text), `date` (ISO date), `place`, `items` (what is shot),
   `priceLine` (the cost-model line it is billed on, text), and
   `permit`: either not-applicable or {`authority`, `reference`
   (optional), `status` one of `needed`, `applied`, `granted`}. The
   project manager fills it. Add it to the production-plan template
   and to the project manager's pack where shoots are booked.
4. **Permits** are recorded in that shoot row's `permit`. Where the
   pack or a role text tells someone to record a filming or location
   permit elsewhere, point it at the shoot row. Leave the cost
   pass-through line as it is.
5. **Conditions found true.** Add an optional envelope field
   `conditions` to `MarketingEnvelope`
   (`packages/contract/src/marketing-envelope.ts`): a list of 1 to 20
   strings of 1 to 300 characters, each a condition of the route or
   brief that the maker found true and acted on. State it in the
   protocol where the envelope fields are listed, and in the
   hand-offs standard. Do not use `openItems` or `handOff.next` for it.
6. **Ad spend is the client's own** (follow U-org-6 item 8): fix the
   files that still say "ad spend listed apart at cost":
   `skills/managing-director/checklists/proposal-checks.md`,
   `checklists/plan-and-field-work-checks.md`, `templates/proposal.md`,
   `playbooks/pricing-and-packaging.md`,
   `playbooks/ai-package-pricing.md`;
   `skills/account-manager/playbooks/standalone-service-orders.md`,
   `frameworks/account-financials.md`;
   `skills/costing-analyst/uae.md`, `library/g5/ad-spend-rules.md`.
   Ad spend is paid by the client to the platform, never on our
   invoice and never marked up; use the wording U-org-6 used in the
   costing pack. Then grep `skills/`, `protocol/`, `org/` and
   `agents/` for any other "at cost" ad-spend wording and fix it.
7. **Contract tests.** `packages/contract` vitest shows 10 failures
   before any change (example-map and template-map tests). Find out
   why. If they are stale map entries or stale expectations, fix them;
   if a fix needs a design choice, leave them and explain in the
   report. Do not spend more than 15 minutes on this item.

## Files

In scope: `packages/contract/src/marketing-envelope.ts`,
`marketing-art-production-plan.ts`, their tests and any generated
schema or example they feed; `packages/contract/tests/`;
`org/services.json`; `tools/lib/routes.mjs`; `tools/check-org.test.mjs`;
`protocol/`; `docs/standards/` (hand-offs standard only);
the packs named above; `skills/project-manager/`; templates that show
the production plan; regenerated `agents/`. Add a test file
`tools/landed-org-7.test.mjs` that pins decisions 1, 2, 5 and 6.

Out of scope: host behaviour in `packages/marketing/` beyond passing a
new optional field through; anything outside this repository.

## Checks to run before you push

- `pnpm install` if `node_modules` is missing.
- `bash tools/lead-checks.sh` all green.
- `pnpm --filter ./packages/contract test` (or vitest in that
  package): report pass and fail counts before and after.
- Every `SKILL.md` at most 249 lines by `wc -l`.
- Regenerate agents with the repo's generator; "agent files are up to
  date" must hold.

## Report

Send it with the `send_message` tool (Claude Code Remote) to session
`session_01VEtrwkfRYFBAjnz7SUR8Mg`. Give: branch head, check results,
each decision done or blocked with file and line, and anything you
found that the lead should decide.
