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
