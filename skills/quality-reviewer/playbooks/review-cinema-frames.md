# Playbook: review a film for the big screen, frame by frame

## Trigger
A finished film will be shown on cinema screens, or entered where it
is judged frame by frame (a cinema line, a festival or craft
entry). The phone-size habit does not apply here: on a projected
frame a flaw one frame wide shows, and no one's reason that "nobody
will look at a frame" is a finding. Read with
[audit a finished film](audit-finished-film.md), which this adds to.

## Inputs
The master and its delivery line (the exhibitor's or cinema sales
house's written figures), the shot log with attempts used, the
viewer's report on the final file, the timed transcript, the stems,
the claims and licence logs, and the creative director's note.

## Steps
1. **Hold the delivery line first.** Container, frame rate, loudness
   basis, true peak and sound format come from the line, not from the
   social figures. Cinema is mastered by a house to a DCP. Our films
   top out at 1920 wide (5ay): we make no 2048-wide or 4K cinema
   package, so hold a cinema line that asks more. The index of the
   standard is [S51]; sizes
   and the room-level loudness are in
   [the cinema file](../../platform-specs/ads/broadcast-cinema-and-anghami.md).
   Cinema loudness is read in the room's own measure (an Leq(m)
   figure), not in -23 LUFS and -1 dBTP, which are broadcast
   figures [S4]. Done when each figure is `given` or `held: line
   not received`.
2. **Read every shot through the note and the measures.** No Claude
   call receives frames cut from a film (`LEDGER.md` 4ox): ask the
   Gemini note for each shot and cut at full size, and set it beside
   the difference scores. Done when each shot has a row.
3. **Ask a second, closer note on any shot that carries a hand, a face,
   a pour, a word or a number** ([hands](#hands-and-small-anatomy)).
4. **Read the words**: every sign, label and title against the
   approved strings, and Arabic by the machine check and the reader
   panel ([letterforms](../frameworks/arabic-letterforms.md)). A word
   in the picture that is wrong, reversed or unreadable is critical.
5. **Read the cuts**: light direction, colour, eye-line and screen
   direction across each cut. A jump that is not asked for in the cut
   list is a fault with a timecode.
6. **Sound by stems**, not the stereo file: dialogue level over the
   bed at the quietest music and loudest effect; the join of the two
   language versions (same picture, two voice tracks: where do the
   edit points fall); any sung or spoken phrase against the licence
   and the transcript ([sound](accept-voice-effects-music.md)).
7. **Voice and likeness**: any voice that is meant to sound like a real
   person stops the film ([consent](../frameworks/voice-and-likeness-stop.md)).
8. **Entry rows**, where an award entry is planned
   ([hold](../frameworks/award-entry-hold.md)).
9. **Write the review** ([film template](../templates/review-finished-film.md)):
   `return`, never "fail with a fix". Faults go by timecode, frame
   number, cause and owner. You do not trim, regrade, re-prompt or
   repair ([independence](../frameworks/independence.md)).

## Hands and small anatomy
The viewer samples at one frame a second by default and can miss
what lasts less than a second [S11]; a clean answer at 0.6 sure does
not clear a hand. Rules:
- Ask the viewer for a higher rate on that shot only (up to 24 a
  second [S18604]) and read its difference scores at full rate
  ([tools](../tools.md)). You read no frames yourself (4ox).
- A finger count or joint the note doubts, or a jump in the scores
  there, is a fault until a full-rate note clears it.
- The usable range ends at the earlier of two times: the viewer's
  time less its one-second slack, and the first jump in the
  difference scores. It starts at the later of the matching starts
  ([range](../frameworks/severity-and-the-budget.md)).
- If the shot is the hero moment, a range shorter than the cut is no
  range: refuse the attempt. Count attempts from the host's record;
  attempt 1 leaves one more, and attempt 2 leaves none, so the next
  step is a changed shot, owned by the film editor, never a third.

## Choosing

- **Shot-by-shot full read**: a cinema line or a craft entry;
  does not fit a phone-only social film, where the audit is enough.
- **Spot frames at cuts, titles and effects**: a screening check after a
  full read; does not replace it.
- **Rule:** the exhibitor's written line sets the figures; the room's own
  loudness measure replaces the broadcast one [S4] [judgment].
- **Trap:** reading a conforming master as the delivery file; the house
  makes the DCP.
- **Near alternative and why not:** review on a laptop at fit-to-screen;
  a one-frame flaw hides there.

## Decision points
- Any critical fault, or any "below": `return` with the list by
  timecode and owner (film editor, generation specialist), naming
  the cut or the pass (grade, sound, composite).
- A figure the line has not given: `held`, with the owner named.
- A creative director's schedule reason does not lift a stop
  ([hold or release](hold-or-release.md)); the cost of waiting goes
  to the operations manager.
- Never write that the film would win, or that anyone watched it.

## Quality gate
Every shot has a row; every carried hand or face has a full-rate
note or a hold; every figure is given or held.

## Output
A film review with a fix list by timecode and owner. Worked:
[Wahat Clinics, cinema](../examples/wahat-cinema-review.md).

## Failure modes
- Judging the cinema frame from a phone-size contact sheet.
- Clearing a hand because the viewer was "0.6 sure" of nothing.
- Quoting broadcast loudness for a cinema line.
- Passing for the Friday.

## Effort
A 60-second film: about 90 minutes plus the viewer's and the tools'
runs.
