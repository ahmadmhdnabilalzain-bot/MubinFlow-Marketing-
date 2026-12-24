# Measured QC questions, part 2: film, web, text and print

Technical questions with keys (4gs: no hands-on task). Core first, then
expert; the selection questions ask which route fits a brief and why not
the others (4gx). Answers come from the files named.

### MQ22 (expert)
Why does `idet` report TFF 99, BFF 71, Progressive 80 on a progressive file,
and what do you trust?

Expected answer: A moving synthetic test pattern with hard horizontal edges
fools the detector. Trust `field_order` first and use `idet` on real camera
footage only.
File: `measured-qc.md`

### MQ23 (expert)
Why does AAC change a measured sync offset and when do you re-measure?

Expected answer: The encoder delay (priming, about 1024 samples) can add 20 ms
or more when the container lacks a correct edit list. Re-measure after the
final encode, not on the edit master.
File: `measured-qc.md`

### MQ24 (expert)
How is hum told from noise in a gap, and what did the run show?

Expected answer: Compare `astats` RMS of the gap with the RMS after a 50 Hz
`bandpass`. Noise plus 50 Hz read -59.5 and -61.3 dB (1.8 dB apart: hum). Noise
alone read -58.8 and -93.7 dB (35 dB apart). Within 6 dB means mostly hum.
File: `measured-qc.md`

### MQ25 (expert)
Why is the mean VMAF a weak headline and what do you add?

Expected answer: The mean hides a short bad run. Add `pool` min or
harmonic_mean, the lowest 2 second run, and for PSNR the minimum frame.
File: `video-metrics.md`

### MQ26 (expert)
Why must a VMAF score at 480p not be compared with one at 1080p?

Expected answer: The default model assumes a 1080p display at three screen
heights; a 480p pair acts like a distant view and hides artefacts. Upscale to
1080p against the source, or compare within one resolution.
File: `video-metrics.md`

### MQ27 (expert)
This host lists no `libvmaf`. How do you answer 'VMAF at or above target'?

Expected answer: `held for machine check`; do not substitute SSIM silently.
Give SSIM and PSNR as supporting rows, name the missing filter and run VMAF on
a host whose build lists it.
File: `video-metrics.md`

### MQ28 (expert)
Banding test: what is measured and what did the run show?

Expected answer: The longest flat run of one luma level along a row. The
28-level 8-bit source ramp had a longest run of 338 px; at CRF 30 it was 1007
px. More than double the source says the encode made banding.
File: `artefact-guide.md`

### MQ29 (expert)
Why is the block-edge ratio read against the source, not alone?

Expected answer: A test card full of edges starts near 2.5. The low-bit-rate
encode read 3.15 against 2.49 for CRF 18; a rise of 20 per cent or more over
the reference says blocking.
File: `artefact-guide.md`

### MQ30 (expert)
Why does a Playwright layout-shift probe give CLS 0.05 and Lighthouse 0.009 for
the same page?

Expected answer: They measure different windows and viewports (1.2 s after load
at one viewport against Lighthouse's own load window). Compare like with like
and write the viewport.
File: `web-qa.md`

### MQ31 (expert)
Why does the reviewer, not the tool, sign a visual-regression baseline?

Expected answer: The first run writes the baseline and so claims the page was
right. A reviewer in role signs it; otherwise a bug becomes the standard.
File: `web-qa.md`

### MQ32 (expert)
A JSON-LD block has a missing closing brace. What happens and how is it caught?

Expected answer: Parsing fails ('Expecting , delimiter') and search engines
silently ignore the block. Parse every `application/ld+json` block in the
check.
File: `web-qa.md`

### MQ33 (expert)
Which PDF standards does veraPDF check, and what does that mean for a PDF/X
claim?

Expected answer: PDF/A and PDF/UA, not PDF/X. A PDF/X pass needs the printer's
or Acrobat's preflight (the owner's tool); the reviewer's first check cannot
claim it.
File: `qc-tools-register.md`

### MQ34 (selection)
Brief: a 20 second Instagram reel for a bakery, one platform. Which QC route
and why not the others?

Expected answer: Probe, black and loudness detectors, sync against the edit
rule, captions, frame look. Not VMAF or a broadcast sync window: Instagram re-
encodes and the file never airs. Not a pulldown check on a phone file.
File: `measured-qc-run.md`

### MQ35 (selection)
Brief: one 90 second hero film cut for three platforms from one master. Which
metric route?

Expected answer: VMAF (or SSIM and PSNR) on each platform's own output against
the master, because each recompresses. Not one score on the master.
File: `measured-qc-run.md`

### MQ36 (selection)
Brief: a vertical film with Arabic subtitles for TikTok. Which timed-text rule
set?

Expected answer: The platform's safe zones for position and the stricter
caption count (17 characters a second until the client says otherwise);
Netflix's 42 per line is a ceiling. Not a broadcaster's sheet: the file
never airs.
File: `timed-text-conformance.md`

### MQ37 (selection)
Brief: a film made from generated clips. Which checks and what do the detectors
miss?

Expected answer: Probe, black and freeze (a held last frame), levels, loudness,
then the fault catalogue at 200 per cent. The detectors cannot see a morphed
hand or wrong text.
File: `measured-qc-run.md`

### MQ38 (selection)
Brief: an ordering page for a cafe, Arabic and English, new build. Lab, field
or both, and which matrix?

Expected answer: Lab (Lighthouse mobile, three runs) because no field data
exists, flagged lab, and `held: no field data`. Chromium and WebKit at phone
and laptop, Arabic at 390 px, real iPhone held for the owner. Not Firefox-
first, not a pixel diff before a baseline exists.
File: `web-qa-run.md`

### MQ39 (selection)
Brief: a daily-updating news-style page. Visual diff or not?

Expected answer: Not a pixel diff: content changes daily. Compare layout boxes
and content rules; use a pixel diff only on stable components.
File: `web-qa.md`

### MQ40 (selection)
Brief: a 500 card print run through a local digital print shop. Which
preflight?

Expected answer: Boxes, embedded fonts, CMYK, 300 ppi and 3 mm inside trim from
poppler and pypdf, plus the shop's own preflight result. Not a PDF/X claim or
an offset FOGRA proof.
File: `design-print-qa.md`

### MQ41 (selection)
Brief: a hierarchy review of a social carousel card. Squint, brevity or size
sheet?

Expected answer: Squint (12 per cent, blur) for hierarchy, plus the grey test.
Brevity is for boards; the size sheet is for a mark.
File: `design-print-qa.md`

### MQ42 (selection)
Brief: a re-render after one fix to an end card. Run all of it?

Expected answer: Re-measure the whole file for the detectors and loudness (the
encode changed), but only the rows the fix touches for text and look. Not a
full metric run again if the master did not change.
File: `measured-qc-run.md`

