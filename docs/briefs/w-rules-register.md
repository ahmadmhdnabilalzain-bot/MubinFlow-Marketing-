ROLE: WORKER

# Brief: one register of every owner rule, code-checked wherever possible

From the lead session session_01CnH9worjd2ZkRvrkfhLwFb. LEDGER 4tn,
4tp, 4ts. Branch `claude/w-rules-register`, merged with
`claude/keen-hawking-l3f8cw` first. No pull request.

## Why

The owner has given many rule lists, not one list of 200: ui-bans
(4sd, 4sh: 200 and part 2), artwork rules (4sf), Nano Banana and no
stock (4sg), logo bans (4ta: 150), card bans (4tb: 100), SEO and GEO
bans (4tc: 100), product naming (4sv to 4sx), no Arabic in pictures
(4mn), "smart" not "AI" (4kl, 4to), the all-in-one rule (4tm), the
mistakes list in `skills/`, and others across `LEDGER.md`. Today each
list is checked in a different place, and only part of each by code.
The owner asked why code cannot check them all.

## Done when

1. `org/rules-register.json`: every item of every owner list and
   every owner rule in `LEDGER.md` that governs output, one row
   each: id, source (ledger id and list file), the owner's words,
   applies-to (page, picture, 3D, logo, card, copy, Arabic, SEO,
   flow), and `check`: `code` (with the gate name and its test),
   `pre-make` (checked on the plan before making, 4tp), or `review`
   (with the reason code cannot measure it).
2. Every item that can be measured is code: a gate with a planted
   fault. Measurable includes colours, sizes, contrast, fonts,
   spacing, counts, words and phrases, file kinds, picture
   dimensions and metadata, prompt text, made-by path, product
   names, Arabic script rules, link and schema facts. Put new gates
   in the existing checkers by area (`tools/lib/ui-bans*.mjs`,
   `seo-geo-gates.mjs`, logo and card gates where they exist); do
   not make a parallel checker.
3. A `review` row needs a written reason that a reviewer must see or
   read it (for example "the hierarchy reads clearly"); the lead
   reads every reason. Aim to leave as few as possible.
4. `tools/rules-register.test.mjs`: every ledger rule and list item
   has a row; every `code` row names a gate that exists and has a
   test; counts by source and by check are printed by
   `node tools/rules-register.mjs status`.
5. A report: totals per list (items, code, pre-make, review) before
   and after your work, filed in `docs/verification/w-rules.txt`.

## Scope

In: `org/rules-register.json`, `tools/rules-register*.mjs`, new gates
and their tests in the existing checker files. Coordinate by message
to the lead before editing a checker another worker is in the middle
of (W-K5 has `tools/check-ui-bans.mjs`, W-G4 has the SEO gates, W-T7
has `tools/lib/pre-make.mjs`).
Out: product code, pictures, any paid call (USD 0), visual making
(paused, 4tr), the judging hold (4sm, 4ts).

## Rules

Lines at most 80 characters, files under about 300 lines, functions
under about 30. British spelling. UAE only. The owner's words are
copied verbatim. Report to the lead with send_message: commit, checks
run, the totals, and what is left as `review` and why.
