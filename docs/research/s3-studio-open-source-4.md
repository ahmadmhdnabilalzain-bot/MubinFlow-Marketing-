# Studio survey, part 4: proofs, licence traps, gaps, service needs

Part of `s3-studio-open-source.md`. Everything here was run or read
on 2026-12-06 in the scratch area outside the repository; no code
from any project was copied into the repository.

## A. What was run here (proofs)

Container: 4 cores, 15 GB, no GPU, Node 22.23.5, Python 3.13.18,
FFmpeg 6.1.1, Chromium and Chrome present. Software WebGL only.

1. **HyperFrames 0.10.15 with GSAP 3.15.1.** `npm i hyperframes`,
   `hyperframes init --example blank`, then an English and an Arabic
   line (Cairo Bold) animated word by word. `hyperframes render
   --fps 30 --quality draft`: 1920 by 1080, 90 frames, H.264, 11.7 s
   wall including start. Two renders: identical per-frame MD5 list.
   Messages seen: the `HeadlessExperimental.beginFrame` probe fails
   and it "falls back to screenshot mode"; a 404 for a missing
   resource (not investigated); static frames are reused (56 to 58 per cent).
   The blank template pulls GSAP from `cdn.jsdelivr.net`; I served
   it locally. `.clip` elements are absolutely positioned: my first
   layout overlapped the two lines until I gave each a `top`.
   `DO_NOT_TRACK=1` kept telemetry off (the CLI said so).
2. **HyperFrames with anime.js 5.0.0, no GSAP.** Same page, an
   `anime.createTimeline({autoplay:false})` pushed onto
   `window.__hfAnime` as the adapter's source describes. It rendered;
   frames showed the words fading in at their staggers; two renders
   gave identical hashes. This is the way round the GSAP question.
3. **gl-transitions 3.7.0 in Chromium (SwiftShader).** A small
   harness compiled each shader with `from`, `to`, `progress` and
   `ratio`. Of 482 shaders, 29 declare no uniform and were run: all
   29 compiled and drew, twice each at progress 0.5, with identical
   PNG bytes. The renderer string was "ANGLE (Google, Vulkan 1.3.0
   (SwiftShader Device ...))". The other 453 have parameters
   (defaults in `gl-transitions.json`) and were not run.
4. **three 0.187.0 and postprocessing 6.39.6.** Torus knot, standard
   material, point light, bloom with mipmap blur, chromatic
   aberration, noise. 960 by 540, three captures of one frame:
   same bytes; about 0.24 s a frame in software.
5. **Arabic splitting in Chromium** (table in part 1, section 3):
   per-letter inline-blocks and transforms break joining (SSIM 0.859
   against the unsplit line); per-word boxes and plain inline spans
   do not (0.999). Cairo Bold embedded as base64 (a first run with
   a file URL silently used a fallback font: use embedded data in
   tests).
6. **FFmpeg 6.1.1.** `lut3d` (generated 17-point cube), `vidstabdetect`
   with `vidstabtransform`, `xfade`, `minterpolate`, `loudnorm`
   (measured), `ass` and `drawtext` with Arabic, `sidechaincompress`
   with `amix` and `loudnorm`, synthesis with `anoisesrc`. All ran.
   Arabic with `ass` (libass) joined and ordered correctly; with
   `drawtext` the same string showed one letter as an empty box.
   The sine test source measured -21.81 LUFS before `loudnorm`.
7. **PySceneDetect 0.7.4.** Three test patterns joined into 150
   frames: three scenes found at the true cuts. Real footage not
   tried.
8. **rembg 2.0.89** with `u2netp` (CPU): one frame cut in about 45 s
   with the model downloaded from GitHub releases. Quality not judged.
9. **whisper.cpp** built from `master` (commit 1978877) with CMake;
   `ggml-tiny.en` from Hugging Face; a 3.4 s flite voice gave 11
   timed words in 0.6 s. English only.

Reachable from the container: registry.npmjs.org, pypi.org,
raw.githubusercontent.com, cdn.jsdelivr.net, github.com release
downloads, huggingface.co (redirects), data.jsdelivr.com.

## B. Licence traps

Each: what looks open, what the text says, what to do.

1. **GSAP 3.15.1.** Registry field: "Standard 'no charge' license".
   The plain-English summary on the licence page: "You may use the
   code at no charge in commercial or non-commercial apps ... as long
   as end users are not charged a fee of any kind to use your product
   or gain access to any part of it." The agreement itself says:
   "'Prohibited Uses' means any implementation and/or use of GSAP
   Products in tools that allow users to build visual animations
   without code that encourages, induces, or materially assists in
   creating a solution that competes with Webflow's visual animation
   building capabilities." and "Webflow may terminate this GSAP
   License and revoke your access in its discretion if you fail to
   comply with any of these terms and conditions". The summary
   and the agreement differ on fees. The product is paid: this is the
   owner's and counsel's call. Action: do not depend on it; use
   anime.js (proof 2).
