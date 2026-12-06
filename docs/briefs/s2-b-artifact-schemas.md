# Brief: stage 2, units B: artifact schemas

ROLE: WORKER

Your unit, branch and artifact ids are one row of the table below; the
message that started you names the row. Lead: the session that started
you. Time limit: 60 minutes. Open no pull request. Do the work yourself.

## Goal

A schema, a fixture and a test for each artifact of your unit, entered
in the unit's stage file, so that a runtime can check a document of
that kind and its consumers can rely on its fields.

Done when the five commands under Checks pass, every artifact of your
unit is entered in its stage file or reported as blocked, and the
template test and the example test run for your ids and pass.

## Units

Unit, stage file, artifacts. The branch is `claude/s2-<unit>`.

- b1, onboarding: proposal, access-checklist, onboarding-pack,
  resource-confirmation.
- b2, strategy: research-dossier, roadmap-90d, content-pillars,
  measurement-plan, budget-allocation.
- b3, planning: project-plan, status-report, task-log, work-request,
  change-order.
- b4a, production: brand-guidelines, creative-direction,
  creative-brief, review-decision.
- b4b, production: copy-deliverable, design-deliverable,
  content-calendar, video-brief.
- b5, reach: community-rules, publishing-log, engagement-log,
  seo-audit, keyword-map, seo-change-set.
- b6a, convert: paid-media-plan, campaign-build, lifecycle-map,
  email-campaign.
- b6b, convert: cro-audit, experiment-plan, landing-page-spec,
  landing-page-build, qa-report.
- b7a, results: optimisation-plan, performance-dashboard,
  performance-report, social-report, ranking-report, paid-report,
  lifecycle-report.
- b7b, results: client-update, account-plan, escalation, ops-review,
  sop, agency-scorecard.

The stage file is `packages/contract/src/marketing-stage-<name>.ts`.
Two units may share one: add your imports and entries, change no line
that is already there. The lead joins them.

## Read first

`CLAUDE.md`; `docs/standards/hand-offs.md` section 3; in
`packages/contract/`: `src/marketing-fields.ts`,
`src/marketing-envelope.ts`, `src/marketing-entry.ts`, your stage file,
`src/marketing-art-client-report.ts` with its test and fixture as the
shape to copy (not its `// TIGHTEN` loosenings, see rule 4),
`tests/marketing-pack-checks.ts`, `tests/marketing-fixture.ts`. Then
for each artifact: its template `skills/<producer>/templates/<id>.md`,
every example of it under `skills/<producer>/examples/`, its entry in
`org/artifacts.json`, and what its consumers read:
`grep -rn "<artifact-id>" skills/*/playbooks skills/*/SKILL.md`.

Start with `pnpm install --frozen-lockfile`.

## For each artifact, in this order

1. Read the template's fenced block and the example. Decide each
   section by the rules below.
2. Write `tests/marketing-art-<id>.test.ts`: it accepts the fixture and
   rejects at least three broken variants, asserting the path of the
   first issue (`firstIssuePath`, `withPath`). One variant per kind of
   rule you wrote: a missing required field, a wrong type in a table
   row, a cross-field rule.
3. Write the fixture `tests/fixtures/marketing/<id>.json` from the
   example (rules under Fixture). Run the test: it fails.
4. Write `src/marketing-art-<id>.ts`: the body
   (`Marketing<Id>Body`), the whole document
   (`Marketing<Id> = marketingArtifact("<id>", body)`), and
   `MARKETING_<ID>_SECTIONS`: every `## ` heading of the template's
   fenced block except `Open items` and `Hand-off`, mapped to its body
   key. A body key that holds a header fact with no heading (a
   `Period` line) goes in a header list.
5. Enter `{ schema, sections, header }` in your stage file under the
   artifact id.
6. Run `pnpm -r typecheck` and `pnpm -r test`.

## Rules for a body

1. The body's keys are the template's sections, in order, named in
   camelCase from the heading's words, without numbers. Nothing else
   is a key: no free `notes`.
2. Under a section, each field line of the template ("- Name: ...") is
   a key of that section's object, and each table is
   `marketingTable(row)` whose row keys are the table's columns. A
   field the template writes as a list is an array.
3. Type what a consumer or the workflow reads as data: agent and
   artifact ids (`MarketingAgentId`, `MarketingArtifactId`,
   `MarketingRef`), owners (`MarketingOwner`), dates (`IsoDate`),
   months and weeks (`MarketingPeriod`, `MarketingWeek`), dirham
   amounts (`Money`), other numbers (`MarketingMeasure`, or
   `MarketingQuantity` where a cell may be either), a choice from
   words the template lists (`z.enum`, lower case, hyphens). A field
   a consumer's playbook names in its Inputs line is typed, never
   prose. Narrative is `marketingProse(max)`, short labels are
   `text(min, max)`; choose a `max` about twice the example's length.
