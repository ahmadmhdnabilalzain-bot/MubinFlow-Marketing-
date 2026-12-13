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
- Level 4: a reader notices: register wobble, one country's marker in
  another speech's word in an Emirati line, a calque, a forward endearment.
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

## When to say unsure, not pass

- You cannot say how a line sounds and sound is the point.
- A word's local meaning is the risk and no source settles it.
- A joke depends on an accent or a reference you cannot test.
- The brief gives no reader or no countries.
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
