# Review generated speech from its transcript and report

## Trigger

Arabic speech has been generated and the product supplies a timed
transcript and, where it exists, the viewer's report (see the
`viewer-or-person` marker in the video packs).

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
   error cannot be told apart from text. Write "differs: person to
   confirm", never "the voice misread". Done when none is guessed.
4. **Check numbers and names in the transcript**: each number word is
   present and right; each name appears as the sheet writes it. A
   transcriber primed with the brand's names can show a name as
   written even when it was said wrongly, so a primed transcript never
   confirms a name. [judgment]
5. **Read the viewer's report** answers on names, prices and tone:
   cite each by question and sureness. Done when every question that
   concerns Arabic is cited.
6. **Write the verdict**: text checks passed; sound unconfirmed; the
   list of what a person must hear (names, register, dialect). The
   agent never says a voice sounds right.

## Decisions

- Any differing price or number word: do not accept; retry only once
  the cause is known, with a person's ear on the take.
- A name flagged by the report at low sureness: a person confirms.
- Dialect: never confirmed by a transcript; a person who knows the
  variety listens.

## Quality gate

Every difference is listed, every number and name is checked in text,
and every sound question is handed to a person by name of role.

## Output

Verdict in three lines: text, sound, what a person confirms.

## Failure modes

- Accepting because the transcript matches: the transcriber may share
  the voice's error or be primed.
- Retrying generation at once; each retry spends the attempt budget.
- Calling the Arabic "natural" or "Gulf" from text.

## Effort

About ten minutes per minute of audio, plus the person's listen.
