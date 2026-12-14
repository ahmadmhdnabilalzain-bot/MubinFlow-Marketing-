# QC tools register: what is free, what it reads, what it cannot

Read before you name a tool in a verdict or ask for one. Nothing here is
vendored in the repository; each tool is installed or called where it
runs. Rule (`CLAUDE.md`, 4gw): a pack depends on none of them; the reviewer
writes the number and the command, and says `held for machine check` when
the tool is missing. Verified: 2026-12-14. Licence column: [run here]
means read from the installed package's own metadata; [read] means
read today from the project's own licence file or page [S18616][S18617];
[recalled] means from memory and must be confirmed before a client
delivery that ships the tool.

Verdicts: **Use** (free, runs here or on any host), **Study only** (read
the method, do not run), **Paid** (paid or needs a person's sign-in; the
managing-director agent settles), **Reject**.

## Film

- **FFmpeg and ffprobe 6.1.1.** Use. LGPL 2.1 or later, GPL where GPL parts are
  built in
  [read, S18615]; the latest stable is 9.1 (2026-11-20) [S18614].
  Filters run: `blackdetect`, `freezedetect`, `idet`, `signalstats`,
  `ssim`, `psnr`, `silencedetect`, `ebur128`, `astats`, `bandpass`
  [run here] ([measured QC](measured-qc.md)). Absent in this build:
  `libvmaf`. Cannot: judge content.
- **libvmaf (Netflix).** Use where the host build lists it. BSD-2-Clause-Patent
  [read, S18616]. Gives VMAF 0 to 100 [S6803]; the
  default model assumes 1080p at three screen heights [S6802]. Not run here
  ([video metrics](video-metrics.md)).
- **MediaInfo.** Use. BSD-style [read, S18616]. A second reader of
  container facts with a JSON view [S6822]; not installed here, so the
  script reads ffprobe.
- **PySceneDetect.** Use. BSD-3-Clause [read, S18616]. `scenedetect -i
  video.mp4 detect-content list-scenes`; content detector threshold 27 by
  default [S6820]. FFmpeg's own `scdet` filter (threshold 10, good values
  8 to 14) is the dependency-free alternative [S6800]. Use either to list
  cuts and compare with the cut sheet; neither knows what a cut was
  meant to be. Not run here.
- **OpenCV.** Study only for QC: frame statistics and optical flow for
  stutter; heavier than the FFmpeg filters for the same row [judgment].
- **Netflix Photon.** Study only unless an IMF delivery is ordered. Apache-2.0
  [read, S18616]. Java
  validation of an Interoperable Master Package (SMPTE ST 2067) [S6821].
  A UAE social agency rarely delivers IMF; do not install for a social
  film.
- **Baton, Vidchecker (Telestream) and similar QC suites.** Needs the
  owner (paid). Not required while the measured rows run in code.

## Web and design

- **Lighthouse 13.8.0.** Use. Apache-2.0 [run here, read S18617]. Lab
  performance,
  accessibility, best-practice and SEO categories [S6814]. Ran against a
  local page with the Playwright Chromium and `--no-sandbox`.
- **axe-core 4.14.1.** Use. MPL-2.0 [run here, read S18617]. Rule engine behind
  many
  tools; tags by WCAG level [S6815].
- **pa11y.** Use. Runs HTML_CodeSniffer or axe [S6816]; LGPL-3.0
  [read, S18616; npm 10.0.0, S18617]. Not run here; axe was run directly.
- **Playwright 1.63.** Use. Apache-2.0 [run here]; the registry's
  latest is 1.66.0 [S18617]. Browser automation,
  screenshots and `toHaveScreenshot` [S6817] [S6818]. Chromium installed
  here; Firefox and WebKit are not.
- **ImageMagick 6.9.12 `compare`.** Use. The ImageMagick licence
  [page read, S18616]. AE and RMSE metrics work; SSIM does not exist in version
  6
  [run here].
- **pixelmatch.** Use. ISC [run here, read S18616]. Pixel diff with an
  anti-aliasing filter [S6819].
- **poppler (`pdfinfo`, `pdffonts`, `pdfimages`) and pypdf.** Use. The
  first is GPL [recalled; not read today]; pypdf BSD-3-Clause [run here].
  Preflight facts
  from a PDF ([design and print QA](design-print-qa.md)).
- **veraPDF.** Use for PDF/A and PDF/UA only [S6823]; GPL-3 licence file read
  [S18616]; the MPL-2 dual
  option is from [S6823]. Not for PDF/X.
- **Acrobat preflight, Enfocus PitStop, a device farm, a hosted visual
  service.** The managing-director agent settles. The reviewer names the row
  and holds it.

## Traps

- A version printed by the host is the build's, not the project's
  latest: FFmpeg here is 6.1.1 while 9.1 is current [S18614]. Filter
  options can differ; read `ffmpeg -h filter=<name>` before using an
  option from a page.
- Copyleft: an FFmpeg build with GPL parts makes the whole build GPL
  [S18615]. Shipping a binary to a client is a licence act; name the
  build [judgment].
- `libvmaf` absent from the build is "not run", never "passed".
- A paid suite named in a verdict is `held for machine check`, not a
  claim that it ran.

## Choosing a tool by what you can install

- A free tool the host already has: use it and say so.
- A free tool the host lacks and the row is critical: ask the host once;
  if refused, `held for machine check`.
- A paid suite: the managing-director agent settles under the standing
  rules; the reviewer names the row and holds it.
- A licence that is [recalled]: confirm it before any client delivery
  that ships the tool.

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
