---
name: document-shapes
description: >-
  The exact shape of the body of every document an agent submits with
  artifact_submit: one JSON file per artifact. Open the file of the
  artifact you are writing before you write it.
---

# Document shapes

Generated from the contract by `tools/build-agents.mjs`. Do not edit.

Each file here is named `<artifact-id>.json` and holds four things:

- `artifact`: the artifact id.
- `headings`: each `## ` heading of the template with the `key`
  of the body that holds that section.
- `headerKeys`: body keys that hold header facts and have no heading.
- `body`: the JSON Schema of the body. A `$ref` points into its
  `$defs`.

## How to use one

1. Open `<artifact-id>.json` for the document you write, before you
   write it. Read `artifact_submit` in your tool list for the frame.
2. Write `body` as an object whose keys are the `key`
   values of `headings` (and `headerKeys`). Every key the schema lists as
   required is there. No other key is.
3. Follow the types: strings are strings, numbers are numbers, dates
   are `YYYY-MM-DD`, money is a string such as `"1200.00"`. A choice
   from listed words uses the listed word, in lower case with hyphens.
4. Where the schema allows `{ "notKnown": "..." }` for a field, a
   value you do not have is that object, with how it will be found.
   Where it allows `{ "notApplicable": "..." }`, a section or cell
   that does not apply is that object, with why.
5. Every text is plain: no control characters.
   An `aim` on a field is the length to write towards, not a limit: a
   longer text is accepted. `maxLength` is a real maximum.
6. A shape does not carry the rules across fields: rows that must add
   up, a total that must equal its lines, one row per id. The host
   checks those and names them in its refusal.
7. When `artifact_submit` refuses the document, it lists the paths
   at fault. Fix those and submit again.
