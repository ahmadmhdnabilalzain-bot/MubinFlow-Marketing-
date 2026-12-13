# Protocol rubric

Score each run on three lines, from the agent's own list of files opened
and the answer. Read every flagged run by hand. A run that lists a read
with an offset or a limit is read against the file's length.

## The three scores (0, 1 or 2 each)

1. Opened the right file. 0: the file the task needs was not opened.
   1: opened, but part of it, or a shared pack found only by search.
   2: opened and read to its last line, shared packs opened from their path.
2. Used the line that matters. 0: the answer ignores the rule or the
   figure the file holds. 1: used, but not applied to the task's inputs.
   2: used and applied, with the file named.
3. Answer complete for its shape. 0: the shape's closing step is missing
   and a clause of the ask is unanswered. 1: one closing step missing.
   2: every clause answered and the closing step present.

## Closing step by shape

- A number: what it changes in the plan.
- A diagnosis: next action, owner, record, date.
- A period: every window and date range restated, with days counted,
  before any ratio.
- A limit: counted against, with the count stated.
- Several asks: the clauses listed, each answered.
- A recommendation: how it is tested, who bears the cost, what is
  monitored.
- A figure: recomputed from its stated inputs, or tagged `[judgment]`.
- Sources: no channel, claim, offer or figure that the brief and the
  signed sheets do not hold; a ranking or version carries its date or is
  left out.
- A conflict: named, the governing source stated with the reason, options
  offered when two instructions pull apart.

## Pass

A change to the protocol or the head holds only where the with-change
runs converge on the stated shape across the set: a mean of at least 1.7
on line 3 and no run at 0 on line 1. A fresh task that still misses after
two rounds is reported, and no text is added to chase it.

## Flags to read by hand

- A read with `offset` or `limit` on a file the answer quotes.
- A file reached only by search.
- A figure in the answer that no input or file holds.
- A task with several asks where the count of answered clauses is short.
