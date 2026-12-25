# Nothing of the old is left beside the new

ROLE: WORKER

Branch: the one named in the message that started you. Report to the lead.

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

The owner, 25 December 2026 (LEDGER 5dr): "whatever that is not aligning
with what I'm saying has to be removed totally, because I don't want to
end up with mix-up stuff"; "Since we started those 3 tasks ... and going
forward"; "I don't want you later ... tell me, oh, the agent mixed up with
something old we did."

## Goal

One data file, `org/old-ways.json`: for each order of LEDGER 5db to 5dr
one row or more: the order, the old thing it replaces in plain words, how
it is searched for (paths, words in all spellings, code shapes, and what
an agent is told), and the few places that may keep it with the reason.
Only written decisions, chat history and `spend/` are kept by nature.

One test, `tools/old-ways.test.mjs`, runs every row over the whole tree and
fails on a hit, and fails when an order from 5db on has no row. Use the
searches that exist (removed names, five services, talk guard, gone by
owner); do not write a second one beside them.

## How

1. Inspect first: read the order, then the code, prompts, skills, templates,
   tests, settings and briefs it touches. Words alone miss an old way said
   differently, so also read what each of the 23 agents is really given
   (its file, its packs, its prompt as built) for each order.
2. Report every hit: place, old way, what stands in its place now. A hit in
   a file another worker holds goes to that worker with the row; you mend
   only what nobody holds. No knowledge page goes on your own word: name it.
3. Plant one old line a row: the test must catch it. Then take it out.

## Out

No service run, no model run, nothing paid. Knowledge outside these orders.

## Report

Head, rows, hits found, hits left with who holds each, tests with counts,
what you could not read.
