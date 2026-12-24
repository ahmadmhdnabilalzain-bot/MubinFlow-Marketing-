# Review generated speech from its transcript and report

Verified: 2026-12-14

## Trigger

Arabic speech has been generated and the product supplies a timed
transcript and, where it exists, the viewer's report (see the
`viewer-or-check` marker in the video packs).

## Inputs

- The approved script and its verdict.
- The timed transcript of the generated audio.
- The viewer's report, with each answer's sureness.
- The pronunciation list and the sheet's "Said as" entries.

## Steps

1. **Find the transcript.** If none exists, write "speech not
   checked" and do not accept. Done when a transcript is in hand or
   the verdict is recorded.
2. **Compare it with the script, word by word.** List every
   difference: a missing word, an added word, a changed word, a
   changed number word. Done when the list is complete or says "none".
3. **Classify each difference**: a transcriber's error or a voice's
   error cannot be told apart from text. Write "differs: automated
   check", never "the voice misread". Done when none is guessed.
4. **Check numbers and names in the transcript**: each number word is
   present and right; each name appears as the sheet writes it. A
   transcriber primed with the brand's names can show a name as
   written even when it was said wrongly, so a primed transcript never
   confirms a name. [judgment]
5. **Read the listening tool's report** (the viewer's report): its
   answers on names, prices and tone, each cited by question and
   sureness, with any sound measured by code. Done when every question
   that concerns Arabic is cited.
6. **Write the verdict**: text checks passed; sound as the listening
   tool and code report it, or unconfirmed; the list of what neither
   settled (names, register, dialect), which the system avoids or leaves
   out. The editor never says a voice sounds right from text.

## Decisions

- Any differing price or number word: do not accept; retry only once
  the cause is known, with a transcript read-back on the take.
- A name flagged by the report at low sureness: re-take, or leave the
  name out and tell the client.
- Dialect: a transcript never confirms it; the listening tool judges it.
  Keep the dialect the client asked for (4rh); no Emirati voice in an ad.
  Where the check does not pass, hold the line and tell the client.

## Quality gate

Every difference is listed, every number and name is checked in text,
and every sound question is handed back as avoided or left out, with the reason.

## Output

Verdict in three lines: text, sound, what was avoided or left out.

## Failure modes

- Accepting because the transcript matches: the transcriber may share
  the voice's error or be primed.
- Retrying generation at once; each retry spends the attempt budget.
- Calling the Arabic "natural" or "Gulf" from text.

## Effort

About ten minutes per minute of audio, gate read-back included.

## Method notes: reading a transcript against a script

1. Normalise both texts the same way before comparing (same digit
   family, no marks, no tatweel), or the diff drowns in noise.
2. Diff by word, then group: numbers, names, function words, other.
   A number word that differs is a level 3 and stops the take.
3. Mark every place the transcript shows a name exactly as the sheet
   writes it and note whether the transcriber was primed; a primed
   transcript is no evidence for that name.
4. Keep the take number with each finding, so a retry is compared with
   the take it replaced.
Starting point: one read of the diff, then the viewer's report. Depart
when no transcript exists: write "speech not checked" and stop.
Trap: a transcript that matches because the transcriber shares the
voice's habit; match is no proof of sound.

## Choosing: accept, retake or drop the line

- Text checks pass, no sound question open: accept as "text checked",
  with the sound as the report gives it. Why not "sounds right" from the
  text: a transcript is no proof of sound.
- A price or number word differs: retake only when the cause is known.
  Why not an immediate retry: it spends the attempt budget.
- A name at low sureness: retake, or write the line without the name.
  Why not keep it: a wrong name is level 3.
- A dialect line: judged by the listening tool; hold it if it fails. Why
  not accept on a transcript: a transcript cannot confirm dialect.
Fits: any generated Arabic speech with a transcript. Does not fit:
judging a human recording (the client's own ear, if it wants one).
