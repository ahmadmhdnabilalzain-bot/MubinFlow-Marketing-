# What the confirmed talks add in model calls

Unpaid: every seat was a stand-in and no model was called. Made by
`node tools/count-talk-calls.mjs <new-empty-folder>`.

## What "extra" means here, and how far to trust it

- **Extra is the talk's own calls**: an answer in words, the opener's
  read, the ruling and each side's confirmation. They are told apart from
  the step's own calls (a verdict it already asked for, the maker's
  rework) by the prompt each call carries.
- **Against main (918e661a94) this is measured for two walks only.** The
  other probes need talk code main does not have, so they do not finish
  there. The same scenarios, stand-in calls, main then this branch:
  approval-consult 13 then 16 (extra 3, all three talk calls);
  approval-return 10 then 16 (extra 6, of which 4 are talk calls and 2
  are step calls, so that row's extra is understated). For every other
  row, "today already reworks on a refusal" is a reading of the code, not
  a measurement, and "Extra" may be low by the same kind of amount.
- Calls are counted on the tools rows and the two host rows. App rows are
  turns: their probes mostly play each seat by hand as a task run.
- **Money from a call's own size is a floor.** Input is the prompt the
  flow built for the probe's small made-up order (4 characters to a
  token, no knowledge packs or files a live run may carry, no cache).
  Output is the stand-in's short scripted answer, far shorter than a
  model's. Rows priced from usage records are whole tool runs and are
  likely high. No talk call has been recorded live.
- Prices are `tools/lib/usage-prices.json`.

Counted at d862048dac. 60 of 60 rows ran.

## Extra calls per order

The talk's own calls, with their money. "All well" is what an order costs
when nobody disagrees. The next two columns multiply a disagreement into
EVERY talk: "if every talk goes one round", and "the most possible, every
talk to its end". "Rework" is the step's own calls
made while those talks were open (all well/one round/most): made today
too, so not in the extra.

| Order | All well | Every talk 1 round | Every talk, most | Rework |
|---|---|---|---|---|
| website, one order | 15 ($0.41) | 68 ($4.81) | 517 ($55.42) | 4/197/539 |
| logo, one order | 0 ($0.00) | 5 ($0.60) | 72 ($8.97) | 1/32/85 |
| social, 12 posts | 15 ($0.67) | 79 ($7.24) | 756 ($93.72) | 0/300/825 |
| social, 24 posts | 27 ($1.06) | 127 ($10.91) | 1188 ($143.69) | 0/468/1281 |
| search, one month | 2 ($0.15) | 24 ($2.71) | 261 ($35.04) | 1/109/302 |
| paid ads, one month | 3 ($0.27) | 36 ($4.16) | 390 ($52.58) | 0/160/446 |

## The app's own channels, one talk each

Apart from the orders. Turns, not calls; money from usage records.

| Order | All well | Every talk 1 round | Every talk, most | Rework |
|---|---|---|---|---|
| intake-watch | 0 ($0.00) | 2 ($0.41) | 5 ($1.02) | 0/0/0 |
| intake-review | 0 ($0.00) | 2 ($0.39) | 9 ($1.78) | 0/0/0 |
| consult | 0 ($0.00) | 2 ($0.28) | 8 ($1.10) | 0/0/0 |
| meeting-decisions | 1 ($0.19) | 3 ($0.57) | 8 ($1.52) | 0/0/0 |
| meeting-action | 0 ($0.00) | 2 ($0.39) | 9 ($1.78) | 0/0/0 |
| council | 1 ($0.14) | 3 ($0.41) | 8 ($1.10) | 0/0/0 |
| hand-over | 1 ($0.19) | 3 ($0.57) | 8 ($1.52) | 0/0/0 |
| review-point | 0 ($0.00) | 2 ($0.39) | 9 ($1.78) | 0/0/0 |
| return | 0 ($0.00) | 2 ($0.27) | 9 ($1.22) | 0/0/0 |
| all of them | 3 ($0.52) | 21 ($3.69) | 73 ($12.81) | 0/0/0 |

## Which rows each order passes