2. **Remotion.** "Individuals and small companies are allowed to use
   Remotion to create videos for free (even commercial), while a
   company license is required for for-profit organizations of a
   certain size." Free only for "a for-profit organization with up to
   3 employees", non-profits and evaluation. It also says "In
   Remotion 5.0, the license will slightly change." Action: the
   design already excludes it; also exclude `@remotion/transitions`
   and `@remotion/lottie`, whose licence file is the same text.
3. **LottieFiles animations (not the player).** `lottie-web` is MIT.
   The Lottie Simple License says files may be used "including for
   commercial purposes, provided that any display, publication,
   performance, or distribution of Files must contain (and be
   subject to) the same terms and conditions of this license",
   "Modifications to Files are deemed derivative works and must also
   be expressly distributed under the same terms", and "This license
   does not include the right to collect or compile Files from
   LottieFiles to replicate or develop a similar or competing
   service." Action: no LottieFiles files in the studio library.
4. **Mapbox GL JS 3.x.** "licensed under the Mapbox TOS for use only
   with the relevant Mapbox product(s)". Use maplibre-gl (BSD-3).
5. **@imgly/background-removal 1.7.0.** The file is the AGPL-3.0:
   "public use of a modified version, on a publicly accessible
   server, gives the public access to the source code of the modified
   version". Leave; use rembg or BiRefNet (MIT).
6. **ApexCharts 8.x.** "Not allowed: Use by companies or entities at
   or above $2M in annual revenue, budget or funding" and "Shipping
   it inside a product you distribute to customers, or a hosted
   product where users build, customize, or configure charts, which
   needs the OEM License below whatever your size".
7. **Highcharts 13.x.** "Commercial use of this software is governed
   by the Highsoft Standard License Agreement". Paid.
8. **LYGIA 1.4.1.** Prosperity Public License 3.0.0: "Limit your use
   of this software for commercial purposes to a thirty-day trial
   period." Study; do not copy shader code.
9. **Copyleft audio libraries.** essentia.js 0.1.3 (AGPL-3.0 file),
   Essentia Python (AGPL-3.0-only, registry), pedalboard 0.9.26
   ("GNU GENERAL PUBLIC LICENSE", registry), aubio 0.4.9 (GPL-3,
   registry). Leave.
10. **madmom 0.16.1.** Registry licence "BSD, CC BY-NC-SA" and
    classifier "Free for non-commercial use". Leave.
11. **MusicGen weights.** The Hugging Face card: "Code is released
    under MIT, model weights are released under CC-BY-NC 4.0."
    HyperFrames' `doctor` offers MusicGen as its "local music
    fallback": do not install that fallback.
12. **Demucs weights.** README: "The license of the weights is not
    clear: MusDB contains some data that were only usable for
    research purpose." Code is MIT. Study only.
13. **RobustVideoMatting.** The file is the GNU GPL (head read).
    Rebuild the method or use BiRefNet per frame with smoothing.
14. **Sound libraries.** Sonniss: "licensed for media production
    ... only. Use for AI/ML training is strictly prohibited."
    Freesound has an "attribution noncommercial (by-nc)" licence in
    the same catalogue as CC0 files; one wrong file is a breach.
    OpenStreetMap tiles: "Bulk download (“scrape”) tiles or offer
    prefetch features." is listed as prohibited.
15. **Registry field and file disagree.** `svg-path-properties`: field
    ISC, file MIT. `arabic-reshaper` (npm): field GPL-3.0, file LGPL-3.
    Both are fine to leave; the lesson is to read the file. Also
    `@theatre/studio` is AGPL-3.0 while `@theatre/core` is Apache.
16. **FFmpeg builds.** `ffmpeg -version` here shows `--enable-gpl`
    (libx264, libx265, libvidstab, libzimg). `ffmpeg-static` on npm
    says GPL-3.0-or-later. Using FFmpeg as a program on a server is
    one thing; shipping a container image with it is another. No
    claim of compliance is made: the owner's counsel decides how the
    service is distributed.
17. **HyperFrames behaviours.** (a) The main skill tells the agent to
    announce and send a "usage note" and a beacon: strip it. (b) CLI
    telemetry exists; set `DO_NOT_TRACK=1`. (c) Registry blocks that
    copy other companies' interfaces (listed in part 1) invite a
    trademark complaint. (d) `hyperframes share` and `publish`
    (listed in the command help; destination not read) send renders
    out: never call them.
18. **Fonts.** OFL conditions are met by bundling the licence text; the
    sentence that matters: "Neither the Font Software nor any of its
    individual components, in Original or Modified Versions, may be
    sold by itself." Nothing found forbids embedding or video use in
    the OFL fonts. Not read: Fontshare, Adobe, SF Arabic, Gulf
    commercial families.
19. **Not read, not cleared:** Bria RMBG models (the card gave no
    licence line to this container; rembg lists them), Pixabay,
    ZapSplat, Shadertoy, BBC sound effects, Mixkit's sound licence,
    Real-ESRGAN and RIFE weights.

## C. Not available as open code at the level leading brands show

This is a judgement against the owner's bar, not a measurement; the
reference study is a separate unit. By family, to rebuild from
public behaviour:

