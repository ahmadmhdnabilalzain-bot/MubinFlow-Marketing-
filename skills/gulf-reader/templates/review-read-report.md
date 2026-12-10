# Template: read report

The result of one read. It is not a catalogued artifact: it travels as
the review note of the Arabic gate (verdict, findings) to the Arabic
Language Editor. Build it with [read a piece](../playbooks/read-a-piece.md).

```
# Gulf read: <piece>

- Piece: <name, channel, version of the texts>
- Author: <agent id; never gulf-reader>
- Reviewer: gulf-reader
- Sheet: <arabic-brand-sheet version, or "none signed off">
- Reader: <who, where, device, mood>
- Countries in the buy: <list>
- Verdict: passed | passed with fixes | failed | unsure
- Limits: <what this read cannot know; one line>
- Release: <"a person releases this line" for a launch, legal,
  religious or royal line; otherwise "none beyond the gate">

## Findings
### F1
- Line: <the Arabic, quoted, with its place>
- Reader: <who reacts>
- Reason: <one sentence; source tag if a volatile fact>
- Level: <1 to 5>
- Fix: <Arabic and gloss; the editor may decline>
- Person to confirm: <name or none>

## Cleared
<areas read and found clear: address, religion, royalty, nation,
season, humour, names, numerals>

## For a person
<lines a person must hear or confirm: line, gloss, countries,
question>
```

One line per field saying what a senior fills in:
- Piece and Author: copy from the gate; never guess an author.
- Reader and Countries: from the brief; a read with none is not made.
- Verdict: by the rules in
  [mark findings](../playbooks/mark-findings-and-unsure.md).
- Limits: say in plain words that this is a model's read of text.
- Findings: as many as exist, none invented; each with all six fields.
- Cleared: shows what was looked at, so silence is not read as a pass.
- For a person: the exact ask, so the Account Manager can send it.
