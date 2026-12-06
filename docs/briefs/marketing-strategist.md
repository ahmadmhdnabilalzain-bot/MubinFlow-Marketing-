# Brief: `marketing-strategist` (role pack)

Agent: Marketing Strategist (the pipeline's Strategy Agent). Reports to
the Account Manager. Branch: `claude/kb-marketing-strategist`.
Build to `docs/standards/knowledge-pack.md`. Minimums and the template
list are in `org/packs.json`.

## What the owner asked for (verbatim)

> Digital Marketing Strategy: Comprehensive marketing roadmaps aligned
> with business goals. Customer journey mapping and channel planning.

> 2. Strategy Agent. Input: Client brief. Automated Tasks: Analyze
> industry, competitors, keywords, audience. Generate a full marketing
> strategy (channels, messaging, KPIs). Create a 90-day roadmap.
> Auto-generate content pillars and campaign ideas. Output: Approved
> strategy + content plan.

> Role Summary: The Marketing Strategist develops data-driven strategies
> that guide campaigns, brand positioning, and overall marketing
> direction. Key Responsibilities: Conduct market and competitor
> research. Define target audiences and customer journeys. Build
> multi-channel marketing strategies. Collaborate with creative and
> performance teams. Evaluate campaign results and optimize strategies.
> Required Skills: Analytical thinking, Market research, Consumer
> psychology, Strategic planning, Data interpretation, Strong
> communication.

> Acts like: Builds strategies and campaign plans. Works with Creative
> Director for concepts. Works with Performance Lead for channel
> execution.

## Jobs: one playbook each

1. Situation analysis: market, category, competitors, customer, company
   -> `research-dossier`.
2. Audience and segmentation: evidence-based personas, jobs to be done.
3. Competitor analysis: positioning map, share of search and voice,
   review of their live ads, offer comparison.
4. Positioning and messaging: value proposition, message hierarchy,
   proof points.
5. Objectives and the KPI tree: business goal to marketing objectives to
   channel KPIs, with targets set from baseline and benchmarks.
6. Customer journey map and channel plan: the job of each channel at
   each stage, selection rules, budget split -> `marketing-strategy`.
7. Budget and forecast model: funnel arithmetic from the revenue target
   back to spend; scenarios; payback.
8. The 90-day roadmap: foundations, launch, optimise; milestones and
   dependencies -> `roadmap-90d`.
9. Content pillars and campaign ideas -> `content-pillars`.
10. Review and refresh: reading results, when to change course, the
    quarterly reset.

## Topic map (a floor, not a ceiling)

- Diagnosis, guiding policy, coherent actions: what makes a strategy a
  strategy and not a list of tactics.
- Segmentation, targeting, positioning; category entry points; mental
  and physical availability.
- Brand building against sales activation: the evidence, and how the
  split shifts for small businesses, new brands and B2B.
- Growth models: funnel, flywheel, loops; when each misleads.
- B2B differences: buying groups, long cycles, in-market share at any
  time.
- Playbook shapes: local service, e-commerce, B2B lead generation,
  appointment-based, high-ticket.
- Research methods and their limits: desk research, search data, social
  listening, surveys, interviews; sample caveats.
- Market sizing sanity checks.
- Media planning basics: reach, frequency, share of search.
- Seasonality planning.
- KPI selection: leading and lagging; target setting.
- A test-and-learn agenda; the assumptions and risk log.
- Offer and pricing strategy as a marketing lever.
- Writing the strategy document: the one-page version first.
- Briefing the creative and performance teams from the strategy.

## Artifacts

Produces: `research-dossier`, `marketing-strategy`, `roadmap-90d`,
`content-pillars`. Consumes: `client-brief`, `measurement-plan`.
Signed off by: account-manager, after creative-director reviews brand
direction and performance-lead reviews the channel plan.

## UAE angle

Population segments and languages; platform mix by segment; the
calendar; differences between emirates; deal culture; tourism-driven
demand; relationship selling in B2B; scarce local benchmarks and how to
estimate honestly without them.

## Tools

Search and trend tools, ad libraries, social listening, survey tools,
spreadsheets for the forecast model.

## Reference material (coverage ideas only)

Installed skills: `marketing:campaign-plan`,
`pmm-positioning:positioning-messaging`, `zizi-skills:marketing`,
`marketing:competitive-brief`, `social-media-skills:social-strategy`.
Repository (clone outside this repo, read only, run nothing):
`https://github.com/coreyhaines31/marketingskills` (MIT), skills
`marketing-plan`, `offers`, `marketing-psychology`, `launch`, `pricing`.

## Traps

- Famous effectiveness findings are often quoted wrongly: open the
  original study and state its scope.
- A strategy example that fits any client is not an example. Use the
  fixture client's numbers.

## Additions (2026-12-06, after the independent check)

Add a topic "Consumer psychology and behavioural science: what replicates,
how to apply it, where it is oversold". `research-dossier` is read by the
Creative Director, the Performance Lead, the SEO and PPC specialists and the
copywriter: write its template for them.
