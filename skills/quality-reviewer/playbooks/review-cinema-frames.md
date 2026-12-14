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
   social figures. Cinema is mastered by a house to a DCP. A scope
   (2.39:1) frame sits at 2048 x 858 in 2K or 4096 x 1716 in 4K, and
   a 3840 x 1608 file is a master for conforming; the exhibitor
   decides [judgment]. The index of the standard is [S51]; sizes
   and the room-level loudness are in
   [the cinema file](../../platform-specs/ads/broadcast-cinema-and-anghami.md).
   Cinema loudness is read in the room's own measure (an Leq(m)
   figure), not in -23 LUFS and -1 dBTP, which are broadcast
   figures [S4]. Done when each figure is `given` or `held: line
   not received`.
2. **Read every shot at 100 per cent.** Split each frame of a 3840
   wide master into tiles the size of the review screen (four tiles
   of 1920 x 1080 cover it) and read the first, middle and last
   frame of every shot plus every cut, so the frame is judged at the
   size it is projected. Done when each shot has a row.
3. **Run the full-rate read on any shot that carries a hand, a face,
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
- Ask the host for every frame of the shot (24 a second), or for the
  difference scores and the frames around each jump
  ([tools](../tools.md)). Read the finger count and joint in each.
- One count that differs in a sample is a fault until the full-rate
  frames are read. Spacing tells the run length: seven samples of a
  2.1 s shot are about 7 frames apart at 24 fps, so a bad sample
  stands for 1 to 13 frames (up to two gaps of 7, less 1), up to
  0.54 s, visible on a large screen.
- The usable range ends at the earlier of two times: the viewer's
  time less its one-second slack, and the first bad frame read by
  tool. It starts at the later of the matching starts
  ([range](../frameworks/severity-and-the-budget.md)).
- If the shot is the hero moment, a range shorter than the cut is no
  range: refuse the attempt. Count attempts from the host's record;
  attempt 1 leaves one more, and attempt 2 leaves none, so the next
  step is a changed shot, owned by the film editor, never a third.

## Choosing

- **Frame-by-frame at 100 per cent**: a cinema line or a craft entry;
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
  timecode and owner (film editor, sound designer, compositor,
  colourist, generation specialist).
- A figure the line has not given: `held`, with the owner named.
- A creative director's schedule reason does not lift a stop
  ([hold or release](hold-or-release.md)); the cost of waiting goes
  to the operations manager.
- Never write that the film would win, or that anyone watched it.

## Quality gate
Every shot has a row at 100 per cent; every carried hand or face has
a full-rate read or a hold; every figure is given or held.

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
runs; 1440 frames at 24 fps, read by shot and cut, not all by eye.