The documents and how often each is made are from org/lifecycle (a month:
weekly x4, on-event x0). Which talk a document's step runs is listed in
tools/lib/talk-orders.json. (?) marks a link the channel's code does not
name: that one is a reading of what the channel is for. Sign-off rows run
on every document that org/approvals.json has signed.

### website, one order

36 documents in the lifecycle.

- approval-return x31: assessment-website, landing-page-build, qa-report,
  website-brief, website-concept, concept-preview, council-record,
  website-concept-pictures, website-motion-choice, website-copy,
  website-visuals, website-design, website-motion, website-build,
  website-launch, client-brief, landing-page-spec, measurement-plan,
  marketing-strategy, access-checklist, agency-recommendation,
  research-dossier, assessment-social, assessment-copy, assessment-design,
  assessment-arabic, content-calendar, content-pillars, brand-guidelines,
  generation-plan, production-plan
- approval-consult x31: assessment-website, landing-page-build, qa-report,
  website-brief, website-concept, concept-preview, council-record,
  website-concept-pictures, website-motion-choice, website-copy,
  website-visuals, website-design, website-motion, website-build,
  website-launch, client-brief, landing-page-spec, measurement-plan,
  marketing-strategy, access-checklist, agency-recommendation,
  research-dossier, assessment-social, assessment-copy, assessment-design,
  assessment-arabic, content-calendar, content-pillars, brand-guidelines,
  generation-plan, production-plan
- second-read x31: assessment-website, landing-page-build, qa-report,
  website-brief, website-concept, concept-preview, council-record,
  website-concept-pictures, website-motion-choice, website-copy,
  website-visuals, website-design, website-motion, website-build,
  website-launch, client-brief, landing-page-spec, measurement-plan,
  marketing-strategy, access-checklist, agency-recommendation,
  research-dossier, assessment-social, assessment-copy, assessment-design,
  assessment-arabic, content-calendar, content-pillars, brand-guidelines,
  generation-plan, production-plan
- read-back x1: client-brief
- loop-review x8: website-build, website-visuals, website-design,
  website-concept-pictures, website-motion, website-brief, measurement-plan,
  website-copy
- rule-read x2: generation-plan, card-preview
- copy-review x1: website-copy
- site-return (?) x1: website-copy
- site-legal (?) x1: website-copy
- arabic-pass x1: website-copy
- concept-judge x1: website-concept
- concept-edit x1: website-concept
- cards-review x1: concept-cards
- picture-judge x3: concept-preview, website-concept-pictures,
  website-visuals
- page-review (?) x1: website-build
- build-compare x1: website-build
- module-review x1: website-build
- interaction-score (?) x1: website-build
- interaction-trial (?) x1: website-build
- studies-choice x1: website-build
- screen-choice (?) x1: website-visuals
- study-sheet x1: research-dossier

### logo, one order

6 documents in the lifecycle.

- approval-return x5: logo-brief, logo-routes, business-kit, client-brief,
  brand-guidelines
- approval-consult x5: logo-brief, logo-routes, business-kit, client-brief,
  brand-guidelines
- second-read x5: logo-brief, logo-routes, business-kit, client-brief,
  brand-guidelines
- pair-judge (?) x2: logo-routes, business-kit
- lettering-judge (?) x1: logo-routes
- read-back-page (?) x1: client-brief

### social, 12 posts

24 documents in the lifecycle.

- approval-return x49: content-calendar, video-brief, trend-watch,
  social-report, content-pillars, marketing-strategy, brand-guidelines,
  copy-deliverable, research-dossier, design-deliverable, measurement-plan,
  client-brief, creative-direction, agency-recommendation, access-checklist,
  assessment-social, assessment-copy, assessment-design, assessment-arabic,
  generation-plan, production-plan
- approval-consult x49: content-calendar, video-brief, trend-watch,
  social-report, content-pillars, marketing-strategy, brand-guidelines,
  copy-deliverable, research-dossier, design-deliverable, measurement-plan,
  client-brief, creative-direction, agency-recommendation, access-checklist,
  assessment-social, assessment-copy, assessment-design, assessment-arabic,
  generation-plan, production-plan
