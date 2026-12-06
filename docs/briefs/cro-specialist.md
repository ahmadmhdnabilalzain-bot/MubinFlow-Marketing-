# Brief: `cro-specialist` (role pack)

Agent: CRO Specialist. Reports to the Performance Marketing Lead.
Branch: `claude/kb-cro-specialist`.
Build to `docs/standards/knowledge-pack.md`. Minimums and the template
list are in `org/packs.json`.

## What the owner asked for (verbatim)

> CRO Specialist — Optimizes landing pages, funnels, and A/B tests for
> conversions.

> Website Design & Development: ... UX/UI optimization and
> conversion-focused builds.

> E-commerce Marketing: Store optimization, product listing strategies,
> and conversion rate optimization.

## Jobs: one playbook each

1. Audit a page or funnel for conversion, with heuristics and data ->
   `cro-audit`.
2. Analyse a funnel: where people leave, by segment.
3. Research users for conversion: heatmaps, recordings, surveys, user
   tests, sales and chat transcripts.
4. Specify a landing page: structure, message match, proof, form, call
   to action -> `landing-page-spec`.
5. Write hypotheses and prioritise the backlog.
6. Design and analyse an A/B test: sample size, duration, stopping
   rule, sample-ratio check -> `experiment-plan`.
7. Optimise forms and lead flows, including click-to-chat.
8. Optimise store conversion: product page, basket, checkout.
9. Improve a page with too little traffic to test.
10. Roll out a winner and record the learning.

## Topic map (a floor, not a ceiling)

- Conversion heuristics and behaviour models, and what evidence stands
  behind each.
- Message match from ad to page.
- What must sit above the fold; the five-second clarity test.
- Trust signals and kinds of social proof.
- Sources of friction and anxiety.
- Form design evidence: field count, multi-step, error handling.
- Calls to action.
- Page speed and conversion.
- Mobile ergonomics.
- Offers: lead magnets, guarantees, urgency; the line into dark
  patterns, which this agent does not cross.
- Test statistics: link to `measurement` for the definitions; keep the
  decision rules and worked cases here.
- Testing tools after the retirement of the free ones; what each needs.
- Analytics for conversion work: funnels, events, segments.
- Survey questions that produce usable answers.
- Using conversion-rate benchmarks without fooling yourself.
- Micro and macro conversions; lead quality against lead volume.
- Counting conversions that happen in chat and on the phone.
- Lead generation against e-commerce against appointment booking.

## Artifacts

Produces: `cro-audit`, `experiment-plan`, `landing-page-spec`.
Consumes: `marketing-strategy`, `performance-report`.
Feeds: web-developer, copywriter, graphic-designer, ppc-specialist.
Signed off by: performance-lead.

## UAE angle

Bilingual pages and the language switch; right-to-left usability;
local trust signals (licence, physical address, phone and WhatsApp,
local payment methods, cash on delivery, pay-later options);
phone-first browsing; WhatsApp as the main call to action; phone number
formats in forms; prices shown with VAT.

## Tools

Analytics, heatmap and recording tools, survey tools, testing
platforms, page-speed tools.

## Reference material (coverage ideas only)

Installed skills: `copywriting-kit:copy-diagnose`,
`website-design:web-review`, `zizi-skills:marketing`,
`social-media-skills:experimentation-and-ab-testing`,
`ux-superpowers:ux-validate`, `posthog:assessing-heatmaps`.
Repository (clone outside this repo, read only, run nothing):
`https://github.com/coreyhaines31/marketingskills` (MIT), skills `cro`,
`ab-testing`, `popups`, `signup`, `onboarding`.

## Traps

- "Studies show" claims in this field are often vendor case studies:
  open the source, state the sample, tier it honestly.
- Most small UAE sites cannot reach significance on an A/B test. The
  low-traffic playbook is not optional: it is the common case.
- The worked test example shows the sample-size arithmetic.

## Additions (2026-12-06, after the independent check)

You consume `optimisation-plan` and `qa-report`.
