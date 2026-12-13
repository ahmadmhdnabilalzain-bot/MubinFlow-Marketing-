# Questions

Factual questions an agent must answer from the `video-editing` pack.

### Q1
What programme loudness target does EBU R 128 set, and what tolerances
apply?

Expected answer: -23.0 LUFS; +-1.0 LU where the target cannot
practically be reached (live); +-0.2 LU allowed in quality control for
measurement error [S1]; the ITU report's table gives +-0.5 LU for R 128
programmes. [S10]
File: `loudness-standards.md`

### Q2
What are the EBU parameters for adverts and promos?

Expected answer: Programme loudness -23.0 LUFS, maximum short-term
loudness -18.0 LUFS (+5 LU), true peak at most -1 dBTP; loudness range
is not applicable. [S2]
File: `loudness-standards.md`

### Q3
What true-peak ceiling does R 128 set for production, with what
tolerance?

Expected answer: -1 dBTP, measurement tolerance +-0.3 dB; distribution
systems may need lower. [S1]
File: `loudness-standards.md`

### Q4
How does a BS.1770 integrated loudness measurement gate the signal?

Expected answer: Absolute gate at -70 LUFS, relative gate 10 LU below
the level that passes the first gate, on 400 ms blocks overlapping 75
per cent. [S4]
File: `loudness-standards.md`

### Q5
What are momentary and short-term loudness windows?

Expected answer: Momentary 400 ms, short-term 3 s, both ungated.
[S4]
File: `loudness-standards.md`

### Q6
Does any social platform publish one loudness target, and what should
the agent aim at?

Expected answer: None is confirmed in the sources; deliver about -14
LUFS integrated with true peak at -1 dBTP or lower, as judgement; use
platform-specs if a figure exists there. [judgment]
File: `loudness-standards.md`

### Q7
What did the ITU report list for North American broadcast loudness,
and what must the agent do about it?

Expected answer: A/85 at -24 LKFS with a tolerance of 2 and -2 dB true
peak; A/85 was revised in July 2026, so read the current text before
delivery. [S10][S11]
File: `loudness-standards.md`

### Q8
What range does the AES recommend for streaming and file playback?

Expected answer: Between -16 and -20 LKFS. [S10]
File: `loudness-standards.md`

### Q9
A client's broadcaster gives a delivery specification and it differs
from the recommendation. Which wins?

Expected answer: The broadcaster's own specification; one published
file spec makes programme loudness and maximum true peak mandatory and
other values guidance. [S23]
File: `loudness-standards.md`

### Q10
Which colour space is recommended for SDR uploads to a major video
platform, and what happens if a tag is missing?

Expected answer: BT.709; a missing or wrong tag makes players guess and
colour shifts (washed out or neon). [S20]
File: `export-and-delivery.md`

### Q11
When is two-pass encoding right, and what is the catch with
quality-targeted (constant rate factor) encoding?

Expected answer: Two-pass fits a target size or a bit rate cap; the
quality-targeted mode has no fixed size, so the maximum rate must be
capped to stay under a platform ceiling. [judgment]
File: `export-and-delivery.md`

### Q12
At what frame rate should a video be exported?

Expected answer: The frame rate it was recorded and edited at; do not
convert 24 to 30 for a platform; deinterlace interlaced content for
progressive platforms. [S20]
File: `export-and-delivery.md`

### Q13
Where does a delivery file's bit rate limit come from, and what does
the delivery sheet record?

Expected answer: From the destination's ceiling in platform-specs, never
exceeded; the sheet records the ceiling by pointer (no figure) and the
file's own rate, probed after rendering. [judgment]
File: `export-and-delivery.md`

### Q14
How far inside a 16:9 broadcast frame must graphics sit?

Expected answer: Graphics inside 5 per cent from the edges. [S7]
File: `motion-and-titles.md`

### Q15
Which three things must be true before a video's loudness is reported
as passed?

Expected answer: It was measured on the exported file, with a named
meter and its setting, and the integrated, true-peak and (for adverts)
short-term numbers are written down against the target. [S4]
File: `final-check.md`

### Q16
ARABIC: In a mixed Arabic and Latin line, how should a brand name or
number be handled and how is the line direction set?

