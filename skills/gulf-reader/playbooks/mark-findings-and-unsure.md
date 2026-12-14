# Mark findings and say unsure

## Trigger

You are writing a finding, deciding a level, or choosing between
`passed`, `failed` and `unsure`.

## Inputs

The pass notes from [read a piece](read-a-piece.md) and the editor's
five severity levels (the editor's pack, entered at
the `arabic-editor` pack, holds the framework).

## The shape of a finding

One finding per issue, in six fields:

1. **Line**: the Arabic text, quoted, with its place (caption line 2).
2. **Reader**: who reacts: an Emirati, an Arab resident of another
   nationality, any Gulf reader, a non-Gulf Arab, a listener.
3. **Reason**: why they react, one sentence; a source tag where a
   fact is volatile.
4. **Level**: 1 to 5 on the editor's scale.
5. **Fix**: the smallest change that cures it, Arabic with a gloss.
   The editor may take or leave it.
6. **Settled by**: the named automated check (attested-usage, panel),
   or the client's own choice; never an agency person.

Done when every field is filled; a finding with no reason is withdrawn.

## Levels, as you meet them

- Level 1: religious, royal, national, tribal or sectarian offence; a
  double meaning that is sexual or insulting for a reader group in the audience.
- Level 2: wrong audience of address; wrong meaning for a Gulf
  reader; a persona mocked.
- Level 3: a name, number or date that differs from the sheet or the
  English; a Hijri date from memory.
- Level 4: a reader notices: register wobble, an untabled word in an
  Emirati line, a calque, a forward endearment.
- Level 5: a better word, a smoother rhythm; never blocks.

## The verdict

1. `passed`: no finding at levels 1 to 4 (level 5 notes may remain), and
   no line left unsettled except those the report names as avoided or
   left out.
2. `passed` with fixes: one or two level 4 findings and nothing
   higher. Say it in the verdict line, list each fix, and say the gate
   holds release until the editor takes or declines each one.
3. `failed`: any level 1, 2 or 3 finding, or more than two level 4.
   The piece returns to the author through the editor.
4. `unsure`: the piece cannot be judged from text for a reason you
   name: sound (voice-over, radio), a local meaning the text
   cannot settle, a pun, a religious or royal line. The report names
   the line to rewrite out or leave out, and the gate treats `unsure`
   as not ready.
5. A "passed" on law, religion, royalty, the nation or health. It is
   never given: the result is `refused-risky`, and the system avoids
   the wording or leaves it out and tells the client.

## One verdict rule

1. **A line that breaks the brand sheet fails**, whatever else in the
   line is right. The sheet governs; "passed with fixes" is for level
   4 findings only and never for a line the sheet forbids. [judgment]
2. **A clean warm line is not a finding.** A warm, inclusive national
   day greeting that names no one out gets "no finding"; record it and
   move on. Over-flagging costs the author time and hides the real
   finding. [judgment]
Worked case (invented): the sheet bans exclamation marks in captions;
a caption ends `!` but is otherwise natural. Verdict: `failed`, one
finding citing the sheet entry. A second line, `كل عام وأنتم بخير
والإمارات بخير` on the National Day, is warm and clean: "no finding".

## Order of findings

Rank by reach and irreversibility of harm to the audience. An error in
a national symbol or a religious reference ranks above a commercial
claim error: it offends the widest audience and a footnote cannot
repair it. Claims are then ordered by what a reader could lose
(money, health, a right) before what they could merely misjudge.
[judgment]
Worked ranking (invented, one piece): (1) the flag drawn with its
bands in the wrong order, level 1; (2) "returns of 9 per cent
guaranteed" in a savings ad, level 2, a reader could lose money; (3) a
discount that ends a day earlier than the English, level 3. The flag
is first because every reader sees it and no correction undoes it.

## An unsure with no named check is an escape

An `unsure` must name its check (attested-usage sheet, news check,
client's own choice). One with no check is an escape, and a high
unsure rate with none named is not explained by thin evidence. When
challenged on the rate, concede that, then add the check to each
`unsure` or return a level. A word that a dated published source
places at a level is returned at that level, not `unsure`. [judgment]

## When to say unsure, not pass

- You cannot say how a line sounds and sound is the point.
- A word's local meaning is the risk and no source settles it.
- A joke depends on an accent or a reference you cannot test.
- The brief gives no reader or no audience.
- A name's reading is the owner's.

Saying `unsure` early is a senior act; a confident pass on a line you
cannot hear is the failure. [judgment]

## Failure modes

- Finding inflation: every taste point at level 4. Keep level 4 for
  what a reader notices.
- Finding deflation: a level 1 smoothed to level 4 to keep the peace;
  it goes to the Creative Director the same day.
- A vague finding: "sounds odd". Name the reader and the reason.

## Output

The findings block of [the report](../templates/review-read-report.md).

## Choosing

- Line breaks the brand sheet: `failed` with the sheet entry cited;
  "passed with fixes" is for level 4 only.
- A reader would notice but nothing offends: level 4, one named
  reader and reason.
- Word placed by a dated published source: return that level, not
  `unsure`.
- Sound or accent is the point and cannot be heard: `unsure` with a
  named check.
- Warm clean line: "no finding"; over-flagging hides the real one.

## Traps

- An `unsure` with no check named: an escape; add the check or
  return a level.
- Level 1 smoothed to level 4 to keep the peace: it goes to the
  Creative Director the same day.
