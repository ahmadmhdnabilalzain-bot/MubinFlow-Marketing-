# Playbook: build Meta (Facebook and Instagram)

## Trigger

The plan includes Meta for lead generation, sales or reach.

## Inputs

`paid-media-plan`, `copy-deliverable`, `design-deliverable`,
`research-dossier`, `landing-page-build`, `qa-report`, pixel and
Conversions API status, customer list.

## Steps

1. Confirm events first: pixel and server events de-duplicate and match
   quality is acceptable ([signals](../frameworks/conversion-signals.md)).
   Done when Test events shows one deduplicated event.
2. Choose the objective by outcome: Sales for purchases, Leads for
   forms and chat, Traffic or Engagement only with a reason. Meta's
   objectives are Awareness, Traffic, Engagement, Leads, App promotion
   and Sales [unverified].
3. Choose automated or manual set-up. Advantage+ sales campaigns use
   Meta's automation when audience, placements and budget are all
   automated [S14]. Default to automated for sales with 50 or
   more purchases a month; use manual for narrow audiences, strict
   placements, or sensitive categories [judgment].
4. Audiences: broad prospecting, retargeting by window, exclusions
   ([audiences](../frameworks/audiences.md)).
5. Budget: enough for the learning volume in
   [bidding](../frameworks/bidding.md) per ad set
   ([bidding](../frameworks/bidding.md)). Done when daily budget times 7
   divided by target CPA is at least 50, else merge ad sets or use a
   higher-funnel event [S3].
6. Creative: plan concepts as in
   [Meta Andromeda](meta-andromeda.md): genuinely different concepts, not
   near-copies; Arabic and English as separate ads, not translated
   overlays. The old "3 to 6 concepts" rule is retired.
7. Placement: automatic by default; review the breakdown after 7 days.
8. Naming and UTMs per the measurement pack.
9. Upload paused; check preview in each placement; run the
   [pre-launch checklist](../checklists/pre-launch.md).

## Decision points

- Learning limited after 7 days: fix in the order the platform lists:
  combine ad sets, widen audience, raise budget, raise cost control,
  move to a more frequent event [S3].
- Do not edit a live ad set in its first week unless a rule is
  breached; any targeting, creative or event change resets learning
  [S4].
- Attribution: record the setting (for example 7-day click, 1-day
  view) in the build [S5].

## Quality gate

Event match quality 6 or more on the main event [judgment]; no policy
risk flagged; spend cap set.

## Output

`campaign-build` block for Meta.

## Failure modes

- Boosted posts used as campaigns: no event optimisation.
- Too many ad sets splitting a small budget.
- Cash-on-delivery orders counted as purchases though returned: import
  delivered orders instead.

## Spend guardrail

Daily cap from the plan; account spending limit set to the monthly cap
plus 10%; no budget change above 20% in 7 days.

## Effort

Three to four hours for a first build.