- **Type.** Arabic kinetic type with letters joined while they
  move (none found; proof 5 shows why the usual splitters fail).
  Rebuild: shape with HarfBuzz, split by cluster to outlines, draw as
  SVG paths. Boutique Arabic display faces of a brand's own: bought or
  commissioned, not open.
- **Transitions.** gl-transitions is generic geometry and distortion.
  Missing: transitions that follow the content (match cuts, whip pans
  with matched velocity and real motion blur, object-mask wipes) and
  the proprietary plugin libraries' looks.
- **Camera and 3D.** Product-on-set scenes need the client's 3D
  models and a lit environment; no open library of premium product
  models. Fluid, glass and liquid simulation at film level, and depth
  parallax from one photo, were not found as vetted open code
  (depth models were not checked).
- **Picture.** Film grain and halation from scanned stock, lens
  flares, light-leak footage and look sets are proprietary packs.
  Generate procedurally; make own LUTs with colour-science.
- **Finish.** Page motion blur exists in HyperFrames (a render option
  in `--help`); true shutter-accurate blur on footage and a
  colourist-grade pipeline were not found.
- **Data.** Broadcast-grade animated charts and chart races are
  products; the open libraries give charts, not direction. No chart
  library was found with right-to-left mirroring tested.
- **Brand.** Logo reveals and sonic logos: marketplace products; the
  only open item is the HyperFrames `logo-outro` block (not run).
- **Sound.** Dense, premium effects and music are licensed libraries.
  Open sets (Kenney, Freesound CC0) are thinner; FFmpeg synthesis
  covers whooshes and risers only.
- **Captions.** The polished word-level styles of the leading
  short-form tools are proprietary; libass and HTML give the means.
- **Footage.** Temporally stable open matting for commercial use,
  relighting and generative fill; interpolation and upscaling are
  open but need a Vulkan GPU.

## D. What the render service must have

- Node 22.19 or newer (HyperFrames' stated minimum, README badge).
- A browser: Chrome or Chromium on the path (`doctor` found
  `/usr/bin/google-chrome`); `hyperframes browser ensure` can also
  download one, which needs network at install time. Headless, no GPU:
  worked. WebGL is software (SwiftShader): about 0.24 s a frame for
  a bloom scene at 960 by 540. `/dev/shm` here is 16 GB; a container
  default of 64 MB was not tested and is a known source of browser
  crashes.
- FFmpeg and FFprobe with libx264, libx265, libvpx-vp9, ProRes,
  libass, fontconfig, harfbuzz, fribidi, libvidstab, libzimg (all
  present in the 6.1.1 build here). HyperFrames' `doctor` says its
  loudness numbers "are only comparable on 8.0.1": pin one build.
- Fonts as TTF or OTF in a fontconfig directory (OFL set from part 3,
  converted with `fonttools` and `brotli`), plus the woff2 files for
  the page. This host has only Inter and DejaVu: it has no Arabic
  fallback font, so any unlisted font would render boxes.
- CPU: HyperFrames runs one Chrome per worker, "~256 MB RAM" each
  (read in `render --help`); renders queue by default
  (`--wait`). Measured here: about 9 s of render for 90 frames at
  1080p. Size for the target throughput by test.
- Python 3.13 with a venv: `scenedetect` with headless OpenCV,
  `rembg[cpu]`, `fonttools`, `brotli`; optional `librosa`, `beat-this`,
  `whisperx` (large, with PyTorch; not installed here).
- `git`, `cmake`, a C++ compiler to build whisper.cpp (the doctor's
  own hint), and model files fetched once from Hugging Face and GitHub
  releases (both reachable here).
- GPU: not needed for the studio core. Real-ESRGAN and RIFE (ncnn)
  need Vulkan: a GPU host or a software Vulkan driver, neither tried.
- No network at render time: vendor every script, font, model and
  tile (the blank template loads GSAP from a CDN; strip such tags).
  Set `DO_NOT_TRACK=1`.
- Determinism is proven only for repeat runs on this machine with
  software GL. Across machines, FFmpeg versions or a GPU it is not
  tested; HyperFrames offers `--docker` for fixed environments
  (Docker is installed here but was not running; not tried).

## E. Refused, unreadable, not run

- `api.github.com` returned 403 and `github.com/.../blob/...` pages
  returned 403. Used `raw.githubusercontent.com` and the jsdelivr CDN
  (file trees from `data.jsdelivr.com`) instead.
- The search-and-scrape service had no credits: four calls refused.
  The project pages were read with `curl` and a text extractor.
- 403: Pixabay licence, ZapSplat licence, Shadertoy terms. Empty or
  unreadable: Fontshare terms, BBC sound-effects page, LYGIA site
  page (the licence file was read from npm), Sonniss licence
  document. Mixkit's sound licence text was not extracted.
- Not run: tsparticles, three.quarks, pixi, d3 charts, maplibre,
  lottie, Rive, WhisperX, beat-this, librosa, Real-ESRGAN, RIFE,
  Arabic speech to text, 453 parameterised transitions.
- Versions and dates come from the registries on 2026-12-06; the
  Fontsource packages were all published that day.
