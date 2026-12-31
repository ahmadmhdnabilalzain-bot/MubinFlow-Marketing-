# Template: research-dossier

Built by the [situation analysis playbook](../playbooks/situation-analysis.md).
The whole structure sits in the block below. Each section is a `##`
heading; under it, one line per field says what a senior fills in. Every
number carries its source tag or grade (measured, benchmarked, inferred,
assumed) and a date; findings come before data. The Creative Director,
Performance Lead, SEO and PPC specialists and Copywriter read it, so each
has a named section (see Hand-off).

A client who gave only a website still gets a real dossier: the market,
the field, the leaders, the customer's questions, the regulatory frame
and the client's public footprint are researched from public sources.
What only the client knows (goal date, monthly budget, the binding-limit
number, price and contribution, monthly capacity, funnel volumes and
rates, who signs claims, the compliance owner, the approval lead time)
is "Not known:", what would make it known and the seat of ours asked
(`account-manager`, never the client), and points
at the matching line of the client brief's questions. Never invent a
client figure, and never refuse to start for want of one.

```
# Research dossier (`research-dossier`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `marketing-strategist`
- Status: draft | in review | changes requested | signed off | superseded
- Built from: `client-brief` v<n>; `measurement-plan` v<n> when it exists
- Sign-off: `account-manager`, YYYY-MM-DD

## Summary
- Goal as arithmetic: goal, date, AED budget a month, run rate, gap.
- Binding limit: capacity, budget, demand or conversion, with the number.
- Three findings that change a decision, each with its evidence on its
  own line.
- Diagnosis: one to three sentences naming the cause.

## Company and offer
- Products table: product, price AED, contribution per sale AED.
- Capacity limits per month: staff, sessions, stock, delivery.
- Sales process: who answers, response time in minutes, hours; each
  "Not known:" with how found if not given.
- Strengths proved today and weaknesses stated plainly.

## Funnel baseline
- Stage table: stage, volume a month, rate %, source, grade, date
  (YYYY-MM-DD) of the figure.
- How the baseline was rebuilt where tracking is absent, error margin.
- Owned channels, one line each with the last 90 days of numbers, or
  "Not known:" and how found.

## Market and demand
- Served market in one sentence; top-down and bottom-up size, as a range.
- Search demand table: head term, language, monthly volume low, high,
  source; or "Not known:" and how it will be found.
- Seasonality: monthly index for the 12 months, January to December,
  each a number with 1.0 the average, and the peak months.
- Category trend: one word, growing, flat or shrinking, then the reason.

## Audience
- Segment table: segment, size, value AED (a number; the unit goes in
  evidence), evidence, chosen or excluded.
- Jobs to be done: situation, motivation, outcome, per target segment.
- Category entry points, ranked, with evidence.
- Language and platform behaviour where it changes a decision.

## Competitors
- Set: name, why included, offer, price signal.
- For a social client: the five UAE rivals in the same line of
  business, with the evidence rank (first-page presence, reviews,
  search interest, active ads), the verified Instagram address and the
  date read.
- Websites: a rival's own address, if it has one, one line each. Only
  a signed dossier lets `site_look` open it.
- Positioning map: two axes, the open space and why it is open.
- Share of search: client and rivals, %, 12-month direction.
- Live-ad themes and review themes, one line per rival.
- Search presence grid; or "Not known:" and how it will be found.
- Leaders (the five of the client's field in its city, from the field
  library): the field (speciality, grade, city) and whether the choice
  widened. One row each: name; reading (platform, handle, from, to:
  90 days); followers; posts a week, all and by kind; engagement
  median; the best pieces, each with its address (at most 3); what its
  site offers. Every figure is the host's, from `public_read`
  measures, and rests on that stored reading; the host refuses a
  figure that rests on none or is not the one it computed. Where no
  source can read a platform now for the client, the leaders found on
  the web or in the maps source stand instead, each with what its own
  pages show, and one line for the platform: "figures not read: no
  source connected"; the open items then carry "read the leaders'
  figures when a source is connected" for the strategist. The table
  is the agency's own: never shown to a client.
- Five leaders, always (LEDGER 4bl). Each is confirmed on its own
  pages and looked at with `site_look`: its home page and one service
  page, listed under `looked`, and its linked profiles as the client's
  are read. The `trail` lists every business considered: name; how far
  the search had widened when it was met (speciality, city, country or
  web); confirmed or set aside; and why. Fewer than five are accepted
  only where the trail shows at least twelve businesses considered,
  with why each other one was set aside; the host refuses a dossier
  that names fewer.

## Keywords
- Table: term, language, intent, volume range, rival presence, page.
- Gaps: terms with demand and weak competition.
- Negatives, each with its reason; local modifiers; seasonal terms.

## Voice of customer
- Verbatim phrases by trigger, anxiety and deciding factor, with source.
- Words customers use in Arabic and in English, and words they avoid.

## Diagnosis and implications
- Obstacles (one to three), one line each, each citing evidence.
- What to match, what to differ on, what to avoid.
- Recommended actions the strategy must take up.

## Claims limits
- Claims the client may make, each with the proof it needs.
- Claims barred or restricted, each with the rule's source.
- Approval route: name the regulator, and the lead time in days.
- Who signs off each claim (a named person with their role) and the
  compliance owner (a named person with their role).

## Method and limits
- Methods used and sample sizes.
- Date range: two dates, YYYY-MM-DD to YYYY-MM-DD.
- Tools used and the limits of each.
- What is estimated, and what would change the findings.

## Open items
| Item | Owner | Due |
Evidence gaps with the test or data request that closes each; risks to
the findings; decisions the client must take. One row each.

## Hand-off
| To | What they do next | By |
`creative-director`: sections Audience, Competitors, Voice of customer.
`performance-lead`: Funnel baseline, Market and demand.
`seo-specialist` and `ppc-specialist`: Keywords and Market and demand.
`copywriter`: Voice of customer and Claims limits.
`social-media-manager`: Audience and Competitors, to judge what fits.
```