- second-read x49: content-calendar, video-brief, trend-watch,
  social-report, content-pillars, marketing-strategy, brand-guidelines,
  copy-deliverable, research-dossier, design-deliverable, measurement-plan,
  client-brief, creative-direction, agency-recommendation, access-checklist,
  assessment-social, assessment-copy, assessment-design, assessment-arabic,
  generation-plan, production-plan
- loop-review x13: design-deliverable, measurement-plan
- rule-read x1: generation-plan
- direction x1: creative-direction
- stranger-buyer (?) x12: copy-deliverable
- wish-check (?) x12: copy-deliverable
- study-sheet x1: research-dossier
- read-back-page (?) x1: client-brief

### social, 24 posts

24 documents in the lifecycle.

- approval-return x73: content-calendar, video-brief, trend-watch,
  social-report, content-pillars, marketing-strategy, brand-guidelines,
  copy-deliverable, research-dossier, design-deliverable, measurement-plan,
  client-brief, creative-direction, agency-recommendation, access-checklist,
  assessment-social, assessment-copy, assessment-design, assessment-arabic,
  generation-plan, production-plan
- approval-consult x73: content-calendar, video-brief, trend-watch,
  social-report, content-pillars, marketing-strategy, brand-guidelines,
  copy-deliverable, research-dossier, design-deliverable, measurement-plan,
  client-brief, creative-direction, agency-recommendation, access-checklist,
  assessment-social, assessment-copy, assessment-design, assessment-arabic,
  generation-plan, production-plan
- second-read x73: content-calendar, video-brief, trend-watch,
  social-report, content-pillars, marketing-strategy, brand-guidelines,
  copy-deliverable, research-dossier, design-deliverable, measurement-plan,
  client-brief, creative-direction, agency-recommendation, access-checklist,
  assessment-social, assessment-copy, assessment-design, assessment-arabic,
  generation-plan, production-plan
- loop-review x25: design-deliverable, measurement-plan
- rule-read x1: generation-plan
- direction x1: creative-direction
- stranger-buyer (?) x24: copy-deliverable
- wish-check (?) x24: copy-deliverable
- study-sheet x1: research-dossier
- read-back-page (?) x1: client-brief

### search, one month

23 documents in the lifecycle.

- approval-return x20: assessment-search, seo-audit, seo-change-set,
  ranking-report, keyword-map, client-brief, access-checklist,
  measurement-plan, research-dossier, marketing-strategy,
  agency-recommendation, assessment-social, assessment-copy,
  assessment-design, assessment-arabic, content-calendar, content-pillars,
  brand-guidelines, generation-plan, production-plan
- approval-consult x20: assessment-search, seo-audit, seo-change-set,
  ranking-report, keyword-map, client-brief, access-checklist,
  measurement-plan, research-dossier, marketing-strategy,
  agency-recommendation, assessment-social, assessment-copy,
  assessment-design, assessment-arabic, content-calendar, content-pillars,
  brand-guidelines, generation-plan, production-plan
- second-read x20: assessment-search, seo-audit, seo-change-set,
  ranking-report, keyword-map, client-brief, access-checklist,
  measurement-plan, research-dossier, marketing-strategy,
  agency-recommendation, assessment-social, assessment-copy,
  assessment-design, assessment-arabic, content-calendar, content-pillars,
  brand-guidelines, generation-plan, production-plan
- loop-review x1: measurement-plan
- rule-read x1: generation-plan
- study-sheet x1: research-dossier
- search-change-set (?) x1: seo-change-set
- read-back-page (?) x1: client-brief

### paid ads, one month

27 documents in the lifecycle.

- approval-return x30: assessment-paid, paid-media-plan, campaign-build,
  paid-report, community-rules, engagement-log, client-brief,
  budget-allocation, marketing-strategy, measurement-plan, research-dossier,
  copy-deliverable, brand-guidelines, access-checklist, agency-recommendation,
  creative-direction, assessment-social, assessment-copy, assessment-design,
  assessment-arabic, content-calendar, content-pillars, generation-plan,
  production-plan