Expected answer: Set direction explicitly per line (rtl); the Latin run
is an isolated left-to-right run (bidi isolates or its own box); do not
reverse letters by hand. [S25]
File: `arabic-titles.md`

### Q17
ARABIC: Which text treatments break Arabic titles?

Expected answer: Letter-spacing, letter-by-letter animation, italics
or faux bold, and unmatched Arabic and Latin fonts; animate by word or
line. [S26][judgment]
File: `arabic-titles.md`

### Q18
ARABIC: Where does the Arabic to Latin size ratio and line height for a
title come from?

Expected answer: From the creative director's typography framework
(typography-arabic-latin.md), measured per font pair by overlaying
x-heights and recorded in the brand guidelines; this pack states no ratio
and the title sheet header carries the one used. [judgment]
File: `arabic-titles.md`

### Q19
Name the fourteen inputs an agent needs, and what a frame can and cannot
tell it.
 Expected answer: Timed transcript, frames, shot boundaries, loudness, clipping
and silence, file data, scopes, mono-sum loudness, sound offset, cut difference
scores, speech rate and pauses, stem levels, per-frame luminance, the viewer's
report. A frame shows framing, exposure, focus and text presence, not motion,
sound, lip sync or Arabic shaping. [judgment] File: `inputs.md`

### Q20
A shot is only a proxy. Which judgements may be made on it?

Expected answer: Story, rhythm, titles and sound; not colour, noise or
focus, which need the originals. [S29]
File: `media-management.md`

### Q21
How must files be copied at ingest?

Expected answer: With a checksummed copy tool, not drag and drop, and
three copies before the card is cleared. [S29][judgment]
File: `media-management.md`

### Q22
JUDGEMENT: Two takes of a key line: one clean (SNR 30 dB, 2.1 words/s)
and one with a fixable breath noise and hum (SNR 24 dB, 2.8 words/s).
Nothing measured says which is better delivered. What do you do?

Expected answer: Grade both A provisionally with `viewer-or-check`
for performance, log the measurable reasons, and run the speech-to-text
read-back on both; if the read-back finds the noisier take better, it wins,
because performance outranks fixable flaws. [judgment]
File: `choosing-takes.md`

### Q23
When is a line "cannot be saved" and what next?

Expected answer: Speech under about 12 dB above a changing noise, heavy
clipping, heavy echo or overlapping voices; the client's talent re-record or the
line is replaced by text. [judgment]
File: `dialogue-cleanup.md`

### Q24
What spacing does the pack give for music under speech?

Expected answer: Music 12 to 18 dB below the voice (20 dB for a calm
wordy piece), ducked 6 to 10 dB with attack 50 to 100 ms and release
300 to 600 ms. [judgment]
File: `mixing-and-loudness.md`

### Q25
When must the agent not apply a look to footage?

Expected answer: Products whose colour matters, before-and-after or
clinical results, unmatched footage, or heavily re-encoded
destinations; write `no look applied: <reason>`. [judgment]
File: `colour-grading.md`

### Q26
How are skin tones judged on a vector scope?

Expected answer: Skin of all tones lines up on the skin line near 123
degrees; keep the average within about 10 degrees; no one preset for
every person. [judgment]
File: `colour-correction.md`

### Q27
What is the mono check for phone playback?

Expected answer: Fold down as M = (L + R) / 2, play M on both
channels (dual-mono) and compare its loudness (input 8) with the
stereo loudness of the same file (a one-channel M reads 3 LU low by
construction); a drop of more than 3 LU signals phase trouble; with
no input 8 the item is `not checked`. [judgment]
File: `mixing-and-loudness.md`

### Q28
When should the final check report "not checked"?

Expected answer: Whenever the input needed was not supplied (for
example, no loudness measurement or no frames); never "pass".
[judgment]
File: `final-check.md`

### Q29
Where does an agent find the largest size a destination really shows,
and what must the export file restate?

Expected answer: In `skills/platform-specs/delivery-ceilings.md`; the
delivery sheet restates no figure from it, only the destination and a
pointer. [judgment]
File: `export-and-delivery.md`

### Q30
Why must nothing be rendered above a destination's ceiling, and what
else is forbidden?

Expected answer: The platform compresses the extra away, so quality
drops, and render time and money are wasted; cut each file from one
master made at the highest size needed; never upscale. [judgment]
File: `export-and-delivery.md`
