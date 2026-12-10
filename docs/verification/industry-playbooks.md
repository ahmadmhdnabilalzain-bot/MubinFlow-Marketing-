# Verification note: industry-playbooks

Built 2026-12-06 on branch `claude/kb-industry-playbooks`.

## What was built

- `skills/industry-playbooks/`: router, 12 sector files, a file on
  choosing and adapting a playbook, a sector benchmarks file and
  `sources.md` with 96 sources (31 primary, 40 secondary, 25
  practitioner or vendor).
- `evals/industry-playbooks/questions.md` and `questions-2.md`: 54
  factual questions (30 and 24).
- 16 files and 3,929 lines in the pack, with 185 `[judgment]` and 48
  `[unverified]` tags.
- A second pass on 2026-12-06 rewrote the sector files to the depth
  standard in `docs/briefs/industry-playbooks.md`.

## Coverage map

- Real estate: `real-estate.md`
- Healthcare and aesthetics: `healthcare-aesthetics.md`
- Restaurants, cafes and delivery: `food-and-delivery.md`
- Beauty, spa and fitness: `beauty-spa-fitness.md`
- Retail and online stores: `retail-and-online-stores.md`
- Education and training: `education-training.md`
- Home services: `home-services.md`
- Automotive: `automotive.md`
- Hospitality and tourism: `hospitality-tourism.md`
- B2B professional services: `b2b-professional-services.md`
- Financial services and fintech: `financial-services.md`
- Events and entertainment: `events-entertainment.md`
- Choosing and adapting: `choosing-a-playbook.md`
- Benchmarks and market facts: `sector-benchmarks.md`

Each sector file follows the order in the brief. Fixture clients are
the worked case in the healthcare, retail, home services and B2B files.

## Checks

- `node tools/validate-pack.mjs skills/industry-playbooks`: pass.
- `node tools/check-lines.mjs`: pass.

## What remains

- Sector benchmarks are global; UAE-specific ranges are marked as
  judgement and need replacing with client data.
- Beauty, fitness, education and events have fewer sourced local
  statistics than the other sectors.
- Links to other shared packs point to each pack's `SKILL.md`, with the
  file named beside the link.

## Mastery build

Built 2026-12-10 on branch `claude/mb-industry-playbooks`.

- Unit: lead platforms. Files: `lead-platforms.md` (hub, rate-card
  questions, speed rule, CRM routing, 90-day judgement),
  `lead-platforms-property-auto.md` (Property Finder, Bayut, dubizzle,
  DubiCars, YallaMotor), `lead-platforms-travel-jobs-clinics.md`
  (Google hotel booking links, online travel agents, metasearch, job
  boards, clinic booking). Each sector playbook gained a short "Lead
  platforms" pointer.
- Sources S171 to S185 added, retrieved 2026-12-10. Evals:
  `questions-3.md`, Q55 to Q62.
- Checks: validate-pack, check-lines pass.

Coverage map: portal advertising, `lead-platforms-property-auto.md`;
auto portals, same file; hotel metasearch, free booking links, online
agents, direct booking, `lead-platforms-travel-jobs-clinics.md`; job
boards and clinic aggregators, same file; CRM routing and speed rule,
`lead-platforms.md`.

To measure: Bayut, dubizzle, YallaMotor and Bayt product and price
pages blocked automated reads on 2026-12-10, so their packages are
unverified; UAE rates for clinic aggregators and metasearch engines;
the reply-time targets and viewing, test-drive and show rates in the
worked examples are hypotheses for the first real job.