4. Tight by default. `.optional()` or `.nullable()` only where the
   template's own words make the field optional ("where used", "leave
   out when", "if any"). Write no `// TIGHTEN` comment: the packs are
   fixed, so a field the template names is required.
5. "Not known:" and "Not applicable:". A field whose value comes from
   the client or from data that may not exist yet (a baseline, a
   figure, a date someone else sets) is `marketingKnown(schema)`. A
   field the author decides (an owner, a hypothesis, an action, a
   rule) is plain and required. A whole section the template or an
   example lets a client skip is `marketingOptionalSection(shape)`;
   every other section is `marketingSection(shape)`.
6. A rule the template states across fields (rows sum to a total, at
   most three objectives, exactly three scenarios, a date after
   another) is a `superRefine` issue with a path, with a failing
   variant in the test. Write no rule the template does not state.
7. Every export starts with `Marketing` or `MARKETING_` and has a
   one-line JSDoc. Lines at most 80 characters, files under about 300
   lines, functions under about 30. A body too long for one file puts
   its row schemas in `src/marketing-art-<id>-rows.ts`.
8. A field kind two of your artifacts share goes in
   `src/marketing-fields-<unit>.ts` (for example
   `marketing-fields-b4a.ts`), not in `marketing-fields.ts`. List in
   your report the ones you think every unit needs.

## Fixture

- Take the pack's example whose title names the artifact id. With
  several, take the one that fills most sections.
- `"_from"` names the example file. Every value comes from the
  example's text: transcribe, do not invent and do not improve. Prose
  over 80 characters uses `{ "$lines": [...] }`.
- The example's header lines become the envelope. Status words map to
  the enum (`in review` is `in-review`). A header line that says "Not
  known:" means the field is absent. `AED 4,200` is `"4200.00"`.
- "Not known: <how>" in the body is `{ "notKnown": "<how>" }`; a
  section that says "Not applicable: <why>" is
  `{ "notApplicable": "<why>" }`.

## When a template or an example is wrong

Do not edit anything under `skills/`. The schema follows the template
and stays tight; a small defect in an example does not block you.

- The example lacks a field the template names, gives a value that
  does not fit the field's type (a date written as "April week 1", a
  goal with no date), or joins two fields in one line: write the
  fixture so that it parses, changing only that field, and record it
  in `tests/fixtures/marketing/<id>.patches.json`: a list of
  `{ "path", "example", "fixture", "why" }`. A patch may restructure
  what the example says, use `notKnown` where the field is
  `marketingKnown`, or fill a missing value with the plainest value
  the example's text supports. It never changes a figure the example
  gives.
- The example carries content the template has no field for: leave it
  out of the fixture and record it in the same file with `"fixture":
  null`. The schema gets no key for it.
- A section the template writes as a paragraph, not as field lines:
  if the paragraph names its parts ("five attributes: ..."), type them
  as an object; otherwise it is `marketingProse`.
- A date the example gives as "Pending" or "On approval" belongs to a
  field that is `marketingKnown(IsoDate)`: `{ "notKnown": "Pending" }`.
- A unit that `MarketingUnit` lacks (minutes, a count per week): do
  not edit the shared file. Define one loose measure in your unit's
  fields file, `z.strictObject({ value: z.number(), unit: text(1, 40)
  })`, use it for those cells, and list the units in your report. A
  template column named "Unit" is `text(1, 40)`.

An artifact is blocked only when its template fails the template
test, or it has no example. For a blocked artifact commit nothing, go
on with the others, and report the defect exactly. Do not add an id
to `MARKETING_PENDING_PACK_FIX`. The lead sends every patches file to
the pack that owns the example; the aim is that they end up empty.

## Limits

Touch only: `src/marketing-art-<your ids>*.ts`, your stage file (added
lines only), `src/marketing-fields-<unit>.ts`,
`tests/marketing-art-<your ids>.test.ts` and
`tests/fixtures/marketing/<your ids>.json` with their
`.patches.json` files. Do not edit `index.ts`
(the lead adds the export lines), `marketing-fields.ts`, the envelope,
the registry, any other test, `org/`, `tools/`, `skills/`, `docs/`.
Tool versions are fixed by the lockfile: add no dependency. If a rule
here cannot be met, or two conflict, stop and report.

## Checks

From the repository root, all pass before you push:
`pnpm install --frozen-lockfile`, `pnpm -r typecheck`, `pnpm -r test`,
`node tools/gen-org.mjs --check`, `node tools/check-lines.mjs`.

## Report

Send the lead a message, and repeat it as your final message:
`s2-<unit>: pushed <sha>`; the result of each check and the test
count; per artifact: entered or blocked, the example used, the
fields you made `marketingKnown` or optional and the template words
that allow it, the cross-field rules written, the number of patches; blocked
artifacts with
the exact defect; kinds you put in your unit's fields file; skipped
or could not do; deviated and why; risks. End commit messages with:

```
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01CnH9wovZJdPmdViWVeyKpU
```
