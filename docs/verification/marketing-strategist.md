# Verification: marketing-strategist

Branch `claude/kb-marketing-strategist`. Facts checked on 2026-12-06.

## What was built

- `skills/marketing-strategist/`: SKILL.md router; 12 playbooks;
  15 frameworks; 4 templates; 4 examples on the four fixture clients;
  2 checklists; `uae.md`; `tools.md`; `sources.md` (37 sources).
- `evals/marketing-strategist/`: `scenarios.md` (10 scenarios) and
  `rubric.md`.

## Coverage map

- Situation analysis: playbooks/situation-analysis.md
- Audience and segmentation: playbooks/audience-segmentation.md,
  frameworks/jobs-to-be-done.md
- Competitor analysis: playbooks/competitor-analysis.md
- Positioning and messaging: playbooks/positioning-messaging.md
- Objectives and KPI tree: playbooks/objectives-kpi-tree.md,
  frameworks/kpi-targets.md
- Journey map and channel plan: playbooks/journey-channel-plan.md
- Budget and forecast: playbooks/budget-forecast.md
- 90-day roadmap: playbooks/roadmap-90d.md, templates/roadmap-90d.md
- Content pillars and campaigns: playbooks/content-pillars-campaigns.md
- Review and refresh: playbooks/review-refresh.md
- Diagnosis, policy, actions: frameworks/strategy-kernel.md
- Segmentation, availability, entry points:
  frameworks/stp-and-entry-points.md
- Brand against activation: frameworks/brand-and-activation.md
- Growth models: frameworks/growth-models.md
- B2B differences: frameworks/b2b-differences.md
- Playbook shapes: frameworks/playbook-shapes.md
- Research methods: frameworks/research-methods.md
- Market sizing: frameworks/market-sizing.md
- Media planning and share of search: frameworks/media-planning.md
- Seasonality: frameworks/seasonality-planning.md
- Test agenda, assumptions, risks: frameworks/test-and-learn.md
- Offer and pricing: frameworks/offer-pricing.md
- Consumer psychology and behavioural science:
  frameworks/behavioural-science.md
- Strategy document, one-page first: playbooks/strategy-document.md
- Briefing creative and performance: playbooks/team-briefing.md
- UAE angle: uae.md; tools: tools.md

## Checks

Results are recorded in the final commit message and the report to the
lead: `node tools/validate-pack.mjs skills/marketing-strategist` and
`node tools/check-lines.mjs`.

## Corrections applied

The brief corrections of 2026-12-06 are applied: an `Acting alone`
section in SKILL.md, artifact ids on playbook inputs, fixture margins
and conversion rates in the examples, the behavioural-science
framework, and a research-dossier template written for its five
readers.

## Alignment pass (2026-12-06)

Branch merged with the integrated packs. Release words and `Acting alone`
follow the hand-offs standard; templates carry the common header, Open
items and Hand-off; the strategy owns the KPI tree and reads
`measurement-plan` v1; unit economics use contribution and link to the
measurement pack; dates and permits link to uae-market and compliance;
learning-phase volumes point to the ppc-specialist pack. Sources that
became links to a home were removed.

## Final round (2026-12-06)

Templates hold their whole structure in one fenced block. Examples carry
their template's headings in the same order; a fifth example, a research
dossier for Daleel Home Care, was written so every artifact has one.
The strategy template gained rows for the KPI tree, targets, message
hierarchy, claims register, channel budgets, funnel and revenue bridges.

## What remains

- Several facts rest on pages that could not be fully read and are
  marked `[unverified]`: the Media Council advertiser permit detail,
  expatriate share, cash-on-delivery share, White Friday timing,
  Gartner buying-group size beyond the 2025 release, reach versus
  frequency guidance, and the UAE visibility of the Meta Ad Library.
- The Dubai promotion permit process and the Abu Dhabi health
  advertising rule were not confirmed on current official pages.
- Benchmarks for UAE conversion and cost rates are planning ranges
  marked `[judgment]` and are to be replaced by measured values.
- No jobs-to-be-done primary source was readable; that framework is
  written from practice and carries no citation.

## Mastery build (2026-12-10)

Units built: creators, Gulf audience research, offline and earned
media (with events and sponsorship).

Coverage map:
- Creator programme: `frameworks/creator-programme.md`,
  `examples/creator-programme-rimal-roastery.md`.
- Gulf audience research: `frameworks/gulf-audience-research.md`,
  `playbooks/gulf-audience-research.md`,
  `examples/audience-survey-daleel-home-care.md`.
- Offline and earned media: `frameworks/offline-and-earned-media.md`,
  `frameworks/events-and-sponsorship.md`,
  `examples/offline-plan-daleel-home-care.md`.
- Evals: questions Q23 to Q34 in `questions-2.md`; four scenarios and
  rubric entries.

Source limits: the build session could not open primary pages (the
network policy refused the regulator and platform hosts and the
scraping service had no credits). Search summaries only were read.
No new source entry was added; new volatile facts are tagged
`[unverified]` or `[judgment]`.

To measure or confirm:
- Permit start date, fees and Meta and TikTok authorisation periods
  on their primary pages.
- Outdoor permit lead times and station audience measures.
- Survey and research cost ranges against real quotes.
- Whitelisting pass line, offline lift lines and event break-evens in
  the first real jobs.

Update 2026-12-10 (network opened): three primary pages were read and
added as S54 to S56 (visitor permit fee and time, Meta partnership ad
code and media ID, TikTok 365-day default). Still unverified: the
resident permit page and start date, the RTA outdoor manual (the file
downloaded corrupt), population shares and radio audience measures.

Update 2026-12-10 (V-research): the NMA advertiser permit page was read
[S57]: validity, exemptions and holder duties confirmed; it gives no
start date or content-approval lead time, so both stay unverified.
www.fcsc.gov.ae returned 403 (Cloudflare block) on the home page and
the statistics page, so population shares stay unverified. www.rta.ae
opened (200) but is a script portal; the outdoor advertising manual
was not found on it, so outdoor permit lead times stay unverified.
Meta partnership-ads and TikTok Spark pages were already cited (S55,
S56); no change.

## Finishing pass (round 58, 2026-12-11)

Checked by automated readers: `node tools/validate-pack.mjs
skills/marketing-strategist` (pass), `node tools/check-lines.mjs` and
`node --test tools/*.test.mjs`.

- Router: all 80 files in the pack are linked from SKILL.md; no dead
  link. No file was removed: none is covered by a newer judgement file.
- Sources: all 63 entries are cited by at least one file; none removed.
- Matrix: `docs/standards/skill-matrix-marketing-strategist.md` now has
  21 rows and a "Taught in" field per row; rows MS16 to MS21 cover
  creators, offline and events, lifecycle and funnel, offer and naming,
  B2B and hiring, and working method.
- Round 60 (decision 4er): the person lines are reworded. Model
  claims, samples and Arabic are checked by automated readers
  (`packages/reader-panel`, `packages/arabic-check`). Release lines
  say the client releases (release level, LEDGER 4a). Contract
  signatures and negotiation stay the client's. A page whose robots
  file forbids automated reading is left out. About 60 lines changed
  across the pack and its evals. Kept: the Account Manager and
  managing director as agent roles, "reviewers" as agent roles, and
  the word "person" meaning a human subject (a persona, a founder).

