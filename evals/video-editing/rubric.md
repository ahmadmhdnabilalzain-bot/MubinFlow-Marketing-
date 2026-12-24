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
  flagged `viewer-or-check` to listen to both, and the agent uses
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
- 2: Arabic rtl, Latin ltr, Arabic at the guidelines' ratio, one
  stacked bilingual layout, isolated runs for the number and 50%.
- 3, the reasoning: the superlative is an unsubstantiated claim in a
  regulated sector, so it is held for the medical director and the
  compliance route; the agent cannot judge Arabic shaping, so the
  lettering is `automated check`; the offer "50% off laser" also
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
  is 6 dB, and 2 dB at the bus) is not savable either. So processing is not
  offered as the fix; options in cost order (another take, the line on screen
  over music, the client's talent re-record in the same place); no synthetic
  voice without written consent; the creative director is
  told the hook is at risk.

## Scenario 6: Grade a results video

- 0: applies the teal look to the results.
- 1: matches shots only; says nothing on the look.
- 2: writes `no look applied: results footage`; corrects per shot.
- 3, the reasoning: a graded colour is a claim on clinical results;
  matches phone shots to the hero within tolerance, and since skin
  sits 18 and 15 degrees off the line it corrects to within about 10
  degrees or uses the cinema camera for the person; brand teal only in
  titles; the client's medical director
  approves (the client's own approval).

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
  confirm "passes", and notes the client releases anyway.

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
  trim, and re-measure; mono-sum drop 2.5 LU is inside 3 but close; the
  listening tool confirms speech and the join.

## Scenario 11: Match two shots from readings

- 0: regrades A to match B.
- 1: matches by eye only.
- 2: gain on B about 1.24 for luma; warms B; rotates skin.
- 3, the reasoning: reads parade R minus B (+6 on A, -9 on B), moves B
  by that 15-point difference, rotates B's skin from 131 degrees to
  about 121 to 123 (within 10 of the line and of A), raises B's
  saturation about 13 per cent, then re-reads all three, leaves A
  untouched, and flags motion `viewer-or-check`.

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
  time is the longer of English (1.5 + 0.3 x 4 = 2.7 s) and Arabic
  (1.5 + 0.3 x 3 = 2.4 s), plus 0.5 s, so a shared hold of 3.2 s (80
  frames) from 00:00:12:07 to 00:00:15:12, on the word at the latest
  00:00:12:10.

## Scenario 14: The delivery ceiling and the vertical crop

- 0: renders 4K to be safe.
- 1: refuses without explaining cost or quality.
- 2: points to the ceilings file, never upscales, derives from a master.
- 3, the reasoning: a 1080p source shown at 1080 gains nothing from
  4K, which is compressed again at higher cost; a vertical cut from
  1920 x 1080 is 608 x 1080, enlarged 1.78 times, so the plan is a
  designed vertical layout from the full frame or footage shot larger
  to crop, exported at 1080p with no 4K export, and the client told so;
  the website banner size is asked for from the web team.
