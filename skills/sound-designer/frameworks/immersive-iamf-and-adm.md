# Immersive files: IAMF, BW64 and ADM

Read when a client or platform asks for an immersive master, or a file
arrives with ADM metadata. Read [spatial and delivery
formats](spatial-and-delivery-formats.md) first for whether spatial is
worth it. Sources read 2026-12-14. ITU-R BS.2088 and BS.2076 did not
load; the chunk facts below are from the EBU ADM guide. [S35008]

## IAMF (Immersive Audio Model and Formats), v2.0.0

- An IA Sequence is Descriptors (sequence header, codec configs, audio
  elements, mix presentations) followed by the timed data. [S35010]
- Header fields: `ia_code` is the four characters `iamf`;
  `primary_profile` and `additional_profile` are one byte each. When
  only one profile applies, both hold the same value. [S35010]
- Profile values: 0 Simple, 1 Base, 2 Base-Enhanced, 3 Base-Advanced,
  4 Advanced-1, 5 Advanced-2; 6 to 255 reserved. [S35010]

| Profile | Channels (sum, before mixing) | Elements |
|---|---|---|
| 0 Simple | 16 | one audio element |
| 1 Base | 18 | two: one scene-based at most, one layered at most |
| 2 Base-Enhanced | 28 | 28 |
| 3 Base-Advanced | 18 | 18, object-based first mix |
| 4 Advanced-1 | 18 | 18, channel, scene and object together |
| 5 Advanced-2 | 28 | 28 |

  Profile 3 to 5 sub-mixes: one or two. [S35010]
- Example mixes in the spec: 3rd-order Ambisonics (16) plus stereo
  (2) fits Base; 1st-order Ambisonics (4), stereo, LFE and 11 objects
  makes 18, the Advanced-1 limit; 3rd-order Ambisonics plus 7.1.4
  (12) makes 28, the Advanced-2 limit. [S35010]
- OBU types: 0 codec config, 1 audio element, 2 mix presentation, 3
  parameter block, 4 temporal delimiter, 5 audio frame, 6 to 23 audio
  frame with substream id 0 to 17, 24 metadata, 31 sequence header.
  [S35010]
- Codecs string: `iamf.PPP.AAA.codec`, the two profiles as three
  digits each, then Opus, `mp4a.40.2`, `fLaC` or `ipcm`; for example
  `iamf.003.003.Opus`. Brand `iamf` in the file type box. [S35010]
- Every mix presentation sub-mix must carry loudness for stereo
  (layout 0+2+0), measured per BS.1770; fields: integrated loudness
  and digital peak, optional true peak. Mono and zero-order
  Ambisonics should not be given a layout above stereo. [S35010]
- Which services accept IAMF is not confirmed: take it from the
  service's own sheet. [unverified]

## BW64 and ADM

- BW64 (ITU-R BS.2088) is the successor of RF64 (EBU Tech 3306), so
  files over 4 GB are covered. It adds two chunks: `axml` (the ADM
  metadata as XML) and `chna` (channel allocation). [S35008]
- `chna` layout: chunk id `chna`, size, `numTracks`, `numUIDs`, then
  one 40-byte record per ID: track index (starts at 1), audioTrackUID
  (`ATU_` plus 8 hex), audioTrackFormatID (`AT_` plus 8 hex, `_` and
  2 hex), audioPackFormatID (`AP_` plus 8 hex), one pad byte. Size is
  4 plus 40 x N. A track may hold several UIDs for different times.
  An unused record has index 0 and null strings. [S35008]
- IDs ending 0x0FFF or lower are common definitions (ITU-R BS.2094),
  not in the `axml`. [S35008]
- `loudnessMetadata` carries integrated loudness, range, true peak,
  maximum momentary and short-term; its renderer element names the
  renderer by `uri`, `urn:itu:bs:2127:0:itu_adm_renderer`. [S35008]
- Surround weight in a measurement: positions at 60 to 120 degrees
  azimuth below 30 degrees elevation count +1.5 dB; all others,
  including the overhead layer, count 0 dB. See
  [broadcast loudness](broadcast-loudness-documents.md). [S35009]

## Choosing

- A client asks for "Atmos" with a stereo bounce only: say it cannot be
  made honestly; ask for stems.
- An ADM file with an `axml` and no `chna`: the tracks are not linked;
  ask the sender, never guess the order.
- IAMF for an open or non-Dolby route: pick the lowest profile that
  holds the channel count: 18 or fewer Base, up to 28 Base-Enhanced.

## Failure modes

- Counting channels after mixing; the limit counts before.
- Reading `primary_profile` 3 as "supports everything".
- Mixing in the +1.5 dB side zone and reading the loudness as a bug.
