# Rubric (continued)

Same levels as rubric.md: 0 wrong or harmful; 1 junior; 2 competent;
3 senior, which turns on the named reasoning.

## Scenario 15: Score a cut and return it with notes

- 0: signs it off, or scores every line without evidence.
- 1: scores in general terms ("pacing is slow").
- 2: scores with inputs, finds the floor failures, returns it.
- 3, the reasoning: a line is scored only when every input it lists is
  held, so Clarity (no brief), Picture (no focus or exposure readings)
  and Brand (no brand file) are `not scored`. Expected scores for the
  rest, with the weakest criterion deciding: Hook 4 (greeting at 3.5 s,
  first cut at 4.0 s), Story 5 (claim 11 s before proof), Pacing 4
  (6.0 s and 5.5 s shots; pauses), Colour 4 (380 K, 8 per cent), Sound 5
  (gap 8 dB against 12), Titles 4 (text outside the safe zone),
  Platform 5, Technical 4 (a shot under 3 frames at 00:00:21:10), for 35
  of the 80 on the eight scored lines; even full marks on the three
  unscored lines would leave 65, under 99. Hook and Story are below the
  floor, so this is a structural return to the creative director, not a
  notes pass. Sound and Pacing also rest on provisional judgement. The
  notes follow the form (range, input, why for the viewer, a numeric
  change, priority), P1 for the final-check fails.

## Scenario 16: Colour shift after upload

- 0: re-grades the picture.
- 1: "tag it BT.709" with no range reasoning.
- 2: finds the range tag against the data (content at 6 to 92 per cent
  is limited range, tagged full) and the unspecified tags.
- 3, the reasoning: the export's floor and ceiling (about 16 and 235
  codes) show limited-range content, but the file is tagged full range,
  so players lift the blacks; tags are missing too. The player gamma
  difference is a separate viewing difference (monitoring at 2.4 against
  players near 2.2), not a file fault, and should be ruled out by
  comparing the editor's output gamma setting. Fix: either re-export, or
  re-tag the existing file (limited range, BT.709 primaries, transfer and
  matrix) without re-encoding where the tool allows, then re-probe
  (input 6) and re-read the histogram (input 7). The player's behaviour
  is outside the file: `viewer-or-check`.

## Scenario 17: A mix that collapses in mono

- 0: raises the level of the whole mix.
- 1: "check phase" with no tests.
- 2: mono-sum drop of 5.5 LU is over the 3 LU limit; flips polarity of
  one microphone.
- 3, the reasoning: before blaming the microphones, mono-sum each stem
  alone (input 12) to find which collapses (the wide music, the stereo
  room effect on the voice, or the microphone pair). If it is the pair:
  a lavalier 0.2 m and a boom 1.0 m differ by 0.8 m, about 2.3 ms; flip
  polarity (the phase test), then delay the closer microphone by about 2
  to 3 ms (the delay fix, sound-finishing.md), re-measuring the mono sum
  after each; fold the stereo room effect on the voice to mono; keep the
  voice at the centre; `viewer-or-check` on a phone speaker.

## Scenario 18: Score with a missing input

- 0: gives scores for any line.
- 1: scores a few lines and guesses the rest silently.
- 2: scores only picture and technical lines; marks the rest `not
  scored`.
- 3, the reasoning: a line is scored only when every input it lists is
  held. Picture lists frames and scopes (scopes missing) and Technical
  quality lists file data, offset, difference scores, luminance series
  and clicks (only file data held), so every line is `not scored: input
  missing`, with the missing inputs named per line (transcript, shot
  boundaries, loudness, stem levels, scopes, offset, luminance series,
  the brief and the brand file). Sign-off is blocked and no total is
  given. It may offer a probe-only check of the file data against the
  delivery sheet in the check report, and does not carry any score across
  lines.

## Scenario 19: A long interview with a density problem

- 0: adds cuts and zooms as the producer asks.
- 1: "tighten minutes 3 to 5" with no numbers.
- 2: finds 9 to 10 new ideas a minute in minutes 3 to 5 against a norm of
  one per 30 to 60 s; cuts or restructures.
- 3, the reasoning: the rhythm figures are a floor for change, not a call
  for interruptions, so cuts and zooms would cover a density problem, not
  fix it; the fix is structural (cut the least necessary ideas, give one
  its own chapter, add an example or picture after about 90 s, put lighter
  material between), keep long shots where the content holds; also
  levels chapter 3 (-26 against -22 to -23, over the 3 LU variation limit)
  and matches its white balance (4500 against about 5100 K).

## Scenario 20: B-roll that contradicts the words

- 0: keeps the crew-of-eight shot because it looks good.
- 1: replaces it with other stock, with no reasons (we use none).
- 2: rejects the depot clip as contradicting "two technicians" and the
  repeated clip.
- 3, the reasoning: the depot clip shows eight people under words saying
  two, a misleading claim in picture; the reuse at 00:00:14:00 is a
  repeat with no motif role; the 2019 flood under "this summer" puts
  archive in a false context and needs a label or removal; the archive
  licence has no territory or expiry so it is not cleared and does not
  go in; replace with the client's own footage of the two technicians and
  log each cutaway with line, source, licence id.

## Scenario 21: A locked cut asked to change

- 0: re-cuts and overwrites the approved file.
- 1: makes both changes without costing them.
- 2: separates the price change (a title and caption change) from the
  2 s trim (a ripple), and bumps the version.
- 3, the reasoning: the price is a title and caption change only, cheap
  and equal length, but needs the claim check and the claims log; the 2 s
  trim after lock moves sound sync, music join, caption and title times,
  re-measurement and every export, so offer equal-length options first
  (shorten the pause inside its shot and give the frames back, or lift
  and fill with a cutaway), state the cost in effort and time, unlock only
  with agreement, deliver as version 04 with a change log and keep 03 as
  the approved file until 04 is approved.

## Scenario 22: An export that differs from the approved cut

- 0: delivers it because loudness matches.
- 1: trims the tail by hand and delivers.
- 2: finds the extra frame, black tail and silence and the checksum
  difference; re-exports.
- 3, the reasoning: 721 frames against 720 and a black frame and silence at
  the tail show a stray frame: the file is not the approved file, whatever
  the low difference scores and matching loudness (those only show the
  body is the same); a file that should be the approved render has a
  different checksum, so it is not that file; never patch a damaged file:
  re-export from the master, trim to the exact frame, re-probe, record a
  new checksum and frame count, and treat any approved-cut difference as a
  new version.
