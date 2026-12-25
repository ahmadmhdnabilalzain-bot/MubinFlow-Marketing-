# Brief: stage 2, unit A: foundation (pilot)

ROLE: WORKER

Branch: `claude/s2-a-foundation`. Lead: the session that started you.
Time limit: 75 minutes. Open no pull request. Do the work yourself.

## Goal

Build the base every later unit of stage 2 copies: a TypeScript
workspace in the main product's style, the org data as generated
typed constants, the frame every hand-off document shares as one
schema, a registry, and three artifact schemas done end to end.

Done when, from the repository root, all of these pass:

```
pnpm install --frozen-lockfile
pnpm -r typecheck
pnpm -r test
node tools/gen-org.mjs --check
npm run check
```

## Read first

`CLAUDE.md`; the plan,
`docs/superpowers/plans/2026-12-06-plan-2-agents-and-workflow.md`
(your unit is A; decisions 1 and 2 are yours to implement);
`docs/standards/hand-offs.md` (section 3 is the frame);
`org/org.json`, `org/artifacts.json`; the three templates and one
example of each:
`skills/client-onboarding/templates/client-brief.md`,
`skills/marketing-strategist/templates/marketing-strategy.md`,
`skills/marketing-analyst/templates/client-report.md`, and the files
under each pack's `examples/` that are a finished artifact of that
kind.

## Fixed decisions (do not revisit)

- Tool versions, exactly: pnpm 10.28.0 (already installed), TypeScript
  7.0.2, zod 4.6.7, vitest 5.1.2, tsx 4.23.15, fast-check 4.11.0,
  `@types/node` 22.20.7. They are the main product's. If one cannot be
  installed, stop and report; do not pick another.
- No linter, no formatter, no build step. Packages export their
  TypeScript source.
- `tsconfig.base.json` at the root, exactly these compiler options:
  `target ES2022`, `module ESNext`, `moduleResolution Bundler`,
  `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`,
  `noImplicitOverride`, `noFallthroughCasesInSwitch`,
  `isolatedModules`, `esModuleInterop`, `skipLibCheck`, `types: []`,
  `noEmit`.
- The package is `packages/contract`, named `@payroll/contract`: the
  name the main product uses, so code written against it here runs
  there unchanged. `package.json`: private, version 0.0.0, type
  module, `exports: { ".": "./src/index.ts" }`, scripts `typecheck`:
  `tsc --noEmit && tsc --noEmit -p tsconfig.node.json`, `test`:
  `vitest run --passWithNoTests`; dependency zod; dev dependency
  `@types/node`. `tsconfig.json` extends the base, `types: []`,
  includes `src`. `tsconfig.node.json` extends the base, `types:
  ["node"]`, includes `src` and `tests`. Tests live in `tests/`, not
  beside the source.
- House style: flat `src/`, kebab-case file names, extensionless
  relative imports (`from "./primitives"`), double quotes, one name
  for a schema and its type (`export const X = z.object({...});
  export type X = z.infer<typeof X>;`), a one-line JSDoc on each
  export.
- Every file of this module is named `marketing-*`. Every exported
  name starts with `Marketing` (types and schemas) or `MARKETING_`
  (constants), because they will share a barrel file with a hundred
  other modules.
- `src/primitives.ts` is a mirror of the main product's file, limited
  to what this module uses, with a header comment saying so:

```
export const Id = z.uuid();
export const IsoDate = z.iso.date();
export const Timestamp = z.iso.datetime();
/** AED on the wire: two decimals, never negative, never a float. */
export const Money = z.string().regex(/^\d{1,9}\.\d{2}$/);
export const Lang = z.enum(["en", "ar"]);
/** No control or bidi-override characters. */
export const SAFE_TEXT = new RegExp("^[^\\u0000-\\u001f\\u007f-\\u009f" +
  "\\u202a-\\u202e\\u2066-\\u2069]*$");
export function text(min: number, max: number) {
  return z.string().trim().min(min).max(max).regex(SAFE_TEXT);
}
export function listOf<T extends z.ZodType>(item: T) {
  return z.object({ items: z.array(item) });
}
```

  Markdown sections contain line breaks, which `SAFE_TEXT` forbids.
  Add in a `marketing-` file, not in `primitives.ts`, a `marketingProse
  (max)` that allows line feed and tab and forbids the rest.

## Files

Create:

- `pnpm-workspace.yaml` (`packages/*`), `tsconfig.base.json`,
  `pnpm-lock.yaml` (committed).
- `tools/gen-org.mjs` and `tools/gen-org.test.mjs`: reads
  `org/org.json` and `org/artifacts.json`, writes
  `packages/contract/src/marketing-org.ts`; `--check` writes nothing
  and exits 1 when the file on disk differs. The generated file starts
  with a comment that it is generated and from what, and keeps every
  line within 80 characters. It exports: `MarketingAgentId` (zod enum
  of the 17 ids), `MarketingArtifactId` (zod enum of every artifact
  id), `MarketingStageId`, `MARKETING_AGENTS` (id, title, group,
  reportsTo, manages), `MARKETING_ARTIFACTS` (id, name, stage,
  producer, consumers as a list or the string `"all"`, reviewers,
  signOff or null, approval or null), each `as const` and typed.
