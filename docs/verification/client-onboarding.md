# Verification note: client-onboarding

Branch `claude/kb-client-onboarding`. Facts checked on 2026-12-06.

## What was built

A role pack with 9 playbooks, 14 frameworks, 3 templates, 5 examples,
3 checklists, `uae.md`, `tools.md` and `sources.md` (36 sources), plus
the eval scenarios, rubrics and question sets in
`evals/client-onboarding/` (seven files).

## Coverage map

- Qualification, budget ratios, decline reasons: frameworks/
  qualification-and-budget-ratios.md, playbooks/triage-qualify-enquiry.md
- Question design and numbers a client withholds: frameworks/
  question-design.md, question-banks.md, playbooks/discovery-interview.md
- Goal to KPI tree: frameworks/goal-and-ceiling.md
- Competitors and ideal customer: frameworks/competitors-and-customers.md
- Brand asset inventory: frameworks/brand-asset-inventory.md
- Access models per platform, password rule: frameworks/
  platform-access-models.md, playbooks/collect-access-assets.md
- Data protection at intake, NDAs: frameworks/data-protection-at-intake.md
- Risk flags: frameworks/risk-flags.md
- First 14 days, channel expectations: frameworks/expectations-14-days.md
- Hand-off quality: frameworks/handoff-quality.md
- Baseline and tracking check: playbooks/baseline-snapshot.md
- Project setup, welcome, kickoff, contract check: the other playbooks
- UAE angle: uae.md. Tools and APIs: tools.md.

## Checks

- `node tools/validate-pack.mjs skills/client-onboarding`: PASS (38
  files, 36 sources, no deferred links).
- `node tools/check-lines.mjs`: pass.
- Every pack file is reachable from the router in `SKILL.md`; no link
  is dead; every source in `sources.md` is cited by a pack file.

## What remains

- Six facts are tagged `[unverified]`: Abu Dhabi health and real-estate
  advertising rules, the media advertiser permit for brands, signing
  exclusions in the e-signature law, the data-law regulations and the
  2027 Ramadan dates.
- In a second pass, VAT thresholds, e-invoicing dates, the Ramadan
  hours rule, Google and Meta learning thresholds, retention windows,
  the WhatsApp window and the Business Profile wait were re-read on the
  live pages and match the pack. The Shopify page refused the fetch.
- Financial and education advertising rules were not researched.
- An independent fact check and a fresh-agent eval run are pending.

## Alignment pass

Acting alone rewritten in four columns; templates carry the shared
header and the Open items and Hand-off sections; the KPI tree is out
of the brief (the marketing strategy owns it); markets and tracked
conversion events added to the brief; agreed response times added to
the onboarding pack; law, permits, dates and learning-phase figures now
point to the compliance, uae-market and ppc-specialist packs. Ten
sources whose facts moved to those homes were removed from
`sources.md`.

## Final round

Templates hold their whole structure in one fenced block and carry a
Hand-off row for every consumer in the artifact catalogue. The client
brief gained named fields (legal name, licence, people, markets,
languages, competitor sites, tracked conversion events, value of one
customer, close rates, capacity, price points, response time,
seasonality) and the three examples follow their templates section by
section. The onboarding pack has agreed response times and a dated
onboarding timeline as named parts. VAT and invoice rules point to the
managing-director pack.

## Mastery build (2026-12-10)

Unit: small closes (share-of-search and AI-search visibility baseline).
Branch `claude/mb-small-closes`.

- Baseline: `playbooks/baseline-snapshot.md` steps 5 (three visibility
  numbers) and 9 (hand-off with the share figure), two decision
  points, and the quality gate. It links to the AI search pack
  (`../../ai-search/SKILL.md`, file `measurement`).
- Evals: scenarios 11 to 13 in `evals/client-onboarding/scenarios.md`,
  with rubric entries in `evals/client-onboarding/rubric.md`.
- No new volatile fact was added; the unit names a method and a
  link. The share-of-search tool is not chosen by this pack.
- Still to measure: a fresh agent takes scenarios 11 to 13; the prompt
  set is run on a fixture client once a fixture is ready.

Update 2026-12-10 (V-research): NMA advertiser permit and visitor permit
pages read. No permit lead-time claim in this pack; nothing to change.

## Finishing pass (round 58)

Checked by automated readers: the pack validator, the line check, a
link and router scan, and a source-citation scan. No file was removed
and no source line was removed. The skill matrix
`docs/standards/skill-matrix-client-onboarding.md` now carries a
"Taught in" field on every row (version 2) and its note on calls and
contracts matches the pack, which takes the intake as files, links and
notes. Counts above were refreshed.

Round 59 (decision 4er): no step waits on a person. The kick-off is
a note sent in the product, with a live call only as the client's
option; its write-up is checked by automated readers. Visibility
numbers are pulled by tools: `ai-visibility` (prompt set and scoring),
`connect-gbp` (the client's linked profile) and `connect-google`
(search and analytics, read only). Not known: rows name who is asked
(the client's contact or a tool).
