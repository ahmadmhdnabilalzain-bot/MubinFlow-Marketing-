ROLE: WORKER

# U-scheduling-bundles: the scheduling service and two all-in-one packages

Lead: `session_01CnH9wt6XhAcUhHV3HNiWX3`. Branch
`claude/u-scheduling-bundles` from
`origin/claude/adoring-franklin-htqrwx`. Push only there, within 30
minutes and after each item. Open no pull request. Time limit 75
minutes; check `date -u`. Run `pnpm install --frozen-lockfile` once
before the tool tests. Do the work yourself; no sub-sessions.

Read first: `CLAUDE.md` (Worker, Everyone); `LEDGER.md` 4fz, 4gg,
4gj to 4gq in full. 4gq is the decision this unit applies.

## Decisions already made (do not re-open)

1. **Scheduling is its own service** (4gq). The client gives content
   (the agency's or its own); the agency posts it at the best UAE
   times. Access is the one-click Connect (4gm) with posting rights
   only: no comment replies unless the client said yes (4gj), no ad
   spend, no account settings. The content package alone still does
   not post (4gl).
2. **Posting times**: until the account has four weeks of its own
   insights, use each platform's UAE peak hours from dated sources
   (Gulf Standard Time); after that, the account's own best hours,
   rechecked monthly. Never a claim of guaranteed reach.
3. **Price**: the scheduling API cost (per connected account per
   month, plus any per-post cost) x 5, in AED, by the existing
   formula. The owner's figure (about AED 300 to 400 a month for four
   posts a week on all platforms, under 500) is a check: if the sheet
   comes out well above it, the cost sheet says why. Use a published
   per-account price from a scheduling API of the kind the agency
   uses, dated; name no vendor in the packs.
4. **All in one**: SEO, website, scheduling, content, campaigns.
   **All in one plus full rework**: all in one plus logo and brand
   identity (a full rebrand). Each is priced as the sum of its
   services at their own formulas; no bundle discount (4ch). Ad spend
   and other pass-throughs stay at cost, outside the sum.

## Done when

1. `skills/social-media-manager/`: a playbook for the scheduling
   service (trigger, inputs, steps each with "Done when", quality
   gate, failure modes), including the peak-time method of decision
   2 and a monthly check of posted against planned. Router line in
   `SKILL.md`. `schedule-and-publish.md` and
   `content-package-handoff.md` point to it where a content client
   asks for posting. One worked example: an invented UAE client,
   one month, four posts a week across platforms, times in GST.
2. `skills/costing-analyst/`: the scheduling cost lines (framework
   or service-route lines, wherever the pack keeps per-service
   lines) and a worked example for the month in item 1, showing the
   sheet, x 5, VAT handling as the pack already does, and the check
   against the owner's range. The bundle rule of decision 4 where the
   pack prices packages (for example `estimate-a-package.md`).
3. `skills/client-onboarding/`: the service list and intake
   questions offer scheduling, all in one, and all in one plus full
   rework, as straight questions (4gj); the access checklist gives
   scheduling its posting-only Connect.
4. `skills/account-manager/`: wherever it lists services or packages
   for the client, the same list. Do not touch
   `skills/account-manager/templates/` unless a template lists the
   packages.
5. A landed test `tools/landed-scheduling-bundles.test.mjs`
   (node:test): the scheduling playbook exists and the Router names
   it; the peak-time step and the posting-only access are stated;
   the costing example's arithmetic is right (recompute it in the
   test); each pack's service list names all three new offers; no
   pack line says the content package posts.

## Out of scope

`skills/managing-director/` and the other agent packs under repair in
`docs/briefs/e1r3-fixes/` (the lead adds 4gq to the managing
director's packaging separately), `org/`, `protocol/`, `packages/`,
`agents/` (do not run `npm run gen`), `LEDGER.md`, `HANDOVER.md`. No
vendor names in packs. If an item needs a file outside scope, stop
and report.

## Checks you run and report

- `node tools/check-lines.mjs`
- `node tools/validate-pack.mjs skills/<id>` for each pack touched
- `node --test tools/landed-scheduling-bundles.test.mjs` (fails
  first, then passes)
- `node --test tools/*.test.mjs`

## Report

`send_message` to the lead: branch and tip; files changed per item;
the scheduling cost sheet's lines and total against the owner's
range; the checks with output tails; anything this brief got wrong.
