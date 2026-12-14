# Measured QC: index

Unit H1 (U-measured-qc). Read this to find the file for a measured row of
a film, a page, a text track or a print file. The eye pass always comes
first; a clean number never raises a level. Verified: 2026-12-13.

## Frameworks

- [Measured film QC](frameworks/measured-qc.md): ffprobe and MediaInfo,
  frame rate, field order, pulldown, black and freeze, levels and tags,
  sync windows, loudness, silence, noise, hum.
- [Video metrics](frameworks/video-metrics.md): VMAF, SSIM and PSNR, the
  fair-comparison rules, the traps; VMAF documented, not run here.
- [Artefact guide](frameworks/artefact-guide.md): blocking, banding,
  ringing, moire, chroma bleed, combing, flicker; test patterns and
  measures.
- [Timed text conformance](frameworks/timed-text-conformance.md):
  Netflix and BBC limits, a ten-line reader, conversion traps.
- [Web QA](frameworks/web-qa.md): Core Web Vitals, Lighthouse, the
  browser matrix, visual regression, accessibility run, links and
  structured data.
- [Design and print QA](frameworks/design-print-qa.md): type rows, layout
  rows, squint test, PDF preflight, glance test.
- [QC tools register](frameworks/qc-tools-register.md): each free tool,
  its licence, what it reads, and whether it ran here.

## Playbooks

- [Measured QC run](playbooks/measured-qc-run.md): film, brief to
  hand-in, gate, two worked examples.
- [Web QA run](playbooks/web-qa-run.md): page, brief to hand-in, gate,
  a worked example.

## Script

- [probe-report.mjs](scripts/probe-report.mjs) with its test: reads
  ffprobe JSON and checks it against a delivery spec.

## Questions

- `evals/quality-reviewer/measured-qc-questions.md` and
  `measured-qc-questions-2.md`: 42 questions with keys, 12 expert, 9
  selection.

## What this unit did not close

- VMAF was not run: the host's FFmpeg lists no `libvmaf`.
- Firefox and WebKit matrix cells were not run: only Chromium is
  installed.
- EBU-TT-D and IMSC rules were not read (the pages did not render); the
  Netflix and BBC rules were.
- The BT.1359 detectability figures and the FOGRA39 page were not read;
  both are marked unverified where used.