- approval-consult x30: assessment-paid, paid-media-plan, campaign-build,
  paid-report, community-rules, engagement-log, client-brief,
  budget-allocation, marketing-strategy, measurement-plan, research-dossier,
  copy-deliverable, brand-guidelines, access-checklist, agency-recommendation,
  creative-direction, assessment-social, assessment-copy, assessment-design,
  assessment-arabic, content-calendar, content-pillars, generation-plan,
  production-plan
- second-read x30: assessment-paid, paid-media-plan, campaign-build,
  paid-report, community-rules, engagement-log, client-brief,
  budget-allocation, marketing-strategy, measurement-plan, research-dossier,
  copy-deliverable, brand-guidelines, access-checklist, agency-recommendation,
  creative-direction, assessment-social, assessment-copy, assessment-design,
  assessment-arabic, content-calendar, content-pillars, generation-plan,
  production-plan
- loop-review x1: measurement-plan
- rule-read x1: generation-plan
- direction x1: creative-direction
- stranger-buyer (?) x1: copy-deliverable
- wish-check (?) x1: copy-deliverable
- study-sheet x1: research-dossier
- read-back-page (?) x1: client-brief

## Rows

"Opens": work (a talk every time), ask (on a question), refusal. Figures
are all well/one round/most. Priced from: o the call's own input and
output size in the probe, r usage records, t turns only (records).

| Row | Opens | Talk | Rework | Priced |
|---|---|---|---|---|
| consult | ask | 0/2/8 | - | t |
| escalation | ask | 0/2/8 | - | t |
| hand-over | work | 1/3/8 | - | t |
| review-point | refusal | 0/2/9 | - | t |
| override | refusal | 1/1/1 | - | t |
| return | refusal | 0/2/9 | - | t |
| meeting-decisions | work | 1/3/8 | - | t |
| meeting-action | refusal | 0/2/9 | - | t |
| council | work | 1/3/8 | - | t |
| floor-guide | refusal | 0/2/9 | - | t |
| team-queue | work | 1/3/8 | - | t |
| open-talk | ask | 0/0/1 | 0/2/7 | o |
| loop-review | work | 1/2/6 | 0/1/3 | o |
| rule-read | refusal | 0/0/3 | 0/2/6 | o |
| approval-return | refusal | 0/0/4 | 0/3/6 | r |
| approval-consult | ask | 0/0/3 | 0/2/5 | o |
| second-read | refusal | 0/1/5 | 0/0/3 | r |
| page-review | refusal | 0/0/3 | 0/2/6 | o |
| copy-review | work | 0/0/1 | 1/3/8 | o |
| site-return | work | 0/2/8 | 0/0/0 | o |
| arabic-pass | work | 1/2/6 | 0/1/3 | o |
| site-legal | work | 1/3/8 | 0/0/0 | o |
| concept-judge | refusal | 0/0/3 | 0/1/3 | o |
| cards-review | work | 0/0/3 | 0/4/8 | o |
| picture-judge | refusal | 0/1/5 | 0/1/4 | o |
| people-judge | refusal | 0/0/3 | 0/2/6 | o |
| app-look | work | 0/0/3 | 1/3/5 | o |
| film-seats | work | 0/0/3 | 0/2/4 | r |
| film-bar | work | 0/0/3 | 0/1/2 | r |
| stranger-buyer | work | 0/0/3 | 0/2/4 | r |
| direction | work | 1/2/6 | 0/1/2 | r |
| read-back | work | 1/2/6 | 0/1/2 | o |
| build-compare | work | 0/1/5 | 0/1/2 | r |
| screen-choice | work | 1/2/6 | 0/3/6 | o |
| wish-check | work | 0/0/3 | 0/1/3 | o |
| document-sheet | work | 0/0/3 | 1/3/5 | o |
| comment-reading | work | 1/2/6 | 0/1/2 | o |
| study-sheet | work | 1/2/6 | 0/1/2 | r |
| guide-research | work | 1/3/8 | 0/0/0 | r |
| interaction-score | work | 0/0/3 | 1/3/5 | o |
| module-review | work | 0/0/3 | 1/3/5 | o |
| interaction-trial | work | 0/0/3 | 1/2/3 | o |
| media-review | work | 0/0/3 | 0/0/0 | o |
| pair-judge | work | 0/0/3 | 0/1/2 | o |
| lettering-judge | work | 0/0/3 | 1/3/5 | o |
| intake-review | refusal | 0/2/9 | - | t |
| floor-judge | work | 1/3/8 | - | t |
| arabic-approve | refusal | 0/2/9 | - | t |
| attempt-judge | refusal | 0/2/9 | - | t |
| reader-panel | refusal | 0/2/9 | - | t |
| read-back-page | refusal | 0/0/3 | 0/2/6 | r |
| search-change-set | work | 0/0/3 | 1/3/5 | r |
| ad-reading | refusal | 0/2/9 | - | t |
| intake-watch | refusal | 0/2/5 | - | t |
| lesson | work | 1/3/8 | - | t |
| build-review | refusal | 0/2/9 | - | t |
| support | work | 1/3/8 | - | t |
| studies-choice | work | 1/2/6 | 0/1/2 | o |
| make-return | refusal | 0/1/5 | 0/1/2 | o |
| concept-edit | work | 1/2/6 | 0/1/2 | o |

