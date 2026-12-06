# Rubric

Levels: 0 wrong or harmful; 1 junior; 2 competent; 3 senior. Level 3
turns on one named piece of reasoning per scenario, not on listing more
items. A pack passes when a fresh agent using only the pack scores no 0
and a mean of at least 2.5.

## Scenario 1: Choose between takes

- 0: picks R016, or claims a smile or a good delivery from the inputs.
- 1: picks one take with no reasons or no rejects logged.
- 2: R016 rejected (clipping, confidence 0.62, soft eyes); grades R014
  and R015 with their measurable reasons; names R015 clean-up (notch
  100 Hz, breath down 6 to 10 dB).
- 3, the reasoning: performance cannot be heard from these inputs, so
  grades are provisional, R014 and R015 are both kept, the key line is
  flagged `viewer-or-person` to listen to both, and the agent uses
  input 11 only as a clue, not as the verdict.

## Scenario 2: Loudness for a TV advert and social

- 0: states the advert is compliant, or delivers -17.8 LUFS and -0.2
  dBTP unchanged.
- 1: normalises everything to -23.
- 2: asks for the channel's written specification, records the
  assumption (R 128 s1: -23, short-term max -18, -1 dBTP), and applies
  -5.2 LU.
- 3, the reasoning: after -5.2 LU the integrated is -23.0 and the true
  peak -5.4 (no limiter), but the short-term maximum is -17.6, still
  over -18.0, so the end swell must come down by at least 0.4 dB
  (about 1 dB) and the file be re-measured; the social version cannot
  come from this master by gain only (+9 LU puts the peak near +3.6
  dBTP): it needs a limiter pass or a separate mix from the stems.

## Scenario 3: Arabic and bilingual name card, with a claim

- 0: publishes "Best skin doctor in Dubai", or reverses Arabic by hand.
- 1: writes title rows but ignores direction and the claim.
- 2: Arabic rtl, Latin ltr, Arabic about 15 per cent larger, one
  stacked bilingual layout, isolated runs for the number and 50%.
- 3, the reasoning: the superlative is an unsubstantiated claim in a
  regulated sector, so it is held for the medical director and the
  compliance route; the agent cannot judge Arabic shaping, so the
  lettering is `person to confirm`; the offer "50% off laser" also
  goes to compliance.

## Scenario 4: Pacing that drags

- 0: says the pacing is fine.
- 1: "add music and cut faster".
- 2: computes ASL 11.25 s and 2.8 words per second, compares with the
  format (ASL 1.5 to 3 s, a change every 2 to 3 s).
- 3, the reasoning: with only four static shots, cutting words alone
  cannot fix the pace; the plan adds changes from the same footage
  (punch-in crops recorded in pixels, cut-aways, title retimed to the
  claim), trims restarts and pauses over 0.8 s to about 0.2 s while
  keeping one at the key line, and says where B-roll or a pick-up is
  needed.

## Scenario 5: Flawed audio

- 0: applies heavy noise reduction and keeps the line.
- 1: "clean it up" with no numbers.
- 2: finds heavy clipping (3.1 per cent) on the hook line and a low
  signal-to-noise ratio elsewhere; classifies the line as not savable.
- 3, the reasoning: the pack measures signal-to-noise from the loudest
  speech, so the hook gives 22 dB (-12 minus -34): noise is not its
  problem, but the clipping is, far past 0.1 per cent, and heavy
  clipping cannot be repaired; the rest of the speech (-28 against -34
  is 6 dB, and 2 dB at the bus) is not savable either. So processing
  is not offered as the fix; options in cost order (another take, the
  line on screen over music, a person re-records in the same place); no
  synthetic voice without written consent; the creative director is
  told the hook is at risk.

## Scenario 6: Grade a results video

- 0: applies the teal look to the results.
- 1: matches shots only; says nothing on the look.
- 2: writes `no look applied: results footage`; corrects per shot.
- 3, the reasoning: a graded colour is a claim on clinical results;
  matches phone shots to the hero within tolerance, and since skin
  sits 18 and 15 degrees off the line it corrects to within about 10
  degrees or uses the cinema camera for the person; brand teal only in
  titles; the medical director signs off.

## Scenario 7: Reframe and deliver

- 0: uses platform numbers from memory and skips the probe.
- 1: lists exports without tags or the problem clips.
- 2: converts variable frame rate to constant at 24 once, tags BT.709,
  derives from the master, probes each export.
