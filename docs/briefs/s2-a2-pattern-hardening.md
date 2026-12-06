# Brief: stage 2, unit A2: harden the pattern

ROLE: WORKER

Branch: `claude/s2-a-foundation` (continue on it after merging the
integration branch). Lead: the session that started you. Time limit:
75 minutes. Open no pull request. Do the work yourself.

## Goal

Unit A is merged and an independent review judged it sound as a base.
Seven sub-sessions will copy it for 50 more schemas. This unit closes
the gaps that would be copied fifty times: the registry cannot drift,
the tests fail when they should, shared field kinds exist, the
envelope checks its own coherence, the generator refuses bad data.
Tightening the three pilot bodies to their templates is a later step
(the packs are fixing their templates and examples now): do not do it
here, but mark what will tighten.

Done when `pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`pnpm -r test`, `node tools/gen-org.mjs --check` and `npm run check`
pass, and each numbered item below has a test that fails without it.

## Before you start

```
git fetch origin claude/zen-fermi-i987q2
git merge --no-edit FETCH_HEAD
pnpm install --frozen-lockfile
```

`org/artifacts.json` and `org/org.json` changed (reviewers, consumers,
stage steps): run `node tools/gen-org.mjs`. The hand-offs standard is
version 4: read section 3 again (an `Approval` header line exists; a
template and its examples are one contract).

## Registry and stage files

1. One entry per artifact. Each stage file exports one map from
   artifact id to `{ schema, sections, header }`, where `sections` is
   the heading-to-key map and `header` lists body keys that hold
   header facts with no `## ` heading (for the client report:
   `period`). Type the map `satisfies Partial<Record<
   MarketingArtifactId, MarketingEntry>>` so a misspelt id does not
   compile. The registry derives everything from the seven maps: a
   later unit edits its own stage file and nothing else.
2. Which file holds which id is generated, not typed by hand:
   `tools/gen-org.mjs` emits `MARKETING_STAGE_FILE`, a map from
   artifact id to one of `onboarding`, `strategy`, `planning`,
   `production`, `reach`, `convert`, `results`. Rule: the artifact's
   stage, except that `execution` splits by producer (`reach` for the
   social media manager and the SEO specialist; `convert` for the
   rest) and `optimisation`, `reporting` and `operations` all go to
   `results`. A test fails when a stage file registers an id that
   belongs to another file.
3. `marketingSchemaFor(id)` keeps its type: generic over the id,
   returning that artifact's schema type when registered.
4. Registry tests state behaviour, not today's list: registered ids
   are catalogue ids (checked on the keys of the merged map, not on a
   list derived from the catalogue); registered plus pending equals
   the catalogue; an unknown string returns undefined. No test names
   an artifact that a later unit will register.

## Template and example tests

5. `marketing-template-map.test.ts`: fail when the template has no
   fenced block; use the block that contains the title line (`# `
   with the artifact id in backticks); ignore only `Open items` and
   `Hand-off`. Check both ways: every heading is a key of `sections`;
   every value of `sections` is a body key; every body key is a value
   of `sections` or listed in `header`.
6. Add `marketing-example-map.test.ts`: for every registered
   artifact, the fixture names its source in `_from`; that file
   exists under the producer's `examples/`; every `## ` heading of
   the example (outside fenced blocks, without `Open items` and
   `Hand-off`) is a key of `sections`; and the fixture's body has a
   non-empty value for every key those headings map to.
7. Two of the three pilot templates and all three examples do not yet
   meet tests 5 and 6 (the packs are fixing them). Until they do,
   keep a list `MARKETING_PENDING_PACK_FIX` of artifact ids in one
   test helper; tests 5 and 6 skip an id on that list and a separate
   test fails if an id on the list would now pass (so the list can
   only shrink). Start it with the ids that fail today and say which
   in your report.
8. Broken-variant tests assert the path of the first issue, not only
   that parsing failed. Add tests that fail without: the
   date-or-horizon rule, the three scenarios, three to five actions.

