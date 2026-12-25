# Questions: depth wave D20, part three

Measured additions to the FFmpeg pack, 2026-12-14 (continues part two).
Types: expert (E), selection (S), factual (F).

### D42
(E) A bad `-map`, an unknown filter and `-n` on an existing output: what
did each return?

Expected answer: 234 for the bad map, 8 for the unknown filter, and 0 for
`-n` with nothing written: test that the output exists and probes clean.
File: `command-anatomy.md`

### D43
(S) A batch with files that may lack audio: which map and which not?

Expected answer: `-map 0:a:0?`, the trailing question mark skipping a missing
stream; not an `-an` fork in the script.
File: `command-anatomy.md`

### D44
(E) What does `-progress p.txt` write and why use it in a runner?

Expected answer: `key=value` blocks ending `progress=end` (here
`speed=15.2x`); a runner reads these, not the console.
File: `command-anatomy.md`

### D45
(E) Cutting 2 s from 3 s with `-c copy`: input `-ss` and output `-ss` gave
what frame counts?

Expected answer: Input: 52 frames from the keyframe before 3 s; output form:
27 frames with a first pts of 1.0; only a re-encode gave 50.
File: `cutting-and-stream-copy.md`

### D46
(S) A trim for an editor and a cut on a named frame?

Expected answer: Copy with input `-ss` for the trim, speed over exactness; a
re-encode (or keyframes made at encode time) for the named frame.
File: `cutting-and-stream-copy.md`

### D47
(E) Why encode review copies with a keyframe every second?

Expected answer: A later copy cut is then at worst one second early, for 5
to 10% more size [judgment].
File: `seeking-and-keyframes.md`

### D48
(E) Where does `-ss` after `-i` hurt?

Expected answer: It decodes from the start: minutes on a long file.
File: `seeking-and-keyframes.md`

### D49
(S) A thumbnail at a time and a frame-accurate re-encoded cut?

Expected answer: Input `-ss` for both; the re-encode corrects to the frame;
not a stream copy.
File: `seeking-and-keyframes.md`

### D50
(E) A concat-demuxer join of a 1920x1080 and a 1280x720 clip with copy
succeeded. What is wrong with it?

Expected answer: The exit code proves nothing: frame probes found 124 frames of
each size in one stream. Probe each part first; a difference means re-encode.
File: `joining-concat.md`

### D51
(S) Identical segments and clips from different sources: which join?

Expected answer: Concat demuxer with copy for identical parts; the `concat`
filter after normalising for different parts; `xfade` for a dissolve.
File: `joining-concat.md`

### D52
(E) How do you check a join cheaply?

Expected answer: Frame-level `width,height` piped to `sort | uniq -c` must
show one size; probe tags too.
File: `joining-concat.md`

### D53
(E) Two 5 s clips with a 1 s `xfade`: what offset and what length, and
what happened at offset 5?

Expected answer: Offset 4, length 9.03 s. At offset 5 the output was 5.08 s:
the second clip was lost.
File: `transitions-xfade-acrossfade.md`

### D54
(E) What is the offset of the second fade in a three-clip chain?

Expected answer: Sum of lengths so far minus the fades so far minus this
fade's duration.
File: `transitions-xfade-acrossfade.md`

### D55
(S) A calm brand film, a high-energy social cut and a design-tool transition?

Expected answer: A 0.5 to 1 s fade; hard cuts on the beat; an alpha overlay
from the design tool. Not wipes for calm work.
File: `transitions-xfade-acrossfade.md`

### D56
(E) How does a VFR file show in a probe?

Expected answer: `r_frame_rate` 25/1 against `avg_frame_rate` 1625/119; `vfrdet`
printed `VFR:0.007752`. CFR conversion gave 249 frames, passthrough 130.
File: `timestamps-and-variable-frame-rate.md`

### D57
(S) A phone clip going into an edit and a file archived as shot?

Expected answer: `-fps_mode cfr` at the project rate for the edit, with a
gap in moving footage interpolated or the take refused, never filled with
repeated frames; passthrough or copy for the archive.
File: `timestamps-and-variable-frame-rate.md`

