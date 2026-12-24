# Rubric gate: a pass needs a score per line

Run on 24 December through the real `review_record` tool and engine, on
the filed fixture documents of two deliverables. The reviewer is a
scripted stand-in; no agent or paid call was used.

## social-report, reviewer marketing-analyst (stand-in)
- pass with no scores: refused: move-refused: a pass on social-report scores
  each rubric line from 0 to 10, in scores as {line, score}. Its lines: True
  figures (30): each has its source and its dates; Meaning (30): what it means
  for this client, up top; Next step (20): what happens now and who decides;
  Plain words (20): short, in the client's own language; reviews on file: 0
- pass with a line missing: refused: move-refused: a pass on social-report
  scores each rubric line from 0 to 10, in scores as {line, score}. Its lines:
  True figures (30): each has its source and its dates; Meaning (30): what it
  means for this client, up top; Next step (20): what happens now and who
  decides; Plain words (20): short, in the client's own language; reviews on
  file: 0
- pass with every line at 8: refused: move-refused: these scores make 80 of
  100 and a pass needs 90: return it with points; reviews on file: 0
- pass with every line at 9: recorded; reviews on file: 1
## video-deliverable, reviewer quality-reviewer (stand-in)
- pass with no scores: refused: move-refused: a pass on video-deliverable
  scores each rubric line from 0 to 10, in scores as {line, score}. Its lines:
  Opening (30): the first two seconds show the subject and why; Cut and pace
  (25): every cut and hold has a reason; Sound (25): speech clear, mix and
  music fit the picture; Finish (20): no join, effect or face gives itself
  away; reviews on file: 0
- pass with a line missing: refused: move-refused: a pass on
  video-deliverable scores each rubric line from 0 to 10, in scores as {line,
  score}. Its lines: Opening (30): the first two seconds show the subject and
  why; Cut and pace (25): every cut and hold has a reason; Sound (25): speech
  clear, mix and music fit the picture; Finish (20): no join, effect or face
  gives itself away; reviews on file: 0
- pass with every line at 8: refused: move-refused: these scores make 80 of
  100 and a pass needs 90: return it with points; reviews on file: 0
- pass with every line at 9: recorded; reviews on file: 1

## client-update: no signer, scored before it leaves draft
- send it unscored: refused: not-ready: a draft document is not ready to be
  sent; status draft
- quality reviewer passes with no scores: refused: move-refused: a pass on
  client-update scores each rubric line from 0 to 10, in scores as {line,
  score}. Its lines: True figures (30): each has its source and its dates;
  Meaning (30): what it means for this client, up top; Next step (20): what
  happens now and who decides; Plain words (20): short, in the client's own
  language; status draft
- quality reviewer passes with scores: done; status draft
- send it again: done; status released