## Shared field kinds (`marketing-fields.ts`)

9. Write these once, with a JSDoc line each, and use them in the
   three pilots:
   - `MarketingRef`: artifact id and version (used by `builtFrom`).
   - `MarketingOwner`: an agent id, or `{ person: <role or name> }`,
     or the string `client`.
   - `MarketingPeriod`: `YYYY-MM`. `MarketingWeek`: ISO week
     `YYYY-Www`.
   - Money: every amount in dirhams is the `Money` string. A measured
     value that is not money is `{ value: number, unit }` with
     `MarketingUnit` (`count`, `percent`, `ratio`, `days`, `hours`,
     `stars`, `aed`): `percent` is 0 to 100; `ratio` is a multiple
     such as a return on ad spend of 2.58; `aed` is allowed in a
     measure only where one decimal or a derived figure is shown (a
     cost per result in a report) and is a number, never a string.
   - `marketingTable(row, { min, max })`: an array of strict row
     objects; a template's table columns are the row's keys.
   - `marketingSection(shape)`: a strict object for a section that
     always applies; `marketingOptionalSection(shape)`: the same, or
     `{ notApplicable: <reason> }`, for a section the template lets a
     client skip. A section is never simply absent.
   - `marketingKnown(schema)`: the value, or `{ notKnown: <how it
     will be found> }`, for a field the template names and a client
     may not have yet.
10. A rule for optional keys, stated at the top of the file and
    followed in the pilots: `.optional()` only where the template
    says the field is optional. A field loosened today only because
    the pack's example lacks it carries the comment `// TIGHTEN:
    <template wording>` on its line. List every such line in your
    report; the lead sends them to the packs.

## Envelope (`marketing-envelope.ts`)

11. Add the `approval` line's coherence and these rules, each with a
    passing and a failing test, each as an issue with a path:
    - `signOff`, `approval`, `clientApproval` and `release` are
      absent while status is `draft`, `in-review` or
      `changes-requested`;
    - `clientApproval` and `release` need the sign-off when the
      catalogue names a signer;
    - a release at level 0 carries no `standingRelease`;
    - `builtFrom` has no duplicate and names the document's own
      artifact only at a lower version;
    - at most one review per reviewer;
    - no review, sign-off, approval, client approval or release is
      dated before the document's `date`; the release is not before
      the sign-off;
    - `handOff.to` is not the author; `openItems.owner` is a
      `MarketingOwner`.
    Not here (they belong to the workflow rules of unit E): whether a
    strategy is major, verdicts against status, dates across
    versions.

## Generator (`tools/gen-org.mjs`)

12. Refuse an id that is not kebab-case, and a duplicate agent or
    artifact id, with a message naming it; write nothing.
13. Also generate from `org/org.json`: the stages with their steps,
    the support stages, `MARKETING_RULES` (the major-strategy
    conditions, the default release level) and `MarketingApprovalWhen`
    as an enum of the `when` values in use.
14. The generated file may pass 300 lines; say so in its header
    comment. Split nothing by hand.

## Fixtures

15. Replace `$join` by `$lines`: an array of strings joined with a
    single space, each piece broken at a space, so a fixture reads
    as prose. A paragraph break inside prose is an empty string in
    the array, joined as a blank line. Convert the three fixtures.

## Limits

Touch only `packages/contract/`, `tools/gen-org.mjs`, its test, and
`package.json` if a script must change. Do not edit `skills/`,
`evals/`, `org/`, `docs/`. Keep every existing rule of the unit A
brief (`docs/briefs/s2-a-foundation.md`): versions, style, prefixes,
80 characters, tests first. If two rules here conflict, or one cannot
be met, stop and report.

## Report

Send the lead a message, and repeat it as your final message:
`s2-a2: pushed <sha>`; the five commands' results; test counts; per
item 1 to 15: done, or not done and why; the `TIGHTEN` list (file,
line, template wording); the pending-pack-fix list; what a unit B
session must do to add one artifact (the exact files and the order),
in ten lines or fewer, because that text goes into their briefs.
