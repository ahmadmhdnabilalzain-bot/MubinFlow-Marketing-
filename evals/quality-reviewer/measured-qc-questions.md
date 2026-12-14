# Measured QC questions: film, web, text and print

Technical questions with keys (4gs: no hands-on task). Core first, then
expert; the selection questions ask which route fits a brief and why not
the others (4gx). Answers come from the files named.

### MQ1 (core)
In `probe-report.mjs`, how does it decide a clip is variable frame rate?

Expected answer: `r_frame_rate` and `avg_frame_rate` differ by more than 0.1
per cent (or the rate differs from the spec). Equal means constant.
File: `measured-qc.md`

### MQ2 (core)
A file made by FFmpeg's `testsrc2` and encoded without flags is probed. What
does the colour-tags row report and why does it matter?

Expected answer: Fail: color_range, color_space, color_transfer and
color_primaries are untagged. A player then guesses (often BT.601 at small
sizes), so the same file looks different on two phones.
File: `measured-qc.md`

### MQ3 (core)
What does `blackdetect` report for a 2 s black block, and what are its default
`d` and `pix_th`?

Expected answer: `black_start`, `black_end` and `black_duration` in the log.
Defaults: `d` 2.0 s, `pix_th` 0.10 (and `pic_th` 0.98).
File: `measured-qc.md`

### MQ4 (core)
`freezedetect` and `blackdetect` both fire at 2 to 4 s. How many findings do
you write?

Expected answer: One: a static black frame has no change, so it also reads as a
freeze. A freeze that starts and ends where the black does is the black. A true
freeze shows in `freezedetect` only.
File: `measured-qc.md`

### MQ5 (core)
Which two sync windows does the pack use and what are their numbers?

Expected answer: EBU R37: sound before picture up to 40 ms, after up to 60 ms
(broadcast). The edit rule: within 1 frame (40 ms at 25 fps) for cut and
conform.
File: `measured-qc.md`

### MQ6 (core)
How is audio-video offset measured with no clapper and a rig clip?

Expected answer: Mark a flash frame and a 1 kHz beep at the same instant. Read
the flash with `signalstats` YAVG over 100 and the beep onset with
`silencedetect` `silence_end`. The difference is the offset.
File: `measured-qc.md`

### MQ7 (core)
A good rig file read onset 1.00002 s and a shifted copy 1.0794 s. State the
verdict against both windows.

Expected answer: 79 ms late: outside R37's 60 ms and over the one-frame edit
rule. Fail on both.
File: `measured-qc.md`

### MQ8 (core)
Why must you not compare a sample-peak figure with a dBTP ceiling?

Expected answer: Sample peak and true peak differ (inter-sample peaks); read
the figure under True peak with `peak=true` and compare like with like.
File: `measured-qc.md`

### MQ9 (core)
What are the SSIM and PSNR of this unit's 720p test clip at CRF 18 and CRF 38?

Expected answer: CRF 18: SSIM All 0.9985, PSNR 49.9 dB. CRF 38: SSIM 0.9714,
PSNR 35.4 dB. The file shrank from 4.99 MB to 0.64 MB.
File: `video-metrics.md`

### MQ10 (core)
`ssim` stops with 'Width and height of input videos must be same'. What is the
fix?

Expected answer: Scale the distorted file to the reference size with a named
scaler (`scale=1280:720:flags=bicubic`) before the metric; the score is then
the loss from the rescale.
File: `video-metrics.md`

### MQ11 (core)
Which input is the reference in `libvmaf`, and which in `ssim`?

Expected answer: `libvmaf`: first input distorted, second reference. `ssim` and
`psnr`: first input the main file, second the reference. Write the order in the
record.
File: `video-metrics.md`

### MQ12 (core)
Why does a timestamp offset ruin a metric run and what resets it?

Expected answer: Each frame is compared with its neighbour, so scores collapse.
Use `setpts=PTS-STARTPTS` on both inputs and confirm equal `nb_frames`.
File: `video-metrics.md`

### MQ13 (core)
What are the three Core Web Vitals good thresholds and the pass rule?

Expected answer: LCP 2.5 s, INP 200 ms, CLS 0.1; a page passes when all three
are met at the 75th percentile of real loads, mobile and desktop segmented.
File: `web-qa.md`

### MQ14 (core)
A lab run says LCP 0.6 s. Can the verdict say the page passes Core Web Vitals?

Expected answer: No. Pass is a field result at the 75th percentile; a lab run
is one load and says 'would likely'. Write field or lab beside every number.
File: `web-qa.md`

### MQ15 (core)
What are the Playwright `toHaveScreenshot` defaults for `threshold` and
`maxDiffPixels`?

Expected answer: `threshold` 0.2 (per-pixel perceived colour tolerance, 0
strict to 1 lax); `maxDiffPixels` unset.
File: `web-qa.md`

### MQ16 (core)
ImageMagick `compare -metric SSIM` fails. Why and what do you use?

Expected answer: ImageMagick 6 has no SSIM metric ('unrecognized metric type').
Use AE with a fuzz or RMSE, or ImageMagick 7.
File: `web-qa.md`

### MQ17 (core)
What does an axe-core run with `runOnly: ['wcag2a','wcag2aa','wcag22aa']`
return on the test page?

Expected answer: Violations `document-title` (serious), `html-has-lang`
(serious) and `image-alt` (critical). Automated rules are a share of the manual
checks.
File: `web-qa.md`

### MQ18 (core)
What are the Netflix limits for a subtitle event?

Expected answer: Minimum 5/6 s, maximum 7 s, 2 lines, 42 characters per line
(English), 20 characters a second adult and 17 children.
File: `timed-text-conformance.md`

### MQ19 (core)
FFmpeg converts SRT to TTML. What must you fix by hand after?

Expected answer: `xml:lang=""` is empty and the region is a fixed default; set
the language (`ar`, `en`), check the region and re-run the conformance reader
on the new file.
File: `timed-text-conformance.md`

### MQ20 (core)
Name the rows a PDF preflight reads with `pdfinfo -box`, `pdffonts` and
`pdfimages -list`.

Expected answer: Boxes (trim, bleed), font embedding, and each image's colour
space and ppi. The test PDF showed no trim or bleed box, RGB, 72 ppi.
File: `design-print-qa.md`

### MQ21 (core)
Grey 777777 on white: pass or fail for body text, and what passes?

Expected answer: Fail: ratio 4.48 against the 4.5 needed. 767676 reads 4.54 and
passes.
File: `design-print-qa.md`

