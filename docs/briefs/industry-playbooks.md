# Brief: `industry-playbooks` (shared pack)

Used by the strategist first, then every agent.
Branch: `claude/kb-industry-playbooks`.
Build to `docs/standards/knowledge-pack.md` (section 4 for a shared
pack). Minimums are in `org/packs.json`.

## Why it exists

The owner's bar is the senior team of a UAE agency. Such a team knows
how marketing differs for a clinic, a property broker and a restaurant
before the first meeting. This pack holds that sector knowledge.

## Topic files: one per sector

1. Real estate: brokerages and developers.
2. Healthcare and aesthetics clinics.
3. Restaurants, cafés and food delivery.
4. Beauty salons, spas and fitness.
5. Retail and online stores: fashion, perfume, gifts, specialty food.
6. Education and training.
7. Home services: maintenance, cleaning, moving.
8. Automotive: dealers, rental, servicing.
9. Hospitality and tourism: hotels, tours, attractions.
10. B2B professional services: accounting, legal, consulting, company
    formation.
11. Financial services and fintech.
12. Events and entertainment.

Each sector file answers, in this order:

- Who buys, what triggers the purchase, how long the decision takes.
- The journey: where they look, what they compare, how they contact.
- Channels that carry the load, and the ones that waste money.
- Offers that work and the usual mistakes.
- Creative angles and the proof buyers want.
- The funnel and its KPIs, with typical ranges marked as judgement or
  sourced.
- Seasonality.
- Regulatory flags: one line each, linking to `compliance`.
- What a sensible monthly budget buys at small, medium and larger
  sizes, marked as judgement.
- The first 90 days.
- How it goes wrong.

Plus one file on choosing and adapting a playbook when a client does
not fit a sector neatly.

## Sourcing notes

- Sector rules link to `compliance`; do not restate the law.
- Sector statistics from the regulator, the statistics bodies or named
  research with method and date.
- Benchmarks by sector are scarce for the UAE: where you use a global
  one, say so and say why it may not transfer.
- Much of this pack is practitioner judgement. That is acceptable when
  it is tagged and reasoned; unsourced numbers presented as fact are
  not.

## Reference material (coverage ideas only)

Installed skills: `marketing:campaign-plan`, `zizi-skills:marketing`,
`small-business:content-strategy`. None is sector-specific.

## Traps

- A sector file that would read the same with the sector name changed
  fails the senior test.
- The four fixture clients sit in four of these sectors: each of those
  files may use its fixture as the worked case.