- `packages/contract/src/marketing-envelope.ts`: the frame of section
  3 of the hand-offs standard as one schema, `MarketingEnvelope`:
  artifact id, client, version (integer from 1), date, author, status
  (`draft`, `in-review`, `changes-requested`, `signed-off`,
  `released`, `superseded`), builtFrom (artifact id and version),
  reviews (by, verdict `agree` | `change` | `object`, date, optional
  note), optional signOff (by, date), optional approval (by, date),
  optional clientApproval (name, role, date, proof), optional release
  (by: the person's name, date, level 0 to 2, optional standingRelease
  name), openItems (item, owner, optional due), handOff (to, next,
  optional by). And `marketingArtifact(id, body)`: returns the schema
  of a whole document, `{ envelope, body }`, that also checks against
  `MARKETING_ARTIFACTS`: the envelope's artifact is `id`; the author
  is the catalogue's producer; a signOff is by the catalogue's signer
  and is absent when the catalogue has none; every review is by a
  catalogue reviewer; status `signed-off` or later needs the signOff
  when the catalogue names a signer; status `released` needs the
  release. Each failure is a zod issue with a path and a plain
  message.
- `packages/contract/src/marketing-fields.ts`: `marketingProse` and
  the few field kinds the three pilot schemas share (for example a
  KPI row, a budget line, a percentage). Keep it small.
- `packages/contract/src/marketing-art-client-brief.ts`,
  `marketing-art-marketing-strategy.ts`,
  `marketing-art-client-report.ts`. Each exports the body schema
  (`MarketingClientBriefBody`), the whole document
  (`MarketingClientBrief = marketingArtifact("client-brief", ...)`)
  and `MARKETING_CLIENT_BRIEF_SECTIONS`: a map from each `## ` heading
  of the template (inside its fenced block, without the frame's
  `Open items` and `Hand-off`) to the body key that holds it. Rule
  for a body: a section another agent or the workflow reads as data
  is typed (ids, dates, `Money`, enums, rows of a table as arrays of
  objects); a narrative section is `marketingProse(max)`. To decide,
  read the Inputs lines of the playbooks of the artifact's consumers
  (`grep -rn "client-brief" skills/*/playbooks`): a field a consumer
  names must be a required key.
- Seven stage maps, each `export const MARKETING_STAGE_<NAME> = {...}
  as const` from artifact id to document schema, empty except for
  your three: `marketing-stage-onboarding.ts`,
  `marketing-stage-strategy.ts`, `marketing-stage-planning.ts`,
  `marketing-stage-production.ts`, `marketing-stage-reach.ts`
  (community-rules, publishing-log, engagement-log, seo-audit,
  keyword-map, seo-change-set), `marketing-stage-convert.ts`
  (paid-media-plan, campaign-build, cro-audit, experiment-plan,
  landing-page-spec, landing-page-build, qa-report, lifecycle-map,
  email-campaign), `marketing-stage-results.ts` (optimisation,
  reporting and operations artifacts). Put a comment in each listing
  the artifact ids that belong there.
- `packages/contract/src/marketing-registry.ts`: joins the seven maps;
  `marketingSchemaFor(id)` returns the schema or undefined;
  `MARKETING_SCHEMA_PENDING`: the artifact ids with no schema yet,
  computed, not typed by hand.
- `packages/contract/src/index.ts`: re-exports `primitives` and every
  `marketing-*` file.
- `packages/contract/tests/`: `marketing-envelope.test.ts` (each rule
  of `marketingArtifact`, passing and failing);
  `marketing-registry.test.ts` (registered ids are catalogue ids;
  registered plus pending equals the catalogue);
  `marketing-template-map.test.ts` (for every registered artifact:
  read `skills/<producer>/templates/<id>.md`, take the `## ` headings
  inside the fenced block, drop `Open items` and `Hand-off`, and
  require that each is a key of the artifact's sections map and that
  each mapped key exists in the body schema; later units get this
  test for free); one `marketing-art-<id>.test.ts` per pilot artifact
  that parses `tests/fixtures/marketing/<id>.json` and rejects three
  broken variants.
- The fixtures: transcribe one finished example from the pack into
  JSON for each of the three artifacts (say in a top-level
  `"_from"` key which example file). The fixture is the pack's
  example, not something written to fit your schema: where the
  example lacks a field your schema requires, or carries content your
  schema has no place for, that is a finding: list it in your report
  and decide by the rule above, do not bend the fixture.

Change:

- `package.json` (root): dev dependencies and scripts `typecheck`
  (`pnpm -r --if-present typecheck`), `test:ts` (`pnpm -r
  --if-present test`), `gen` and `gen:check`, and `check` extended to
  run them all. Every line at most 80 characters.
- `tools/check-lines.mjs` and its test: add `docs` and `protocol` to
  the checked roots, skip the files `docs/history/chat-owner-*` (the owner's
  words, kept verbatim), and check the Markdown and JSON files at the
  repository root. Five existing lines in `docs/verification/` are
  over 80 characters: leave them, the lead fixes those; make your
  test use the fixture tree, not the real one, and say in your report
  that `npm run check` fails on exactly those five lines if it does.

Touch nothing under `skills/`, `evals/`, `org/` or `docs/`.

## Tests come first

Write each test before the code it tests and watch it fail for the
right reason. The schema tests and the generator test are the unit's
proof; a schema with no failing-case test is not done.

## What the lead will read first

`marketing-envelope.ts`, the three body schemas against their
templates and consumers, and your list of findings where a pack
example and a schema disagreed. Those findings matter more than
speed: they go back to the packs.

## If something here is wrong

If a rule in this brief cannot be met, or two of them conflict, stop
and report it. Do not work round it.

## Report

Send the lead a message, and repeat it as your final message:
`s2-a: pushed <sha>`; the result of each of the five commands; test
counts; the diff stat; then: findings where an example and a schema
disagreed (file and field); decisions you had to make that this brief
did not settle; skipped or could not do; deviated and why; risks.
End commit messages with:

```
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01CnH9wovZJdPmdViWVeyKpU
```
