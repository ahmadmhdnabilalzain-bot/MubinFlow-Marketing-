# Questions, part two

More technical questions, answered from the pack.

### Q34
A mixed Arabic and English caption reads in the wrong order. What was found
and what is the fix?

Expected answer: The base direction was left to right: the first Arabic word
sat at the left and the final mark at the right. Wrapping the line in U+202B
and U+202C fixed it; a plain U+200F at the start did not.
File: `arabic-captions-libass.md`

### Q35
How does libass find fonts, and what is the production trap?

Expected answer: Through fontconfig plus any folder in `fontsdir`. Ship the
font folder with the job; a rented machine's fonts differ, and a font without
Arabic glyphs shows boxes or falls back.
File: `arabic-captions-libass.md`

### Q36
Burned or soft captions: give the rule and the container codec for MP4.

Expected answer: Burn into social and ad files (platforms ignore soft tracks
and viewers watch muted); soft tracks for web masters, with the caption file
kept. MP4 uses `mov_text`, MKV can keep `ass`; tag languages `ara` and `eng`.
File: `subtitles-soft-and-burned.md`

### Q37
Which pixel formats carry alpha for ProRes and VP9, and how do you prove the
alpha exists?

Expected answer: ProRes 4444 with `yuva444p10le`; VP9 in WebM with `yuva420p`
and `-auto-alt-ref 0`. Extract the alpha plane with `alphaextract` and check
its maximum with `signalstats`; an opaque 255 everywhere means no
transparency.
File: `alpha-and-sequences.md`

### Q38
Give the ProRes profile numbers in `prores_ks` and the master default.

Expected answer: 0 proxy, 1 LT, 2 standard, 3 HQ, 4 4444, 5 4444 XQ. Default
master is HQ (3) with `yuv422p10le`; 4444 for alpha.
File: `encoding-prores-and-masters.md`

### Q39
Why count frames with `-count_frames` instead of reading `nb_frames`?

Expected answer: `nb_frames` can be missing or wrong. `-count_frames` decodes
and counts (slow); `-count_packets` counts without decoding. Frame count
should equal duration times rate for a constant-rate file.
File: `analysis-ffprobe.md`

### Q40
What are blackdetect's defaults and which values do you use for a one-frame
flash?

Expected answer: `d` 2.0 s and `pic_th` 0.98 (and `pix_th` 0.10). For a flash
use `d=0.1`; the detector gives times, a reviewing agent
judges.
File: `analysis-filters-detectors.md`

### Q41
What are psnr's and ssim's input requirements and the order of inputs?

Expected answer: Same resolution, pixel format and frame count, compared frame
by frame; the encode is the first input and the reference the second. For
libvmaf the first input is the distorted video and the second the reference.
File: `analysis-quality-metrics.md`

### Q42
Is libvmaf available in this build and what is the fallback?

Expected answer: No; the filter is absent here. Use SSIM and PSNR including
the worst frames, plus a viewer.
File: `analysis-quality-metrics.md`

### Q43
What makes a good GIF and why is it usually the wrong format?

Expected answer: A two-step palette (`palettegen` then `paletteuse`), 30
fps and width of 480 or less. A short H.264 or WebM video is much smaller and
smoother; prefer MP4, GIF only where a video cannot show.
File: `gif-webp-avif.md`

### Q44
What do `-nostdin` and `-xerror` do, and what is `-max_error_rate`'s default?

Expected answer: `-nostdin` stops reading the terminal (jobs under scripts or
`xargs` stall otherwise); `-xerror` exits on the first error.
`-max_error_rate` sets the failing-frame fraction above which exit code 69 is
returned; the default is 2/3, so set a low value for a clean file.
File: `headless-at-scale.md`

### Q45
Why not use NVENC for deliveries, and what is the licence consequence of this
build?

Expected answer: The wiki says hardware encoders generally give significantly
lower quality than x264 at the same bit rate; use them for proofs and
intermediates. This build has `--enable-gpl` (GPL); `--enable-nonfree` builds
cannot be redistributed; take licence questions to counsel.
File: `hardware-encoders-and-licence.md`

### Q46
A 25 fps source becomes 30 fps with `fps=30`. What does the viewer see and
what are the options?

Expected answer: Every fifth frame is repeated, a faint judder on pans, so
it is not delivered. Make true in-between frames with `minterpolate` (artefacts
on text and overlaps), else refuse the take and regenerate.
File: `frame-rate-conversion.md`

### Q47
Why is a 9:16 crop from a 1080p master soft, and what are the alternatives?

Expected answer: The centre crop is 608x1080 and is enlarged to 1080x1920
(about 1.78 times). Make the vertical natively at 1080x1920, crop the
client's larger footage, or fit with a blurred fill when nothing may be cut.
No generation upscaler.
File: `reframing-social-ratios.md`

### Q48
What does a platform do to your upload, and how does that shape the file you
hand it?

Expected answer: Every social platform re-encodes it, so hand it the best
clean file within its ceilings (2 s closed GOP, yuv420p, BT.709, AAC 48 kHz,
faststart), not a pre-squeezed one; a cap is a refusal risk, a recommendation
is not.
File: `platform-handoff.md`

### Q49
Which items in an output check can the agent measure and which are judged by
a reviewing agent?

Expected answer: Measured: probe fields, counts, tags, GOP, loudness,
detections, caption times, size. Judged: look, Arabic shaping and order, lip
sync, crop, transitions and visible artefacts. The agent reports measures and
marks the rest held for a viewer.
File: `judging-an-ffmpeg-output.md`
