# Brief: final round, templates and examples (2026-12-06)

ROLE: WORKER

For the session that built a role pack. Stage 2 writes a typed schema
for every hand-off document from its template and tests the schema
against the pack's examples. The first three schemas showed that
examples drop, rename or reorder their template's sections and leave
fields out. This round makes each template and its examples one
contract. The rule is section 3 of `docs/standards/hand-offs.md`
(the part beginning "A template and its examples are one contract").
The lead's message adds what the final cross-pack check found in your
pack.

## Before you start

```
git fetch origin claude/zen-fermi-i987q2
git merge --no-edit FETCH_HEAD
pnpm install --frozen-lockfile
```

Then read section 3 of the hand-offs standard again, and run
`node tools/validate-pack.mjs skills/<your pack>`: the `frame` and
`examples` checks now list what must change.

## What to do

1. **Templates.** Each `templates/<artifact-id>.md` holds its whole
   structure in one fenced block: the title line, the header lines,
   the template's own `## ` sections, then `## Open items` and
   `## Hand-off`. Under each section, one line per field saying what a
   senior fills in, with the field's kind where it matters: a date
   (`YYYY-MM-DD`), an amount in AED, a percentage, an agent id, an
   artifact id and version, one value from a stated list. A table is
   written as a Markdown table with its column names. Notes about how
   to use the template stay outside the fenced block.
2. **Fields consumers read.** For each artifact you produce, read the
   Inputs lines of the consumers' playbooks
   (`grep -rn "<artifact-id>" skills/*/playbooks`): every field a
   consumer says it reads has a named place in your template.
3. **Examples.** Every example that is a finished artifact starts
   with the template's title line and header, filled in, and carries
   the template's `## ` headings: same words, same numbers, same
   order, none added, none left out. Every field the template names
   has a value, or "Not known:" and how it will be found, or the
   section says "Not applicable:" and why. Content that has no place
   in the template is a sign the template lacks a field: add the field
   to the template, then fill it in every example. The frame's facts
   (status, reviews, sign-off, client approval, release) are in the
   header only.
4. **Each artifact has an example.** Every artifact you produce has
   at least one finished example for a fixture client. If one is
   missing, write it, from the fixture file's figures.
5. **Other examples.** An example that is a worked finding and not an
   artifact keeps its own format and does not carry an artifact id in
   its title.
6. **Evals.** Scenarios and rubric lines that rest on text you
   changed change with it.

## Limits

Touch only `skills/<your pack>/`, `evals/<your pack>/` and
`docs/verification/<your pack>.md`. Change no sourced fact. Keep
every figure consistent with `docs/standards/fixture-clients.md` and
with the home packs. Every line at most 80 characters, files under
300 lines: split a long example's tables rather than squeezing them.
If a rule here cannot be met, stop and report.

## Checks

`node tools/validate-pack.mjs skills/<your pack>` and
`node tools/check-lines.mjs`: both pass before you push.

## Finish

Push to `claude/kb-<pack-id>`, open no pull request, and send the
lead: `<pack-id>: final <sha>`; then per artifact you produce: fields
added to the template, sections added to examples, examples written;
then one line per item of the lead's message; then: skipped or could
not do; deviated and why. Time limit: 45 minutes.
