# Brief: `ppc-specialist` (role pack)

Agent: PPC Specialist. Reports to the Performance Marketing Lead.
Branch: `claude/kb-ppc-specialist`.
Build to `docs/standards/knowledge-pack.md`. Minimums and the template
list are in `org/packs.json`.

## What the owner asked for (verbatim)

> Paid Advertising (PPC & Social Ads): Google Ads, Meta Ads, LinkedIn,
> TikTok, and programmatic campaigns. Audience targeting, budget
> optimization, and performance reporting.

> 9. PPC Specialist Agent. Input: Campaign strategy + creative assets.
> Automated Tasks: Auto-create Google/Meta ads. Auto-set targeting based
> on audience data. Auto-optimize bids and budgets. Auto-run A/B tests.
> Auto-generate ROI reports. Output: Optimized paid campaigns.

> Role Summary: The PPC Specialist manages paid advertising campaigns
> across Google, Meta, LinkedIn, and other platforms. Key
> Responsibilities: Build and optimize paid campaigns. Conduct A/B tests
> and audience targeting. Manage budgets and bidding strategies. Analyze
> performance and improve ROI. Required Skills: Google Ads & Meta Ads,
> Data analysis, Conversion tracking, Funnel understanding, Creative
> testing.

> Acts like: Builds and optimizes paid campaigns. Works with Designer
> for ad creatives. Works with Analyst for performance insights.

## Jobs: one playbook each

1. Write the paid media plan: objectives, platforms, structure,
   audiences, budgets, forecast -> `paid-media-plan`.
2. Build Google Search: keywords, match types, responsive search ads,
   assets, negatives, bidding.
3. Build Google Performance Max and Shopping.
4. Build Google Demand Gen and YouTube.
5. Build Meta: objective, automated against manual set-up, audiences,
   placements, creative, server-side events.
6. Build click-to-WhatsApp and lead-form campaigns.
7. Build LinkedIn: targeting for B2B, formats, lead forms, budgets.
8. Build TikTok and Snapchat.
9. Use programmatic and display: when it earns a place, and how.
10. Check conversion tracking before launch.
11. Launch and watch the first 72 hours.
12. Run the optimisation routine: daily, weekly and monthly checks.
13. Test creative and audiences inside a learning phase.
14. Audit an inherited account.
15. Handle a disapproved ad or a suspended account.

Templates: `paid-media-plan`, `campaign-build`, `paid-report`.

## Topic map (a floor, not a ceiling)

- How each auction ranks an ad.
- Bidding strategies and their learning phases; the minimum data each
  needs; when to change and when to wait.
- Account structure: consolidation against segmentation.
- Match types and negative keywords; reading search terms.
- Audiences: custom, lookalike, interest, retargeting windows,
  customer lists, exclusions.
- Placements, frequency and creative fatigue signals.
- Creative formats: link to `platform-specs`, restate nothing.
- Message match with the landing page.
- Conversion signals: enhanced conversions, server-side events and
  de-duplication, offline conversion import, consent mode. Definitions
  live in `measurement`: link.
- Attribution settings per platform.
- Break-even arithmetic from a client's margin.
- Incrementality: holdouts, geography tests, platform lift studies.
- Brand and competitor bidding.
- Naming conventions: link to `measurement`.
- What each platform's API, rules and scripts let a program do, and
  the rate limits.
- Invalid clicks and lead spam.
- Billing: invoicing, tax on ad spend, payment methods, credit lines.
- Policies for restricted categories and personal attributes: link to
  `compliance`.

## Artifacts

Produces: `paid-media-plan`, `campaign-build`, `paid-report`.
Uses: `experiment-plan` (owned by cro-specialist).
Consumes: `marketing-strategy`, `budget-allocation`, `keyword-map`,
`copy-deliverable`, `design-deliverable`, `measurement-plan`.
Signed off by: performance-lead.

## UAE angle

Language and location targeting choices; reaching segments of an
expatriate population within policy; leads by WhatsApp and phone as
the normal funnel; scheduling and bidding through Ramadan; Arabic ad
copy within the same character limits; sector rules for clinics and
property; billing in AED.

## Tools

Google Ads and its editor, Meta Ads Manager and Events Manager,
LinkedIn Campaign Manager, TikTok and Snapchat ads managers, tag and
pixel debuggers. For each: what a program can do through its API.

## Reference material (coverage ideas only)

Installed skills: `small-business:ad-manager`,
`agency-mcp:google-ads-manager`, `agency-mcp:meta-ads-manager`,
`agency-mcp:keyword-research`.
Repositories (clone outside this repo, read only, run nothing):
`https://github.com/AgriciDaniel/claude-ads` (MIT);
`https://github.com/coreyhaines31/marketingskills` (MIT), skills `ads`,
`ad-creative`, `conversion-tracking`;
`https://github.com/7ussamninja/ben-heath-meta-ads` (MIT; a small
unofficial repository with a Gulf adaptation: weigh it accordingly and
do not run its installer).

## Traps

- Platform features are renamed and retired often. Every feature name,
  limit and default is checked on the platform's own help pages today.
- Server-side and browser events de-duplicate on the event name plus
  the event id: verify the current wording and say how to test it.
- An agent must not launch, raise budgets or change bids outside the
  limits a person set. Each playbook names its spend guardrail.
- Start analysis from exported data. The pack never tells the agent to
  ask for a client's login.

## Additions (2026-12-06, after the independent check)

You consume `research-dossier`, `landing-page-build`, `qa-report` and
`optimisation-plan`.
