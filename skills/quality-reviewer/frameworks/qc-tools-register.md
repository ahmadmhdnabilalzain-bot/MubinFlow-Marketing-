# QC tools register: what is free, what it reads, what it cannot

Read before you name a tool in a verdict or ask for one. Nothing here is
vendored in the repository; each tool is installed or called where it
runs. Rule (`CLAUDE.md`, 4gw): a pack depends on none of them; the reviewer
writes the number and the command, and says `held for machine check` when
the tool is missing. Verified: 2026-12-13. Licence column: [run here]
means read from the installed package's own metadata today; [recalled]
means from memory of the project's page and must be confirmed before a
client delivery that ships the tool.

Verdicts: **Use** (free, runs here or on any host), **Study only** (read
the method, do not run), **Needs the owner** (paid or needs a person's
sign-in), **Reject**.

## Film

- **FFmpeg and ffprobe 6.1.1.** Use. LGPL or GPL by build [recalled].
  Filters run: `blackdetect`, `freezedetect`, `idet`, `signalstats`,
  `ssim`, `psnr`, `silencedetect`, `ebur128`, `astats`, `bandpass`
  [run here] ([measured QC](measured-qc.md)). Absent in this build:
  `libvmaf`. Cannot: judge content.
- **libvmaf (Netflix).** Use where the host build lists it. BSD-2-Clause
  with patent grant [recalled]. Gives VMAF 0 to 100 [S6803]; the
  default model assumes 1080p at three screen heights [S6802]. Not run here
  ([video metrics](video-metrics.md)).
- **MediaInfo.** Use. BSD-2-Clause [recalled]. A second reader of
  container facts with a JSON view [S6822]; not installed here, so the
  script reads ffprobe.
- **PySceneDetect.** Use. BSD-3-Clause [recalled]. `scenedetect -i
  video.mp4 detect-content list-scenes`; content detector threshold 27 by
  default [S6820]. FFmpeg's own `scdet` filter (threshold 10, good values
  8 to 14) is the dependency-free alternative [S6800]. Use either to list
  cuts and compare with the cut sheet; neither knows what a cut was
  meant to be. Not run here.
- **OpenCV.** Study only for QC: frame statistics and optical flow for
  stutter; heavier than the FFmpeg filters for the same row [judgment].
- **Netflix Photon.** Study only unless an IMF delivery is ordered. Java
  validation of an Interoperable Master Package (SMPTE ST 2067) [S6821].
  A UAE social agency rarely delivers IMF; do not install for a social
  film.
- **Baton, Vidchecker (Telestream) and similar QC suites.** Needs the
  owner (paid). Not required while the measured rows run in code.

## Web and design

- **Lighthouse 13.8.0.** Use. Apache-2.0 [run here]. Lab performance,
  accessibility, best-practice and SEO categories [S6814]. Ran against a
  local page with the Playwright Chromium and `--no-sandbox`.
- **axe-core 4.14.1.** Use. MPL-2.0 [run here]. Rule engine behind many
  tools; tags by WCAG level [S6815].
- **pa11y.** Use. Runs HTML_CodeSniffer or axe [S6816]; LGPL-3.0
  [recalled]. Not run here; axe was run directly.
- **Playwright 1.63.** Use. Apache-2.0 [run here]. Browser automation,
  screenshots and `toHaveScreenshot` [S6817] [S6818]. Chromium installed
  here; Firefox and WebKit are not.
- **ImageMagick 6.9.12 `compare`.** Use. The ImageMagick licence
  [recalled]. AE and RMSE metrics work; SSIM does not exist in version 6
  [run here].
- **pixelmatch.** Use. ISC [run here]. Pixel diff with an
  anti-aliasing filter [S6819].
- **poppler (`pdfinfo`, `pdffonts`, `pdfimages`) and pypdf.** Use. The
  first is GPL [recalled]; pypdf BSD-3-Clause [run here]. Preflight facts
  from a PDF ([design and print QA](design-print-qa.md)).
- **veraPDF.** Use for PDF/A and PDF/UA only [S6823]; GPL-3 or MPL-2
  dual [S6823]. Not for PDF/X.
- **Acrobat preflight, Enfocus PitStop, a device farm, a hosted visual
  service.** Needs the owner. The reviewer names the row and holds it.

## Choosing a tool

- The question is "is the file well formed": ffprobe and the script, then
  MediaInfo if they disagree.
- "Did the encode hurt": VMAF where present, else SSIM with a frame grab.
- "What are the cuts": `scdet` first (no install), PySceneDetect when the
  detector needs tuning on a long film.
- "Does the page work": Lighthouse for the lab row, axe for the
  accessibility rows, Playwright for the matrix and the shift.
- "What changed": a screenshot diff against a signed baseline.
- "Will the printer accept it": poppler and pypdf first; the printer's own
  preflight decides.

A tool is a thermometer. If the number surprises you, run it on a control
file with a known answer before you doubt the film
([video metrics](video-metrics.md) section 4).
