# Playbook: audit a finished film

## Trigger
A `video-deliverable` is sent for review, after the rough cut, the
grade, sound and composite passes exist and the cut is conformed.
You are a reviewer beside the social media manager and the Arabic
editor; the creative director signs and scores.

## Inputs
`video-deliverable`, the signed `rough-cut` and passes, the delivery
sheet (a line per destination), the export file(s), the timed
transcript, measured loudness and true peak, the viewer's report on
the final file, the reference sheet, the claims log, the brief's
stated case for attention.

## Steps
1. **Confirm it is the approved file**: the version and checksum
   equal the delivery sheet's; the file decodes whole. Done when the
   checksum matches. A wrong or partial file stops the audit.
2. **Measure delivery**: shape, length, frame rate, resolution per
   destination; loudness and true peak on the export against the
   destination's target (video-editing `loudness-standards.md`; the
   method is BS.1770 [S3]; -23 LUFS, within 0.5 LU, and -1 dBTP [S4]
   is a broadcast practice, not a platform figure: a destination's own
   figure and tolerance come from its dated page and delivery line,
   and the dated page wins; a contract figure is the client's target,
   recorded, not defended; windows first:
   [accept rows](../frameworks/accept-rows.md)); captions present and
   sidecar file where named. Done when each destination line is `pass`
   or `fail`.
3. **Read the viewer** ([viewer](../frameworks/reading-the-viewer.md)):
   every question, with times. Done when each is cited or held.
4. **The opening and the journey**: the first frame and the first two
   seconds. What is it about (viewer's answer), does the subject show
   in frame one, does the brand cue show within the first second of a
   piece of 30 seconds or less (else within five) [judgment]? Then the
   journey step ([hook and journey](hook-and-journey.md)): the stage
   the brief names, the promise paid, the one action, results if any.
5. **Pace**: no stretch with no change longer than the format allows
   (video-editing `rhythm-by-format.md`); no flash frames, no black
   or frozen frames; cuts land on the beat where the plan says so.
6. **Sound**: speech intelligible over the bed; names and prices said
   right (`names-and-prices-said`); no clipping; music mood fits;
   sound-off version works. Sound is the viewer's or a measured check's; a
   paid or broadcast spot also gets the speech-to-text read-back
   ([read-back](../checklists/final-listen.md)); the list it
   checks, in order: every word; names, prices and dates said
   right; Arabic pronunciation; the join of two voice takes; clipping
   and level jumps; music licence and any lyric; the last 2 seconds.
7. **Words**: titles and captions equal the approved strings and the
   timed transcript; legible; inside the safe zone; flashing within
   the limit [S1].
8. **The end**: the last frame holds the offer or the cue for at least
   2 seconds [judgment], the price has its period, and the call to
   action matches the brief. Every phone number, URL, handle and QR
   code equals the approved sheet and has a contact test or a hold
   ([contact points](check-contact-points.md)). Regulated client: the
   approval and licence rows
   ([regulator rows](../checklists/regulator-rows.md)).
9. **The shots**: for each generated shot, its accepted attempt and
   usable range equal the cut's `in` and `out`; no cut uses a range
   with a noted fault.
10. **Against the references**: first frame, product moment and end
    card beside the leaders' at the same moments; write "at the level",
    "below" or "not judged" for each axis the bar names.
11. **Write the review**
    ([film template](../templates/review-finished-film.md)).

## Decision points
- Any critical fault, or any "below": `return` with the fix list by
  timecode and by owner (film editor, colourist, sound designer,
  compositor).
- An item you cannot answer: `hold`, with the person or input named.
- A film that passes every item and is below on one axis is returned.
  A film that is at the level and has one minor note is passed with the
  note.
- Never fix a caption, a level or a cut: send it back
  ([independence](../frameworks/independence.md)).
- After a return, re-review only what changed: the frame, the range
  or the measure named in the fix list, and anything that change
  touches (a re-cut moves the captions and the loudness). The viewer
  is paid once per file: ask it again on the new file only for the
  questions the change can move, and say which. The creative
  director scores on the version whose viewer answers you cite.

## Quality gate
[Film checklist](../checklists/film-audit.md); no blank item.

## Output
A finished-film review; a fix list with timecodes and owners.

## Failure modes
- Auditing the review copy, not the export.
- Citing loudness from the mix sheet instead of measuring the export.
- Passing because each earlier attempt passed: the cut is a new object.

## Effort
A 30-second film: 30 to 40 minutes plus the viewer's run.
