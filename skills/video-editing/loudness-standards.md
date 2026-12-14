# Loudness standards

Verified: 2026-12-06

Read when setting or checking a loudness target for broadcast,
streaming or social. Measure the exported file with a meter built to
ITU-R BS.1770 [S8] and, for EBU work, EBU Tech 3341. [S4] Output: the
target and measured lines of the mix sheet. Guidance for marketers,
not legal advice; confirm with the broadcaster or regulator before
acting.

## The measures

- **Integrated loudness** (programme loudness): average loudness of
  the whole file, in LUFS (the same quantity BS.1770 calls LKFS). [S1]
- **Momentary** (400 ms window) and **short-term** (3 s window) are
  ungated; **integrated** is gated: an absolute gate at -70 LUFS and a
  relative gate 10 LU below the level that passes it, on 400 ms blocks
  overlapping 75 per cent. [S4]
- **True peak** (dBTP): the highest level the waveform reaches after
  reconstruction, which can exceed the highest sample. [S1][S8]
- **Loudness range** (LRA, in LU): the spread of short-term loudness
  across a programme; it needs enough material, so it is not used for
  adverts. [S5][S2]
- R 128 measures the whole mix, with no emphasis on speech, music or
  effects. [S1] Some destinations name an anchor element (dialogue)
  instead; read the destination's text before measuring (see North
  America below). [S10]
- Meter requirements are set in a separate Recommendation (ITU-R
  BS.1771). [S9] Production guidance, including the loudness-to-dialogue
  ratio for speech-led cinematic content, is in EBU Tech 3343. [S6]
- LFE (low-frequency effects) channel is excluded from the measure by
  at least one broadcaster. [S23]

## Broadcast, Europe and EBU members

- Programmes: -23.0 LUFS target. R 128 permits +-1.0 LU where the
  target cannot practically be reached (live) and +-0.2 LU for
  measurement error in quality control. [S1] For QC use +-0.2 LU, or
  +-1.0 LU where the target is not practically achievable. The 0.5 LU
  in the ITU report's table [S10] is the 2014 revision's figure: use
  it only if the broadcaster's sheet states it (sound-designer
  S40203).
- True peak at most -1 dBTP in production, measurement tolerance +-0.3
  dB; distribution systems may need lower. [S1]
- Short-form (adverts, promos): -23.0 LUFS, maximum short-term
  loudness -18.0 LUFS (+5 LU), -1 dBTP; loudness range not applicable.
  [S2] Adverts are typically under 30 seconds. [judgment]
- The broadcaster's own specification wins over the recommendation:
  one published file spec makes programme loudness and maximum true
  peak mandatory and other values guidance. [S23]

## Broadcast, other regions

- North America (ATSC A/85): the ITU report lists -24 +-2 LKFS and
  true peak -2 dB. For short-form, whole-mix measurement; for long-form
  it recommends measuring an anchor element (dialogue), with whole-mix
  measurement only conditionally permitted. [S10] A/85 was revised in
  July 2026 [S11]: read the current text before delivering to a US
  broadcaster, because these figures may have changed.
- The same report lists Japan -24 +-1 LKFS with -1 dBTP and Australia
  -24 +-1 LKFS with -2 dBTP for short-form content. [S10]
- Gulf broadcasters: no figure is confirmed in this pack. Ask for the
  channel's written delivery specification. With none, use the working
  default in "Choosing a target" and record it as an assumption.
  [unverified]

## Streaming and online

- There is no common online target: levels from -27 to -11 LKFS are in
  use, with -16.5 and -13 LKFS widely used by non-broadcast providers.
  [S10]
- The AES recommends a streaming and file-playback target between -16
  and -20 LKFS [S10]; EBU says streamed distribution material may sit
  between -20 and -16 LUFS. [S3]
- A music platform normalises playback to -14 LUFS and advises true
  peak under -2 dB when a master is louder than that. [S22]
- A video platform publishes no exact value; it applies a "stable
  volume" balancing on playback. [S21] A practitioner guide says the
  level tends to be about -12 to -14 LUFS. [S30] Aim at about -14 LUFS
  integrated. [judgment]

## Social video

- No social platform publishes a single target in the sources read.
  [unverified] Deliver at about -14 LUFS integrated, true peak -1 dBTP
  or lower. [judgment]
- Loud is not louder: a platform that turns loud files down gives a
  louder file no advantage and a squashed voice. Prefer dynamics.
  [S22][judgment]
- Speech-led social clips: aim for voice short-term loudness within
  2 LU of the integrated value. [judgment]
- Platform figures, if they exist, are in
  [platform-specs](../platform-specs/SKILL.md); use those over this
  file.

## Choosing a target

1. Name each destination and ask for its written specification. Done
   when you hold its numbers or have written `no specification`.
2. With no specification, record the default you used and that it is
   an assumption: broadcast adverts -23 LUFS, -18 LUFS short-term
   maximum, -1 dBTP (R 128 s1) [S2]; web and social about -14 LUFS,
   -1 dBTP. [judgment] For a Gulf broadcast programme that is not an
   advert there is no default: ask for the specification, and if none
   arrives do not deliver a broadcast file.
3. Choose the mix order from the destinations (next section).
4. Write target, source of target and measured result per destination
   in the mix sheet.

## One mix, several destinations

Loudness changes with gain; peaks do not stay inside their ceiling when
gain rises. A -23 LUFS master with peaks at -1 dBTP has 22 dB between
peak and loudness; at -14 LUFS the same peaks would sit near +8 dBTP.
[judgment] So direction matters: going from -23 to -14 needs about
9 dB less peak-to-loudness ratio, which no limiter pass delivers, so a
broadcast master to a social file is always the separate-mix case.

1. Mix once for the quietest, most dynamic destination (broadcast), and
   keep the unlimited stems. Done when it meets its target and peak.
2. A quieter derivative (louder to quieter) is made by gain only: peaks
   fall with it.
3. A slightly louder derivative (a few LU) is made by gain then a
   limiter pass to the new peak ceiling. Done when the true peak is at
   or under the ceiling and the limiter takes no more than about 3 dB
   at the loudest peaks. [judgment]
4. When the limiter would need more than that (any jump of more than
   a few LU, such as -23 to -14), make a separate mix from the stems
   with a compressed bus. Done when the voice stays clear; the
   viewer's report or `audio-check` confirms (`viewer-or-check`).
5. Destinations that share a target share a file. Re-measure each.
6. With no broadcast destination, mix directly to the web and social
   target (-14 LUFS) and skip step 1.

## Measuring and correcting

- Measure after export. Encoding adds overshoot: expect up to 1 dB.
  [judgment]
- Gain fixes loudness without changing sound; apply a limiter only if
  the true peak is over. A code-driven normaliser with integrated,
  range and true-peak targets can do both in two passes. [S24]
- If integrated is off by less than 1 LU, change the final gain; if
  more, revisit the mix (loud passages dominate the average).
- If loudness range is above 15 LU for a web video, speech will be
  inaudible on phones; compress or ride levels. [judgment]
- Record the tool and its setting in the mix sheet.

## Failure modes

- Reading peak, not true peak: a clip at -1.0 dBFS sample peak can be
  over -1 dBTP after encoding.
- Measuring the mix with no head or tail silence: gating may hide
  empty parts; trim silence to 0.1 to 0.4 s and re-measure.
- Delivering the music-platform number to a broadcaster: -14 LUFS is
  9 LU too loud against -23.
- Stating "meets the standard" as a compliance claim: report the
  measured value only.
