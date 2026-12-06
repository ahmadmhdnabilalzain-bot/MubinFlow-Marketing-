# Brief: stage 2, units B and A3, round 2: schemas and examples agree

ROLE: WORKER

Your unit and branch are the ones you already have. Lead: the session
that started you. Time limit: 45 minutes. Open no pull request.

## Goal

In round 1 you wrote a schema from each template and, where the
pack's example fell short, patched your fixture and recorded the
patch. The packs have now filled their examples and changed some
templates. Bring each of your schemas and fixtures in line, so that
the fixture is the example as written and the patches file is empty.

Done when the checks pass and, for each of your artifacts, the
patches file is `[]` or every record left in it is exact enough to
hand to the pack as it is.

## Before you start

```
git fetch origin claude/zen-fermi-i987q2
git merge --no-edit FETCH_HEAD
pnpm install --frozen-lockfile
```

Your round 1 work is already on that branch, joined with the other
units. What changed around it:

- `src/marketing-fields.ts` now holds the kinds several units wrote:
  `MarketingLooseMeasure`, `MarketingClock`, `MarketingGulfTime`,
  `marketingOrNotApplicable`, `MarketingWeekday`, `MarketingCount`.
  Your own fields file lost its copies. Import from the shared file;
  do not edit it.
- `MarketingUnit` gained `minutes`, `seconds`, `milliseconds`,
  `kilobytes`, `weeks`, `months` and `points`. Where you used a loose
  measure for one of these, use `MarketingMeasure` now.
- The envelope's `handOff.to` accepts `all` when the catalogue's
  consumers are all agents.
- `src/index.ts` is generated: if you add or remove a source file,
  run `node tools/gen-org.mjs` and commit the result.
- The standard is version 6: read section 3 of
  `docs/standards/hand-offs.md` again.

## For each of your artifacts

1. Read the template and the example again, as they are now. The pack
   may have added fields, split a table in two, renamed a column, or
   made a header line (a period, a report number).
2. Make the schema say what the template says now: every field and
   column it names, required; `marketingKnown` only for a value that
   comes from the client or from data that may not exist yet;
   optional or not-applicable only where the template's words allow
   it. Remove every loosening you made in round 1 only because the
   example lacked something: a `marketingKnown` on a field the author
   decides, a `min(1)` where the template says five, a field typed as
   text because the example had words where the template asks a date.
3. Write the fixture again from the example, value for value. No
   stand-in text ("Not stated in the example") may remain.
4. Update the test's variants to the new shape; keep at least three
   that assert the path of the first issue.
5. Empty the patches file. A record may stay only if the example
   still falls short of the template after the pack's pass. Write
   such a record so the pack can act on it without asking: `path` as
   a dotted path into the document, with `*` for "every row";
   `example` as the exact words there, or null; `fixture` as what you
   used; `why` as what the template asks, in its own words.

## Limits

As in round 1: your own `marketing-art-*` files, your stage file
(your own entries), your fields file, your tests, fixtures and
patches files; plus the generated `src/index.ts`. Do not edit
`skills/`, the shared fields file, the envelope, the registry or
another unit's files. If the template itself is now wrong (it fails
the template test, or contradicts the standard), report it and leave
that artifact as it was.

## Checks

`pnpm install --frozen-lockfile`, `pnpm -r typecheck`, `pnpm -r test`,
`node tools/gen-org.mjs --check`, `node tools/check-lines.mjs`.

## Report

Send the lead a message, and repeat it as your final message:
`s2-<unit>: round 2 <sha>`; each check's result and the test count;
per artifact: what changed in the schema because the template
changed, the loosenings removed, and the patch records left (count,
and each one in a line); anything in a template you think is wrong;
deviated and why. End commit messages with:

```
Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01CnH9wovZJdPmdViWVeyKpU
```
