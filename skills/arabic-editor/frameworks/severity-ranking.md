# Severity: how to rank a finding

Verified: 2026-12-14

Read when writing any finding or deciding what a review result is.
Every finding in the pack's checklists and playbooks uses these five
levels.

## The levels

1. **Offence**: religious, cultural, political or personal offence; a
   sacred phrase misspelt or used to sell; anything the audience would
   call disrespectful. Blocks release; the automated reader panel and the
   attested-usage sheet see it; the Creative Director is told the same
   day. [judgment]
2. **Wrong meaning**: the Arabic says something other than the brief or
   the English, or states a claim the brief does not hold (a cure, a
   guarantee, a superlative with no proof). Blocks release; the piece
   returns to the author.
3. **Wrong name or number**: a name, price, date, phone number, unit or
   address that differs from the sheet or the English. Blocks release;
   one wrong figure outweighs many right ones.
4. **Error a reader notices**: spelling, agreement, punctuation,
   register mix, a calque, wrong direction. Blocks release until fixed.
   A fix that changes letters or marks only is confirmed without a new
   full review.
5. **Style**: a better word, rhythm, order. Never blocks; the author
   may decline with a reason (disagreement playbook).

Two placements that are often argued [judgment]:
- Address that breaks the sheet's address rule (a feminine possessive
  to a mixed audience, a masculine imperative to a women's
  programme) is level 2, as in the Gulf reader's pack: the line
  speaks to the wrong readers. A gender slip that still matches the
  sheet's address is level 4 agreement.
- A calque that is correct Arabic and understood, only stiff
  ("قم بطلب"), is level 5. A calque that changes the meaning or reads
  as translated is level 2 or 4 by the machine-and-translated
  framework. In an edit task, rewrite it: see [the edit section](
  machine-and-translated-arabic.md).

Keep the levels the brief or the review record already gives; never
re-level a finding silently. If you think a level is wrong, say so in
one line and keep the recorded level until the creative director
agrees.

## The result of a review

- **Pass**: no finding at levels 1 to 4; level 5 style notes may
  remain, and the author may decline them.
- **Pass with fixes**: no level 1 to 3, and at most two level 4. The
  author fixes and the editor checks the changed lines only. One
  exception: a level 3 that only the attested-usage check can confirm (a
  handle's spelling) does not stop the set if nothing has run yet.
- **Return**: any level 2 or 3, or three or more level 4, or a piece
  that reads as translated (see that framework). Re-review in full.
  If any part has already run (a title tag, a live ad), the call is
  "return" and the live line is fixed first.
- **Escalate**: any level 1; a level 2 or 3 the author disputes (see the
  disagreement playbook); a matter only the client or the attested-usage check
  can settle.

A piece that is correct passes as it is: write "pass, no changes" and
nothing else. Inventing level 5 findings to look thorough is itself a
failure.

## How to write a finding

One finding per issue, in this shape:
- Where: the piece, the line or frame, the quoted words. Check the
  line number against the file itself, not a pasted excerpt or a
  count from memory. One finding per kind per line: two kinds on
  one line are two findings; the same kind twice on one line is one
  finding that quotes both words.
- Level: 1 to 5, with its name.
- What is wrong: one sentence, with the rule or sheet entry.
- Fix: the corrected Arabic, with a gloss.
- Evidence: the sheet entry, the English line, or the reference.
- Who settles it, if not the author: "attested-usage check" or "automated
  check".

## Unsourced figures

A figure in a brief with no source (search volumes, counts, rates) is
never repeated in your note as if it held. Strike it, or ask the
sender for the export. Write "volume not sourced; export asked".

## Ranking ties

Rank first by level, then by the reader's first sight (headline before
body), then by order. When one root cause produces many findings (the
Latin comma in every line) write one finding and list the lines.

## Worked mini-example

A caption has "انشاء الله" (level 1), a price of 120 against 150 in
the English (level 3), "اسعار" for أسعار (level 4) and a preferred
"الآن" for "اليوم" (level 5). Result: escalate; the level 1 goes to the
creative director the same day, and the level 3 returns the piece.

## Failure modes

- Burying a level 3 under a list of level 5 notes.
- Ranking by how much an item annoys the editor.
- Calling a level 2 claim problem "style" because the Arabic is fluent.

## How the levels map to the trade's error typology

The MQM typology has seven top dimensions: terminology, accuracy,
linguistic conventions, style, locale conventions, audience
appropriateness, and design and markup. It says the user should pick
the granularity that suits the setting, and offers a Core subset for
comparison between users. [S13700] The pack keeps five levels because
a marketing review needs a release decision, and records the MQM
dimension beside the level when a client asks for a report:

| Level | Usual MQM dimension |
| --- | --- |
| 1 Offence | audience appropriateness |
| 2 Wrong meaning | accuracy |
| 3 Wrong name or number | accuracy, locale conventions |
| 4 Error a reader notices | linguistic conventions, terminology |
| 5 Style | style |

Design and markup findings (direction, joining, a lost mark) carry the
level of their effect on the reader: a swapped price in a layout is
level 3. The weights and the penalty sum live in
[the MQM file](../library/m1/mqm-and-iso-17100.md); this file only
fixes the level. [judgment]

## Method for ranking

1. Ask what the reader would do or think: be offended, misled, misled
   about a figure, stop at an error, or notice nothing.
2. Take the highest level that answer supports; do not average.
3. Check the sheet and the brief for a level they already record.
4. Write the finding in the shape above; group by cause.
5. Run the result rule (pass, pass with fixes, return, escalate).
Starting point: the reader's reaction, not the editor's irritation.
Depart when the review record already gives a level: keep it and say
in one line if you disagree.
Trap: ranking by how many times the fault appears; frequency is for
grouping, level is for the reader.

## Choosing: level for the doubtful cases

- A fluent claim the brief never made: level 2. Why not 5: fluency
  hides the claim, and the client carries the risk.
- A price that matches the English but not the sheet: level 3, and ask
  which is right. Why not 4: a wrong figure outweighs spelling.
- A brand name typed in two forms in one piece: level 3 against the
  sheet; level 4 if the sheet is silent. Why not 5: it looks like two
  brands.
- A register mix that the client's own voice allows: level 5 or no
  finding. Why not 4: the sheet settles it.
- A sacred phrase beside a price: level 1 until the client's authorised
  user decides. Why not 4: the reader is the judge.
Fits: every review. Does not fit: scoring a delivery (see the MQM file).
