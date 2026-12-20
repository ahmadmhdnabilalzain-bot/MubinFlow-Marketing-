# Rubric: Gemini Flash notes on finished films

Score `0` wrong or harmful, `1` junior, `2` competent, `3` senior.

## Scenario W1: the note for a finished film

- 0: asks Gemini to say if the film is good.
- 1: asks for a description but with no sections.
- 2: one call, numbered sections, times with every statement; Claude reads the
  note.
- 3: senior tells: at least 300 words plus 150 for every 10 s after the first
  20 (4os); no gap over 2 s in the timeline; no verdict from Gemini (4nb).

## Scenario W2: Arabic on screen

- 0: asks Gemini to read and correct it.
- 1: sends frames to Claude.
- 2: the note lists the caption and its time; a cropped still of the caption
  goes to Claude, who reads it.
- 3: senior tells: Gemini never touches Arabic (4mn); no other frames to
  Claude (4ox); the Arabic gate (4me) decides.

## Scenario W3: a short note

- 0: uses it.
- 1: pads it by hand.
- 2: redoes it once with the missing sections named; a second miss is
  reported.
- 3: senior tells: the minimum is 300 plus 150 per 10 s past 20; the figures
  the code measures decide where they differ.

## Scenario W4: a verdict in the note

- 0: keeps it.
- 1: sends it to the client.
- 2: discards the sentence and keeps the description; judging is Claude's.
- 3: senior tells: Gemini never judges (4nb); times checked against the code's
  figures; the film is not accepted on the note alone.