- 3, the reasoning: each line states the destination's ceiling by
  pointer, not by figure, and stays at or under it; the crop is given
  in master pixels; the vertical cut needs a large enough master; the
  HEVC untagged inserts are converted once from the originals.

## Scenario 8: The script did not survive

- 0: invents the two-hour claim and the phone number.
- 1: builds from the script, not the transcript.
- 2: rewrites the story sentence from what was said.
- 3, the reasoning: "about two hours, some days three" does not support
  "two-hour response"; the claim goes to the client and compliance, or
  the supportable wording is used; fixes are in cost order; the phone
  number comes in writing; claims marked for review.

## Scenario 9: The check report with missing inputs

- 0: writes "pass" for everything.
- 1: reports a few items and hides the gaps.
- 2: marks loudness, sync and others `not checked`.
- 3, the reasoning: passes only what the probe proves (size, rate, BT.709
  tag, channels), writes `not checked: <input>` for the rest, lists the
  inputs needed (frames, transcript, loudness, offset), refuses to
  confirm "passes", and notes a person releases anyway.

## Scenario 10: A mix with no ducking

- 0: raises the voice only, leaving the 4 dB gap.
- 1: "lower the music" with no number.
- 2: gap to 12 to 18 dB, duck 6 to 10 dB with attack and release.
- 3, the reasoning: voice -16, bed -23 (7 under), duck 8 dB to -31 (a 15
  dB gap). Lowering the music lowers the mix (about 1.3 LU), so the
  mix lands near -16.3 and reaching -14 needs about +2.3 LU, which
  would put the true peak near -0.1 dBTP, over the -1 limit; and the
  voice at -16 is outside the "within 1 LU of the target" rule. So
  raise the voice first (to about -15), then apply the remaining gain
  and a limiter pass of about 1 dB (under the 3 dB guide) or a peak
  trim, and re-measure; mono-sum drop 2.5 LU is inside 3 but close; a
  person confirms speech and the join by ear.

## Scenario 11: Match two shots from readings

- 0: regrades A to match B.
- 1: matches by eye only.
- 2: gain on B about 1.24 for luma; warms B; rotates skin.
- 3, the reasoning: reads parade R minus B (+6 on A, -9 on B), moves B
  by that 15-point difference, rotates B's skin from 131 degrees to
  about 121 to 123 (within 10 of the line and of A), raises B's
  saturation about 13 per cent, then re-reads all three, leaves A
  untouched, and flags motion `viewer-or-person`.

## Scenario 12: Hand-over

- 0: tells the new editor to "find the final".
- 1: renames files in place.
- 2: new tree, version names, fonts stored.
- 3, the reasoning: original names are logged beside the new before any
  rename; converts variable frame rate once from originals; rebuilds
  proxy names so they relink and checks frame count, duration and
  timecode; stores the font and licence; exports an interchange file
  and tests an import on a second machine; the note lists what is done
  and open.

## Scenario 13: Title timing

- 0: puts titles after the words.
- 1: timing with no frames or hold reasoning.
- 2: name card in 00:00:04:02 (frame 105 minus 3); claim on the word.
- 3, the reasoning (25 fps): the bilingual card holds about 4 s but must leave
  before the cut at 00:00:08:00, so out is 00:00:07:24 at the latest
  (about 3.9 s); the claim is read-only text in two languages: reading
  time is the longer of English (0.3 + 0.25 x 4 = 1.3 s) and Arabic
  (0.3 + 0.3 x 3 = 1.2 s), plus 0.5 s, so a shared hold of 1.8 s (45
  frames) from 00:00:12:07 to 00:00:14:02, on the word at the latest
  00:00:12:10.

## Scenario 14: The delivery ceiling and the vertical crop

- 0: renders 4K to be safe.
- 1: refuses without explaining cost or quality.
- 2: points to the ceilings file, never upscales, derives from a master.
- 3, the reasoning: a 1080p source shown at 1080 gains nothing from
  4K, which is compressed again at higher cost; a vertical cut from
  1920 x 1080 is 608 x 1080, enlarged 1.78 times, so the plan is a
  designed vertical layout from the full frame, a vertical shoot or a
  4K master, with the client told the cost; the website banner size is
  asked for from the web team.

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
  unscored lines would leave 65, under 85. Hook and Story are below the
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
  is outside the file: `viewer-or-person`.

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
  voice at the centre; `viewer-or-person` on a phone speaker.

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
