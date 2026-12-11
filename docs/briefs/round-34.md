ROLE: WORKER

# Brief: round 34 (fixes found by a case study)

A case study walked one fictional baby-products store (online, UAE,
English and Arabic, an infant-sleep basket as hero product, sold out,
a "money back guarantee" badge beside a faulty-only 3-day refund
policy) through the code up to content making. It found the gaps
below. Owner rules that bind every fix: right first time and weak
work forbidden (`LEDGER.md` 4eb), no dead ends (4ea), the five set-up
items are tick boxes not questions (4br), no claim of compliance,
certification or regulator acceptance anywhere.

## Rules for every unit

- Touch only the files your unit names; in shared files add lines.
  Run `npm run gen` after a change that feeds generated files and
  commit the output. Lines at most 80 characters, files about 300
  lines, functions about 30. British spelling. Arabic marked for the
  attested-usage check (4cx). No client names; all examples
  fictional.
- Write the failing test first from the case named, then the fix.
- Checks: `node tools/check-lines.mjs`; `pnpm install
  --frozen-lockfile`; `node tools/validate-pack.mjs --all`;
  `npm run -s gen:check`; root `npm run typecheck`;
  `node --test tools/*.test.mjs`; `npm run -s typecheck` and
  `npx vitest run` in every package you change. Read and report.
- Time limit 150 minutes. Branch `claude/r34-<unit id, lower case>`.
  Push only there; no pull request. Report to session
  `session_013JoX2f6CmJZ8tHqNeYqcwr` with `send_message`: what you
  changed, the checks and results, and what is not done.

## CF1. The claims gate and child safety

The free claims gate passes "The safest sleep for your newborn.
Doctor approved.", "Safe sleep for your newborn.", "Paediatrician
approved basket.", "Reduces the risk of SIDS." and "Meets all safety
standards.", and holds "Made for the first weeks" (an ordinal "first"
read as a superlative). Make every one of the first five hold, with a
reason naming the evidence needed, and the last pass. Cover safety
words (safe, safest, safe sleep, SIDS, cot death, certified, tested,
lab tested, non-toxic, hypoallergenic, BPA-free, organic, chemical-
free, meets standards), professional endorsement (doctor, paediatrician,
midwife, dentist, approved, recommended, endorsed) and risk-reduction
wording, in English and Arabic (attested forms only, marked for 4cx).
Raise the level for products for babies and children (a sector or
audience flag the gate already takes, or a new optional one). Ordinal
"first" (first weeks, first year, first birthday) is not a superlative;
"the first" and "first ever" claims still are. Add a short framework
to `skills/compliance/` on child-product claims, routed from its
SKILL.md. Files: `packages/engine/src/marketing/preflight-words.ts`,
`preflight-words-more.ts`, `preflight-claims.ts` (or a new
`preflight-words-child.ts`), their tests, the compliance pack.

## CF2. Promises against the client's own terms

The store shows "Money Back Guarantee" and "Satisfaction Guarantee"
while its refund policy allows faulty items only, within 3 days.
Nothing compares them. Let the offers and policy gates take the
client's terms (refund, returns, delivery, warranty) as evidence,
recorded with source and date, and hold any piece whose guarantee,
refund, delivery or warranty wording goes beyond the terms, naming
both texts. A piece with such wording and no terms on record is held
with "terms needed". Add lines to the compliance pack routing it.
Files: `packages/engine/src/marketing/preflight-offers.ts`,
`preflight-policy.ts`, a new `preflight-terms.ts` if needed, their
tests, the compliance pack (add lines; CF1 also edits it).

## PS1. A truthful brief does not stop the work

With no baseline, target, date, budget, payer or approver,
`marketingWaitsFor` holds measurement-plan, marketing-strategy,
budget-allocation, content-calendar and paid-media-plan, and the only
way on is an invented number. Build the assumed path:

- goal, target, date and budget fields take a value graded
  `assumed` with its basis (for example a benchmark from a dated
  pack source), shown as assumed wherever it is read;
- strategy, measurement and budget documents may then be written as
  `provisional`; every target that rests on an assumption carries it;
- nothing provisional is released to a client as final, and no money
  is spent and nothing is published until the client confirms or
  replaces each assumption; a confirmation re-opens what rests on it;
- every open field in the brief has a route to its answer: a set-up
  screen field or tick box (4br) or one question, checked by a test
  (the study saw 7 questions for 44 open fields);
- stock: the brief's offer records whether the hero products are in
  stock (source, date); `paid-media-plan` and `campaign-build` are
  held while a promoted product is out of stock;
- the brief's one-line `snapshot.business` field takes a short
  paragraph.

Update `skills/client-onboarding/` (add lines) and the protocol's
brief section (add lines). Files:
`packages/contract/src/marketing-art-client-brief.ts`,
`marketing-art-paid-media-plan.ts`, `marketing-art-campaign-build.ts`,
`packages/engine/src/marketing/brief-standing.ts` and the waits-for
code, `org/lifecycle/strategy.json`, `execution.json` (needs only),
templates, examples and fixtures the contract tests require, their
tests, the pack, the protocol.

## AS1. Assessments when a platform cannot be read

Instagram and Facebook disallow automated reading in their robots
files, so a pre-sale public read of their pages is not allowed; the
assessment schema still forces at least three findings, and an agent
writes the page-coverage rows by hand though the schema calls them
the host's own numbers. Fix: per platform, the allowed sources
(the client's own connection, an official API with our keys, a
client export, a screenshot the client sends), and what to do when
none is there yet (the area is `notAssessed` with what unlocks it,
and the three-finding minimum does not apply to it); the coverage
rows are refused unless they match the host's site survey;
`observed` findings may cite a quoted source line, not only a
`looked` row. Update `skills/social-media-manager/` and
`skills/platform-specs/` (add lines). Files:
`packages/contract/src/marketing-assessment.ts`,
`marketing-site-survey.ts`, the host code that checks them, fixtures
and examples the tests need, their tests, the two packs.
