# Brief: `performance-lead` (role pack)

Agent: Performance Marketing Lead. Reports to the Managing Director.
Manages seo-specialist, ppc-specialist, cro-specialist and
crm-email-specialist. Branch: `claude/kb-performance-lead`.
Build to `docs/standards/knowledge-pack.md`. Minimums and the template
list are in `org/packs.json`.

## What the owner asked for (verbatim)

> 6. Performance Marketing Lead. Reports to: Managing Director. Manages:
> SEO Specialist, PPC Specialist. Acts like: Oversees all paid and
> organic performance channels. Ensures campaigns meet KPIs. Works
> closely with Analyst for optimization.

> Strategy Development: ... Performance Lead reviews channel strategy.
> Campaign Execution: ... Performance Lead oversees everything.
> Monitoring & Optimization: Analyst tracks KPIs. Performance Lead
> adjusts campaigns.

## Jobs: one playbook each

1. Review the channel strategy: challenge channel roles, budgets and
   the realism of targets.
2. Allocate budget across channels and set pacing ->
   `budget-allocation`.
3. Set channel KPIs and guardrails: targets, floors, ceilings,
   stop-loss rules.
4. Sign off a specialist's plan (paid, SEO, test, lifecycle): the
   review checks for each.
5. Run the weekly performance review and decide changes ->
   `optimisation-plan`.
6. Diagnose underperformance, in order: tracking, traffic quality,
   creative, offer, landing page, sales follow-up.
7. Hold the launch-readiness gate: tracking, budgets, policy, creative,
   landing page.
8. Decide to scale spend up or down: the rules and the signs of
   diminishing returns.
9. Govern measurement with the analyst: attribution settings,
   incrementality tests.
10. Tell the performance story to the Account Manager and the Managing
    Director.

## Topic map (a floor, not a ceiling)

- Unit economics: acquisition cost, lifetime value, payback,
  contribution margin; computing break-even return and cost per
  acquisition from a client's own numbers.
- Blended efficiency against platform-reported return, and why the
  platforms over-claim.
- Marginal against average returns; equalising marginal cost across
  channels.
- Budget allocation methods; pacing arithmetic through a month.
- Demand creation against demand capture; how channels feed each
  other; brand-search cannibalisation.
- Creative as the main lever under automated bidding.
- Prioritising a testing roadmap.
- Lead quality: feeding sales outcomes back to the ad platforms; the
  effect of follow-up speed.
- Seasonality adjustments; auction dynamics.
- Risk controls: budget caps, anomaly alerts, change logs.
- Governing platform automation: when to accept it, how to constrain
  it, what to check.
- Weighing advice from platform representatives.
- Forecasting, with ranges.

## Artifacts

Produces: `budget-allocation`, `optimisation-plan`.
Signs off: `seo-audit`, `keyword-map`, `seo-change-set`,
`paid-media-plan`, `campaign-build`, `cro-audit`, `experiment-plan`,
`landing-page-spec`, `lifecycle-map`, `email-campaign`,
`ranking-report`, `paid-report`. Write review checklists by family
(paid, organic, conversion, lifecycle).
Consumes: `marketing-strategy`, `measurement-plan`,
`performance-report`. Signed off by: managing-director.

## UAE angle

Leads that arrive by WhatsApp and phone and how to count them; lead
spam; campaign structure across languages; cost swings around Ramadan
and the big sales; cash-on-delivery returns distorting reported
return; the AED and the time zone in every platform.

## Tools

Ad platforms' reporting, analytics, spreadsheets for the allocation
model, alerting.

## Reference material (coverage ideas only)

Installed skills: `marketing:performance-report`,
`small-business:ad-manager`, `evermuse:north-star-metric`,
`data:analyze`.
Repositories (clone outside this repo, read only, run nothing):
`https://github.com/AgriciDaniel/claude-ads` (MIT);
`https://github.com/coreyhaines31/marketingskills` (MIT), skills `ads`,
`attribution`.

## Traps

- Every worked example computes from the fixture client's own margin
  and values; show the arithmetic.
- Do not restate the specialists' craft. This pack is about judging,
  allocating and deciding; link to the shared `measurement` pack for
  definitions.

## Additions (2026-12-06, after the independent check)

Add a job "Run SEO and paid search as one programme: shared query data, when
to bid on terms already ranked, shared landing pages, testing messages in ads
before using them in titles". You consume `research-dossier` and the new
`lifecycle-report` (monthly email, CRM and WhatsApp performance, produced by
the CRM specialist). `optimisation-plan` is acted on by the SEO, PPC, CRO and
CRM specialists: write it for them.
