# Questions: depth wave D20, part two

Measured additions to the FFmpeg pack, 2026-12-14 (continues part one).
Types: expert (E), selection (S), factual (F).

### D22
(E) Is ProRes 422 HQ lossless? How was it checked?

Expected answer: No. Frame hashes (`-f framemd5`) of the decoded
file differed from the source; FFV1 and `libx264 -crf 0` matched.
ProRes HQ was 33.0 MB against FFV1's 18.7 MB.
File: `playbook-archive-master.md`

### D23
(S) Master for editors, and archive that must be bit-exact?

Expected answer: ProRes 422 HQ for editors; FFV1 in MKV with slice CRCs
and a framemd5 sidecar for the bit-exact archive.
File: `playbook-archive-master.md`

### D24
(E) What size was a 6 s ProRes HQ 720p master against the CRF 23 delivery?

Expected answer: 68.6 MB against 3.17 MB, about 21 times.
File: `encoding-prores-and-masters.md`

### D25
(S) Which ProRes profile for an RGB render with alpha, and for a long
offline edit?

Expected answer: 4444 (profile 4) for alpha; Proxy or LT (0 or 1) for the
offline edit; not 422 HQ for alpha.
File: `encoding-prores-and-masters.md`

### D26
(E) ProRes 422 HQ made from an 8-bit H.264 source: why a trap?

Expected answer: It cannot add detail: a large file no better than the source.
Use it only to avoid another generation.
File: `encoding-prores-and-masters.md`

### D27
(E) A -1 dBTP ceiling held in PCM; what happened after AAC?

Expected answer: AAC at 96k and 128k measured -0.8 and -0.9 dBTP against
-1.1 in PCM; 192k gave -1.1; Opus 96k -1.3. Aim the true peak lower
or measure after encoding.
File: `audio-loudness.md`

### D28
(E) What did `dual_mono=true` change on a mono tone?

Expected answer: The read went from -21.8 to -18.8 LUFS: a mono file played
from two speakers counts 3 LU louder.
File: `audio-loudness.md`

### D29
(S) A live feed and a file for upload: which loudnorm mode each?

Expected answer: Live: one-pass dynamic; file: two-pass `linear=true` with
the TP set under the ceiling, measured on the delivered file.
File: `audio-loudness.md`

### D30
(E) Why add `alimiter` after `amix normalize=0`?

Expected answer: Without the automatic scaling the sum can pass 0 dBFS;
`alimiter=limit=0.89` held the test at -1.1 dBTP.
File: `audio-mixing-and-ducking.md`

### D31
(S) Music under a voice-over with variable lines, and a scripted film?

Expected answer: `sidechaincompress` keyed from the voice for variable
lines; a `volume` envelope when the line times are exact; not `amix`,
which only sums.
File: `audio-mixing-and-ducking.md`

### D32
(E) What does `amix` do to `dropout_transition`?

Expected answer: It ramps the others up when an input ends (2 s default); use
`duration=first` and pad the voice with `apad`.
File: `audio-mixing-and-ducking.md`

### D33
(S) A speech-only web file and a social film: audio codec each?

Expected answer: Mono AAC 96k or Opus 64k for the speech file; AAC-LC 192k
stereo 48 kHz for the film; not stereo 192k for speech.
File: `audio-codecs-layouts-rates.md`

### D34
(E) Why is the probe line `opus,48000,2` not proof of a 48 kHz source?

Expected answer: Opus always runs at 48 kHz inside.
File: `audio-codecs-layouts-rates.md`

### D35
(E) What is AAC priming and where did it show up?

Expected answer: About 21 ms (1024 samples at 48 kHz) at the start; the
audio stream of a 6 s cut measured 6.016 s against 6.000 s of video.
File: `audio-codecs-layouts-rates.md`

### D36
(E) Which tone-map operator gave the brightest and darkest average luma
on the test pattern, and what moved the result more than the operator?

Expected answer: `linear` 110.9 and `clip` 73.1 against `hable` 79.1; `npl`
(100, 203, 1000) moved luma from 79.1 to 71.2, and `desat` moved
average saturation from 23.3 to 144.8.
File: `colour-conversion-and-tonemap.md`

### D37
(S) HDR source for an SDR phone with brand colours, and soft filmic?

Expected answer: `hable` with `desat=0` and `npl` from the metadata; `mobius`
for soft highlights; the client's SDR grade beats both; not `clip`.
File: `colour-conversion-and-tonemap.md`

### D38
(E) Why is `desat` important for brand colours?

Expected answer: The default 2.0 desaturates bright colours; `desat=0` kept
them.
File: `colour-conversion-and-tonemap.md`

### D39
(S) Known-709 pixels with missing tags, and pixels in another space?

Expected answer: Retag by stream copy with `h264_metadata`; convert with
`zscale` or `colorspace` then tag; never a bare `-colorspace`.
File: `colour-tags-and-range.md`

### D40
(E) Which code points do the metadata filters use for BT.709,
BT.2020, PQ and HLG?

Expected answer: 1, 9, 16 and 18 (H.273).
File: `colour-tags-and-range.md`

### D41
(E) How do you tell over-range pixels from a wrong tag?

Expected answer: `signalstats` YMIN below 16 or YMAX above 235 on a
`tv` file shows pixels; the tags are read by ffprobe.
File: `colour-tags-and-range.md`
