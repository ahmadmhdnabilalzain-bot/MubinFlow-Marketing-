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
- Measure the whole mix, not speech alone, unless the destination
  names dialogue-gated measurement. [S1]
- Meter requirements are set in a separate Recommendation (ITU-R
  BS.1771). [S9] Production guidance, including the loudness-to-dialogue
  ratio for speech-led cinematic content, is in EBU Tech 3343. [S6]
- LFE (low-frequency effects) channel is excluded from the measure by
  at least one broadcaster. [S23]

## Broadcast, Europe and EBU members

- Programmes: -23.0 LUFS target; tolerance +-0.5 LU, or +-1.0 LU where
  the target cannot be reached practically (live); +-0.2 LU is allowed
  for measurement error in quality control. [S1]
- True peak at most -1 dBTP in production, measurement tolerance +-0.3
  dB; distribution systems may need lower. [S1]
- Short-form (adverts, promos, up to about 2 minutes, typically under
  30 seconds): -23.0 LUFS, maximum short-term loudness -18.0 LUFS
  (+5 LU), -1 dBTP; loudness range not applicable. [S2]
- The broadcaster's own specification wins over the recommendation:
  one published file-delivery specification requires programme
  loudness and maximum true peak compliance and treats other values as
  guidance. [S23]

## Broadcast, other regions

- North America (ATSC A/85): -24 LKFS with a tolerance of 2, true
  peak -2 dB, as summarised by an ITU report. [S10] A/85 was revised in
  July 2026 [S11]: read the current text before delivery for a US
  broadcaster, because this figure may have changed.
- The same ITU report lists Japan -24 +-1 LKFS with -1 dBTP and
  Australia -24 +-1 LKFS with -2 dBTP for short-form content. [S10]
- Gulf broadcasters: no figure is confirmed in this pack. Ask for the
  channel's delivery specification in writing; assume nothing.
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

1. Name the destination and read its written specification. Done when
   you hold its numbers or have written `no specification`.
2. Broadcast: use its spec; if none, R 128 for Europe and the Gulf
   region assumption stated, -24 LKFS (A/85 family) for the US.
3. Streaming or web without a spec: -16 to -14 LUFS, -1 dBTP.
4. Social: -14 LUFS, -1 dBTP; the same master serves all.
5. One master mixed to the strictest destination (lowest peak,
   narrowest range); derive the others by gain only. Done when each
   derivative's peak stays below its ceiling.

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
