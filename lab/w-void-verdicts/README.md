# w-void-verdicts: live run (LEDGER 4op), 18 Dec 2026

The owner ruled that all previous judging scores are invalid. The cut is
`org/verdict-void.json` (03:00 UTC on 18 Dec). Every run below was made
the same day, with the real tools, on the real tree. "Before" is the tree
at the start commit (e28d188f), run with its own code from a second
checkout; "after" is this branch. No paid model call was made.

Files here:

- `movers-before.txt`, `movers-after.txt`: every row mover run for real
  (`movers-run.sh`), the catalogue hashed before and after each, and the
  counts of rows standing on a verdict (`count-plain.mjs`).
- `gate-before.txt`, `gate-after.txt`: the visual gate, the floor gate and
  owner-show given a pass made on 17 Dec, one made at 02:59 on 18 Dec,
  one with no date and one made now (`gate-run.mjs`).
- `other-before.txt`, `other-after.txt`: social floor passes, families on
  offer to clients, effects wins (`other-run.mjs`).
- `rows-migration.txt`: the migration (`node tools/verdict-void-rows.mjs`).
- `planted-faults.txt`: each rule broken on purpose, the test seen to
  fail, the fault removed, the test seen to pass.

## Counts

| | before | after |
|---|---|---|
| catalogue rows | 7779 | 7779 |
| rows with a `verdict` key | 341 | 0 |
| rows "ours" (no gap) in the d parts | 211 | 0 |
| rows "ours" on a verdict that counts | 0 | 0 |
| gaps that name a verdict (`gap.verdict`) | 127 | 0 |
| gaps that say "not judged (4op):" | 0 | 973 |
| social floor passes in the files | 10 | 10 |
| social floor passes that count | 0 | 0 |
| families offered to clients | 4 | 0 |
| effects pairs whose latest verdict is a win | 12 | 12 |
| effects wins that count | 0 | 0 |

The 973 rows: b 350, c 55, d 263, d2 153, d3 152. They are the 341 rows
with a verdict key (shader 302, texture 24, cursor 7, mockup 8), the
gaps that carry a pre-cut score (props, templates, textures, logos,
cursors, shaders) and the MCP interface rows (24 "ours" rows through
`lab/w-gap-mcp/verdicts/`). The old verdict is named in `gap.history`.

## Gates, same case before and after

| case | before | after |
|---|---|---|
| pass made 17 Dec | accepted | refused |
| pass made 02:59 on 18 Dec | accepted | refused |
| pass with no date | accepted | refused |
| pass made now | accepted | accepted |

The three gates are the visual gate (`visualShownProblems`), the floor
gate (`floorShownProblems`) and owner-show. For owner-show an undated
verdict is also refused by the schema (a verdict needs `at`).

## Movers

All seven (cursor, interface, logo, props, image-effect, shader rows and
the migration) leave the catalogue unchanged after the migration: none
brings a row back to "ours" on a pre-cut verdict. At the start commit
the same movers kept 211 rows "ours" on pre-cut verdicts.