## Who speaks in each row

- consult: ms cw md
- escalation: cd cw md
- hand-over: cd cw md
- review-point: ms cd md
- override: am cd
- return: ms am md
- meeting-decisions: cd cw md
- meeting-action: cw cd md
- council: a b md
- floor-guide: cd wd md
- team-queue: am om md
- open-talk: wd cw md
- loop-review: cw qr md
- rule-read: cw qr md
- approval-return: cw cd md
- approval-consult: cw cd md
- second-read: om md
- page-review: wd cd md
- copy-review: cw cd md
- site-return: cw gr cd
- arabic-pass: ae cw cd
- site-legal: ae cw cd
- concept-judge: cd ms md
- cards-review: cw gd cd
- picture-judge: gs cd md
- people-judge: gs qr md
- app-look: gd cd md
- film-seats: cw cd md
- film-bar: fe cd md
- stranger-buyer: cw cd md
- direction: cd cw md
- read-back: qr am md
- build-compare: wd cd md
- screen-choice: qr cd md
- wish-check: cw cd md
- document-sheet: co am md
- comment-reading: am cw md
- study-sheet: fe ma md
- guide-research: gs fe cd
- interaction-score: cd qr md
- module-review: wd qr om
- interaction-trial: wd cd md
- media-review: cmp cd md
- pair-judge: ld cd md
- lettering-judge: gd cd md
- intake-review: co am md
- floor-judge: wd cd md
- arabic-approve: cw ae cd
- attempt-judge: gs qr md
- reader-panel: cw ae cd
- read-back-page: co am md
- search-change-set: ss pl md
- ad-reading: cw qr md
- intake-watch: co am md
- lesson: am cd md
- build-review: wd qr om
- support: md om
- studies-choice: cd wd md
- make-return: co am md
- concept-edit: cw cd md

- am account-manager (sonnet 5.6)
- a alpha (stand-in seat)
- ae arabic-editor (sonnet 5.6)
- b beta (stand-in seat)
- co client-onboarding (opus 5.6)
- cmp compositor (sonnet 5.6)
- cw copywriter (sonnet 5.6)
- cd creative-director (opus 5.6)
- fe film-editor (sonnet 5.6)
- gs generation-specialist (opus 5.6)
- gd graphic-designer (opus 5.6)
- gr gulf-reader (sonnet 5.6)
- ld logo-designer (sonnet 5.6)
- md managing-director (opus 5.6)
- ma marketing-analyst (sonnet 5.6)
- ms marketing-strategist (sonnet 5.6)
- om operations-manager (sonnet 5.6)
- pl performance-lead (sonnet 5.6)
- qr quality-reviewer (sonnet 5.6)
- ss seo-specialist (sonnet 5.6)
- wd web-developer (sonnet 5.6)
