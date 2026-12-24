# Playbook: build Meta (Facebook and Instagram)

## Trigger

The plan includes Meta for lead generation, sales or reach.

## Inputs

`paid-media-plan`, `copy-deliverable`, `design-deliverable`,
`research-dossier`, `landing-page-build`, `qa-report`, pixel and
Conversions API status, customer list.

## Campaigns package: how the work runs

The client connected its accounts with one click and keeps ad spend
on its own ad account. First check the profile and its settings and
fix what is wrong. Then ask the client whether it has something in
mind to promote; if not, choose the post or reel to boost, the
campaign's aim and where people go: the booking link or WhatsApp the
client chose at intake. Answer comments and DMs only if the client
said yes, within the reply sheet it confirmed; WhatsApp stays out.
Escalations go to the client and the account manager. Record
engagement before the first campaign and after.

## Steps

0. Foundations: ownership, roles, two-factor sign-in, domain, payment and
   pixel install are settled per
   [account setup](meta-account-setup.md). Done when its quality gate
   passes. Also write the five prerequisites before any build: objective,
   audience, placements, budget and timing, creative [judgment].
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
   ([audiences](../frameworks/audiences.md)). Prospecting and
   retargeting go in separate campaigns, with the creative per step in
   the [retargeting ladder](../frameworks/meta-retargeting-ladder.md).
5. Budget and bid: enough for the learning volume in
   [bidding](../frameworks/bidding.md) per ad set. Done when daily budget
   times 7 divided by target CPA is at least 50, else merge ad sets or
   use a higher-funnel event [S3]. Choose campaign budget or ad set
   budgets, and the bid strategy, by the rules in
   [Meta bids and budgets](../frameworks/meta-bid-and-budget.md); write
   the choice and the reason in the build.
6. Creative: plan concepts as in
   [Meta Andromeda](meta-andromeda.md): genuinely different concepts, not
   near-copies; where the client chose both languages, separate ads,
   not translated overlays. The old "3 to 6 concepts" rule is retired. Give each
   concept
   a funnel stage, a format and an angle from
   [formats and test order](meta-creative-formats.md). Done when the plan
   names the stage, hook, format and angle of each concept.
7. Placement: automatic by default, because the system seeks the lowest
   average cost across placements, not in each; review the breakdown
   after 7 days ([frequency](../frameworks/frequency-placements.md))
   [judgment].
8. Naming and UTMs per the measurement pack. Message-match each ad to its
   page ([message match](../frameworks/message-match.md)): the offer,
   price and words repeat on the page.
9. Upload paused at least a working day early: review usually finishes in
   24 hours but can take longer, and any edit to targeting, creative,
   optimisation or billing event restarts it [S158]. Approved ads can be
   re-reviewed later after reports or hides, so keep copy within policy
   [S159]. Check the preview in each placement and each language; run the
   [pre-launch checklist](../checklists/pre-launch.md).

## Decision points

- Learning limited after 7 days: fix in the order the platform lists:
  combine ad sets, widen audience, raise budget, raise cost control,
  move to a more frequent event [S3].
- Do not edit a live ad set in its first week unless a rule is
  breached; any targeting, creative or event change resets learning
  [S4].
- Attribution: record the setting (for example 7-day click, 1-day
  view) in the build [S5]. A campaign can hold ad sets with different
  settings, so read the setting per ad set [S173]. Pick one setting for
  judging results and keep it; never switch windows to find a flattering
  number. View-through windows were reported as being cut back in 2026;
  read the setting name actually shown in the account [unverified].
- Weekly: reconcile platform results with the client's record
  ([attribution](../frameworks/attribution.md)); read cost per result
  together with spend, because a higher count at a higher cost can be
  worse [judgment].
- Rules inside Ads Manager: only as in
  [automated rules](../frameworks/meta-automated-rules.md).

## Quality gate

Event match quality 6 or more on the main event [judgment]; no policy
risk flagged; spend cap set.

## Output

`campaign-build` block for Meta.

## Failure modes

- Boosted posts used as campaigns: no event optimisation.
- Too many ad sets splitting a small budget.
- Prospecting and retargeting in one campaign: the cheap pool eats the
  budget.
- A cost goal or bid cap set from a hunch; delivery collapses.
- Cash-on-delivery orders counted as purchases though returned: import
  delivered orders instead.

## Retired names and numbers (do not teach or plan with them)

- Objectives: only Awareness, Traffic, Engagement, Leads, App promotion
  and Sales are current [unverified]; reach, video views, store visits,
  catalogue sales and page likes are old names. Power Editor, Canvas,
  Instant Articles and right-column placements are gone or renamed.
- "Business Manager" is now the business portfolio; "campaign budget
  optimisation" is Advantage+ campaign budget [S149].
- A tiny test budget "is enough": below the learning sum it only buys
  noise ([Meta bids and budgets](../frameworks/meta-bid-and-budget.md)).
- Frequency of 5, CTR of 1% or ROAS of 2 as universal rules: read each
  against break-even and its own trend [judgment].
- A fixed text-on-image share: the old grid rule was dropped; legibility
  and clutter still count.
- 16:9 as the video default and US cost-per-thousand charts: the specs
  pack and AED plans replace them.
- Pods, bought likes and follow-for-follow, fake scarcity and fake
  screenshots are rejected in any plan
  ([formats](meta-creative-formats.md)).

## Spend guardrail

Daily cap from the plan; account spending limit set to the agreed cap
itself, diarised for its manual reset because at the limit every ad
pauses while Ads Manager still shows it active [S156][S40500]; no budget change
above 20% in 7 days.

## Effort

Three to four hours for a first build.