### D58
(E) Why not count frames to check a VFR file's duration?

Expected answer: Frames are uneven in time; use `format=duration`.
File: `timestamps-and-variable-frame-rate.md`

### D59
(S) 25 to 30 fps, and a smooth slow motion from a normal-rate source?

Expected answer: True in-between frames from `minterpolate` on a short simple
shot, checked at full size, else refuse the take; never repeated or blended
frames for delivery.
File: `frame-rate-conversion.md`

### D60
(E) Did `-fps_mode cfr` and `-r 25` blend frames?

Expected answer: Neither: both duplicated frames (130 to 249).
File: `frame-rate-conversion.md`

### D61
(E) Rank the scaler flags on SSIM and name the one never to use.

Expected answer: lanczos 0.9955, bicubic 0.9948, spline 0.9951, bilinear
0.9904, fast_bilinear 0.9694: never `fast_bilinear`.
File: `scaling-and-aspect.md`

### D62
(S) Down-scaling type-led work and a live preview?

Expected answer: `flags=lanczos`; `bilinear`; not `fast_bilinear` for either.
File: `scaling-and-aspect.md`

### D63
(E) Why is scaling twice a trap?

Expected answer: Each scaler pass loses detail; scale once from the master.
File: `scaling-and-aspect.md`

### D64
(E) How much smaller was an MP4 than the best GIF on the test clip?

Expected answer: 77 KB against 1.33 MB (17 times); the dithered palette GIF
was 2.29 MB (72% larger than the default).
File: `gif-webp-avif.md`

### D65
(S) A web hero loop, a chat that shows no video, and a sticker with
transparency?

Expected answer: MP4 or WebM with the loop attributes; a GIF (30 fps
source) only where video cannot show; animated WebP or a PNG sequence for
the sticker.
File: `gif-webp-avif.md`

### D66
(E) When does dithering cost more than it gives?

Expected answer: On flat brand graphics (use `dither=none`); bayer only for
photographic content.
File: `gif-webp-avif.md`

### D67
(E) What does `fps=1/2,scale=320:-1,tile=5x1` make from a 10 s film?

Expected answer: A 1600x180 sheet, a frame every 2 s, five across.
File: `stills-and-contact-sheets.md`

### D68
(S) Reviewing a long film for faults, and picking a cover?

Expected answer: A scene-change sheet plus the detectors; a hand-picked
frame at full size; not `thumbnail`.
File: `stills-and-contact-sheets.md`

### D69
(E) Why PNG for a review frame?

Expected answer: JPEG artefacts can pass for encode faults.
File: `stills-and-contact-sheets.md`

### D70
(E) What did 4:2:0 cost thin red lines?

Expected answer: PSNR 39.1 dB against 42.9 (4:2:2) and 66.2 (4:4:4); SSIM 0.9903
against 0.9948; file sizes were equal.
File: `pixel-formats-profiles-faststart.md`

### D71
(S) Delivery to phones and a master with graphics and thin type?

Expected answer: `yuv420p`; 4:2:2 10-bit ProRes or 4:4:4; fix small red type by
design (thicker strokes, an outline) for the 4:2:0 file.
File: `pixel-formats-profiles-faststart.md`

### D72
(E) What happens to a file without faststart when truncated?

Expected answer: `moov atom not found`: the index at the end is needed to start.
File: `pixel-formats-profiles-faststart.md`

### D73
(E) How do you find the worst frame of an encode?

Expected answer: `ssim=stats_file=` and sort: frames 149 and 150 read 0.9859
against a mean near 0.9906.
File: `analysis-quality-metrics.md`

### D74
(S) A house CRF choice, a lossless check and a codec comparison?

Expected answer: Three real clips at three CRFs by worst-frame SSIM and a
look; `psnr` inf or `framemd5` for lossless; VMAF where built for codecs.
File: `analysis-quality-metrics.md`

### D75
(E) Which metrics does this build have, and which does it lack?

Expected answer: `psnr`, `ssim`, `msad`; `libvmaf` is absent (only
`vmafmotion`).
File: `analysis-quality-metrics.md`
