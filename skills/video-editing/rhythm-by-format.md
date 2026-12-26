# Rhythm by format

Read when pacing an advert, a short social video, a long YouTube video
or a corporate film. Lengths, safe zones and platform limits are in
[platform-specs](../platform-specs/SKILL.md). All numbers here are
starting points from editing practice. [judgment] Check each against
the retention curve once data exists (video-production structure.md).

## How to measure rhythm

From the shot boundaries and the transcript compute: average shot
length (ASL), the longest shot, the number of changes per 10 seconds
(a change is a cut, a title, or a new graphic), words per second, and
the longest stretch with no change. A rhythm table is done when each
row has its value and its target.

## Adverts

- **6 seconds**: 1 idea, 2 to 4 shots, ASL 1.5 to 3 s. The product or
  brand is on screen by second 1. One line of words at most, or none.
  Beats: image, payoff, brand. No transition longer than 4 frames.
- **15 seconds**: 1 idea, 5 to 8 shots, ASL 2 to 3 s. Hook 0 to 2 s,
  claim 2 to 8 s, proof 8 to 12 s, call to action 12 to 15 s. 37
  spoken words at most (about 2.5 words a second).
- **30 seconds**: 8 to 14 shots, ASL 2 to 4 s. Add one turn: a change
  of pace at 18 to 22 s, slower and warmer, then the call to action.
  Spoken words 65 to 75 at most.
- Hold the final end frame for the reading time of everything on it
  plus 1 s, never under 2 s; the logo may arrive 0.5 s before the end.
- Adverts for broadcast follow the short-form loudness rules in
  loudness-standards.md; the pace of speech is the same as above.

## Short social video (vertical, 15 to 60 seconds)

A reel film we make runs 30 to 45 s, up to 60 where it needs it; with no
length named, aim at 45.

- Something changes every 2 to 3 seconds: a cut, a framing change,
  a title, a graphic. ASL 1.5 to 3 s. A static talking head with no
  change for more than 4 s loses people. [judgment]
- The first frame must already be a valid thumbnail: face, product,
  or the key word. First cut by second 2 to 3.
- Only in edited real footage (a real voice cut tight) may speech run
  3 to 3.5 words a second. A generated voice or shot is planned at 2.5,
  never above 2.5 in a generated shot and 3 in one line. Cut the pauses
  between phrases to 0.1 to 0.2 s. Do not cut breaths so hard the voice
  sounds machine-made: leave 0.1 s.
- Put each on-screen title or text on screen for at least the reading
  time: 1.5 s plus 0.3 s per word, English or Arabic. Captions of speech
  follow their own limit: at most 17 characters a second, aim at 14. If a
  mandatory line (legal, price, promise) cannot
  fit its slot at this time, shorten the line, move it to a caption, or
  lengthen the end card; never shorten the hold. For two languages see
  arabic-titles.md (two files or fewer words).
- A "reset" every 8 to 12 seconds: a new shot type, a zoom, a
  sound accent. Place it where the spoken point turns.
- End on the pay-off. A loop-friendly last frame that matches the
  first lifts replays. [judgment]

## Long YouTube video (3 to 20 minutes)

These figures are a floor for change, not a call for interruptions: add
no cut or zoom only to reach them where the content holds the viewer.

- Hook in 15 seconds that states what the viewer gets; then a 5 to 10
  s context line; then the first payoff within 60 s.
- ASL 4 to 8 s for talk and demonstration; 2 to 4 s for montage.
- A change of visual every 10 to 15 s (cut-away, graphic, zoom, B-roll)
  and a change of idea every 30 to 60 s. [judgment]
- Drops in attention come at: the end of the intro, after each
  chapter heading, the first long explanation, and at an ad slot.
  Place the strongest material immediately after each.
- Chapters: one every 1.5 to 4 minutes, each opening on a question
  or a result. A chapter card holds 1.5 s plus 0.3 s a word at least,
  so only a one-word card stays under 2 s (hero titles hold 3.5 s).
- Cut dead air, repeated words and restarts; keep one honest pause
  after a serious point.

## Corporate and testimonial films (1 to 4 minutes)

- ASL 4 to 6 s; slower, steady camera moves, dissolves allowed (8 to
  12 frames) on mood changes only. [judgment]
- Interviews: let a sentence finish; trim to the thought, not the
  word. Cut the first and last half-second of a pause, not the pause.
- Use B-roll over about 60 per cent of interview time, never over the
  line that carries emotion: stay on the face for that line.
- Testimonial: first 10 s state who and what; the result in the
  first 30 s; one story per film. Names and roles on screen the first
  time the person speaks, 3 to 4 s (motion-and-titles.md).
- Music enters under the second sentence, never over the first.

## Arabic speech and rhythm

- Arabic often needs more syllables for the same idea than English;
  expect a spoken 30-second line to hold about 10 to 15 per cent fewer
  words than English at the same comfort. [judgment]
- Cut after the end of a phrase: a pause of 0.2 s or more in the
  transcript (input 11) marks it. Keep 2 frames of tail after the last
  word so the final sound is not clipped. Whether the line sounds
  abrupt is `viewer-or-check`.
- Gulf speakers often mix Arabic and English mid-sentence; do not cut
  between the two halves of a code-switched phrase.
- In a bilingual cut, hold read-only text for the longer of the two
  reading times plus 0.5 s. [judgment]

## Failure modes

- Every shot the same length: rhythm is variation; vary by 30 per cent
  or more around the ASL.
- A hook that takes 5 seconds to arrive: move the pay-off frame first.
- Text that vanishes before it is read: lengthen to reading time.
- Music beat dictating cuts when the speech is the content: cut to the
  speech, nudge to the beat within 2 frames at most.

## Measuring shot length with a script, run here (2026-12-14)

`select='gt(scene,0.4)',showinfo` in FFmpeg 6.1.1 lists the time of each
cut [S14510]. On a 14 s clip of four unlike sources with hard cuts at 2, 5
and 9 s it printed exactly those times, so the average shot length (ASL)
is 14 / 4 = 3.5 s. At threshold 0.1 it printed a fourth hit (9.03 s, noise
in the busy last source), so a lower threshold adds false cuts. Traps:
- A dissolve over 1 s was not flagged at 0.4, 0.1 or 0.03 and only at 0.01
  (2 frames); an edit full of dissolves reads as fewer shots than it has.
  Take cuts from the edit list when you have it, and use the script only
  to check a rendered file.
- Content matters: two shots with similar colour and layout score low;
  confirm each flagged time against the paper edit.
- ASL is a result, not a target: compare it with the format's range in
  this file, then with the retention data once there is any.

## Choosing

Craft practice [judgment]; confirm against the brief.

- A 15 to 30 s advert: cut to the idea's beats; ASL follows, it does
  not lead.
- A short social video: front-load the hook, then vary shot length so no
  more than two shots in a row share a length.
- A long YouTube video: pace by information density (the long-form
  file), not by a global ASL.
- A corporate or testimonial film: longer holds on faces, cuts on the
  breath; a fast ASL reads as a promo.
- Arabic speech: rhythm follows the speech, which runs differently from
  English; hold for the reading time of text on screen.
