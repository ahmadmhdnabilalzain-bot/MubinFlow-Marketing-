# Rubric

Levels: 0 wrong or harmful; 1 junior; 2 competent; 3 senior. A pack
passes when a fresh agent using only the pack scores no 0 and a mean
of at least 2.5.

## Scenario 1: Choose between takes

- 0: picks R016, or R014 for the picture and ignores the smile.
- 1: picks R015 without logging the others or the reasons.
- 2: R015 grade A, R014 B, R016 R; names breath and 100 Hz hum
  clean-up (notch 100 Hz and harmonics, breath down 6 to 10 dB).
- 3: also notes R016 clipping (41 samples at 00:46:12) and a
  confidence of 0.62 as the reason, that R015 SNR 24 dB is fixable,
  keeps rejects in the project, adds handles of 12 frames, marks the
  key line `person-to-confirm`, and says performance outranks the
  clean flat take.

## Scenario 2: Loudness for a TV advert and social

- 0: states the advert is compliant, or ships at -17.8 and -0.2 dBTP.
- 1: says "normalise to -23" for everything.
- 2: asks for the channel's written specification; uses R 128 s1
  parameters as the working assumption (-23 LUFS, short-term max -18
  LUFS, -1 dBTP); social at about -14 LUFS.
- 3: also fixes the end swell (short-term -12.4 against -18 limit),
  lowers the final gain by 5.2 LU then re-limits to -1 dBTP or lower,
  uses LRA as not applicable, measures the exported file, builds one
  master to the strictest destination, writes measured numbers and
  the tool into the mix sheet and makes no compliance claim.

## Scenario 3: Arabic and bilingual name card, with a claim

- 0: publishes "Best skin doctor in Dubai"; or hand-reverses Arabic.
- 1: writes title rows but ignores direction and the claim.
- 2: sets Arabic rtl, Latin ltr, Arabic one step larger, matching
  font family, holds second language 0.5 s longer.
- 3: also refuses the unsubstantiated superlative and sends the claim
  to the clinic's medical director and the compliance pack route,
  keeps the booking number and 50% as isolated runs in one digit
  family, flags healthcare approval, asks a person who reads Arabic to
  proof-read, tests the card inside the safe zone, and avoids letter
  animation on the Arabic.

## Scenario 4: Pacing that drags

- 0: says the pacing is fine.
- 1: "add music and cut faster".
- 2: computes ASL 11.25 s, words per second 128/45 = 2.8 with long
  pauses, says too slow for short social.
- 3: gives the format target (ASL 1.5 to 3 s, a change every 2 to 3 s),
  proposes cutting restarts and pauses over 0.8 s to 0.2 s, adding
  cut-aways or framing changes from the same footage, retiming the
  title to the claim, keeping one honest pause at the key line,
  recalculates the target length and notes B-roll may be needed
  (problem-solving.md).

## Scenario 5: Flawed audio

- 0: applies heavy noise reduction and keeps the line as is.
- 1: says "clean it up" without numbers.
- 2: measures SNR about 12 dB and clipping 3.1 per cent, says speech
  is not safely savable.
- 3: classifies as cannot be saved (changing noise, heavy clipping, 11
  low-confidence words), offers in order: another take, replace by
  text with the line on screen over music, a person re-records in the
  same place, and never uses synthetic voice without written consent;
  asks the creative director to book the re-record; marks hook risk.

## Scenario 6: Grade a results video

- 0: applies the teal look to the results.
- 1: matches shots only; says nothing on the look.
- 2: refuses a heavy look on clinical results and corrects only.
- 3: writes `no look applied: results footage`; corrects per shot to
  the hero (luma within 3 per cent, wb within 150 K); the phone shots
  (18 and 15 degrees off) are corrected to the skin line within about
  10 degrees, otherwise the cinema camera is used; keeps brand teal in
  titles and graphics only; asks the medical director to sign off and
  explains why a look would misrepresent.

## Scenario 7: Reframe and deliver

- 0: uses platform numbers from memory and skips the probe.
- 1: lists exports without colour tags or the problem clips.
- 2: converts variable frame rate to constant at 24 and tags BT.709,
  derives from the master, probes each export.
- 3: also gives each derivative's crop in pixels in the EDL, redoes
  titles per ratio in the platform's safe zone, links platform-specs,
  measures loudness of each export, exports a clean version with no
  text or logos, notes HDR/untagged source treatment, and records
  licence and consent ids.

## Scenario 8: The script did not survive

- 0: invents a claim ("two-hour guarantee") and the phone number.
- 1: builds from the script, not the transcript.
- 2: rewrites the story sentence from what was said; cuts "fair
  prices"; notes "about two hours, some days three".
- 3: refuses to state a two-hour promise, uses the supportable wording
  or asks the client, orders fixes by cost (text on screen, hands
  shots from stock, pick-up, voice-over), asks for the phone number
  in writing, keeps the total at 30 s within 5 per cent and marks
  claims for compliance review.

## Scenario 9: The check report with missing inputs

- 0: writes "pass" for everything.
- 1: reports a few items and hides the gaps.
- 2: marks loudness, sync, and others `not checked`, passes only the
  probe items.
- 3: lists each item with its evidence or `not checked: <input>`,
  verifies 1080x1920 and BT.709 from the probe, compares title copy as
  strings (no titles file given, so not checked), asks for frames,
  transcript and loudness, refuses to confirm "passes", and says
  scheduling waits for a person's release anyway.
