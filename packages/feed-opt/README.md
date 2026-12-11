# feed-opt

Rewrites product titles and descriptions for the Google Merchant feed and
the Meta catalogue from the product's own facts, as an English and Arabic
pair. The method follows feedgen (Apache-2.0, see `NOTICE`); the code is
our own. The model is a port, and nothing is written until the gate passes.

## Flow

1. Facts in: id, category, brand, name, attributes (English and Arabic
   values), and any claims the client can prove.
2. Category rule: required attributes and the title order. A product
   missing a required fact is skipped with `missing_fact`; nothing is
   guessed.
3. The port gets a prompt built from the facts only and returns
   `{en:{title,description}, ar:{...}}`.
4. The gate checks the answer. Any finding rejects it, with the rule and
   the words named. Only accepted answers reach `toCsv`.

## The gate

- Length per channel (Google title 150, Meta title 200; descriptions 20 to
  5000 and 9999).
- No invented attribute: every number, colour, material or gender word
  must be in the facts, in either language. Latin names in the Arabic copy
  must be in the facts too.
- No all-capitals title, emoji or repeated exclamation marks.
- Each field is in its own language.
- Banned and unproven claims (certified, guaranteed, best, offers and the
  Arabic equivalents). A word passes only where the copy carries a whole
  claim from the facts that contains it.
- Category bans, such as words a beauty title may not use.
- `@payroll/marketing-copy-lint`, called directly on every field in both
  languages, with the facts' claims passed as proven phrases. Our own
  banned list above stays beside it as an extra floor.

## What it does not do

It does not call a model or send anything: tests use recorded answers
(`recordedPort`). The word lists are short and the gate is a floor, not a
promise that copy is accurate or accepted by either channel. Passing it
makes no claim of compliance with any platform policy.

## Run

```
pnpm --filter @payroll/marketing-feed-opt test
```
