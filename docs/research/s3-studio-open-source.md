# Studio survey: open code to build into the product

Scout report for the studio (`docs/superpowers/specs/2026-12-06-
studio-design.md`), on the owner's direction 30 (`LEDGER.md` 4ad):
what can be installed from public code is installed into the product.
Read, run and written on 2026-12-06. No code from any project was
copied into the repository. No claim of compliance, certification or
regulator acceptance is made for any licence or build.

## Files

- `s3-studio-open-source-1.md`: render core and timelines, easing,
  type and Arabic splitting, transitions, WebGL and 3D, particles,
  SVG (sections 1 to 6).
- `s3-studio-open-source-2.md`: charts, maps, players and their
  libraries, video-as-code frameworks, footage tooling
  (sections 7 to 11).
- `s3-studio-open-source-3.md`: captions, audio, sound libraries,
  fonts, agent skills (sections 12 to 16).
- `s3-studio-open-source-4.md`: what was run (nine proofs), the licence
  traps with the sentence of each, what is not available as open
  code, what the render service needs, what was refused.

Every table row carries: version and month of the latest release
(registry), licence as read from the licence file (matched on its
text, quoted where it matters; `*` = registry field only), unpacked
size, headless and deterministic (HL), Arabic and right to left (AR),
and a verdict. Each HL and AR cell ends in `R` run here, `P` read on
the project's page, `N` not checked.
Verdicts: `B` build in, `S` study only, `L` leave.

## Summary

1. **The renderer is HyperFrames 0.10.15 (Apache-2.0)** and it works
   here: headless, no GPU, a 90-frame 1080p Arabic and Latin
   composition in 11.7 s, identical frames on two runs. It seeks
   GSAP, anime.js, CSS, Lottie, three.js and Web Animations.
2. **GSAP is not open code.** Its "no charge" licence says free "as
   long as end users are not charged a fee of any kind", and the
   product is paid. HyperFrames defaults to it. **anime.js 5.0.0
   (MIT) rendered through HyperFrames with identical frames**: the
   studio can avoid GSAP. The decision on GSAP is the owner's.
3. **Transitions: gl-transitions 3.7.0**, 482 shaders, every file
   header MIT (two BSD). 29 run here on software WebGL, byte-identical.
4. **3D and finish: three 0.187.0 with postprocessing 6.39.6** (bloom,
   chromatic aberration, noise, LUT, depth of field, glitch) ran in
   software WebGL, identical bytes, 0.24 s a frame.
5. **Arabic is the weak point of the ecosystem.** Splitting text into
   one box per letter breaks joining (run here: SSIM 0.859 against
   the unsplit line); per word or plain inline spans do not. No
   project found documents Arabic or right-to-left motion (the
   HyperFrames skills have none). FFmpeg `drawtext` lost one letter;
   libass (`ass`) was right. The studio must own the Arabic rules.
6. **Captions:** whisper.cpp built and timed English words here;
   Arabic speech to text was not tested.
7. **Fonts:** 40 OFL families (22 Arabic, 18 Latin) as pinned npm
   packages; only Cairo Bold was seen rendered.
8. **Sound:** loudness, ducking and synthesised effects are pure
   FFmpeg (run here). Open sound libraries are thin and several have
   traps (part 4, B14).
9. **Footage:** PySceneDetect and rembg ran; vidstab ran. Upscaling and
   frame interpolation need Vulkan, which this container lacks.
10. Counts below; shortlist next; traps in part 4 section B.

## Counts by verdict

176 table rows (a few rows hold two packages, and `hyperframes`,
FFmpeg filters appear in more than one family): **47 build in,
29 study only, 100 leave.** Fonts (40 families, section 15) are not
counted: all `B` as one bundled set. Most `L` rows are "overlaps a
pick, or not needed", not "bad": no judgement of quality was made
beyond what is noted in each part.

## Shortlist to build in, by family

Pin the exact versions; all licences read from files except those
marked `*` (registry field only).

- **Render core.** `hyperframes`, `@hyperframes/core`,
  `@hyperframes/producer`, all 0.10.15 (Apache-2.0). Rendered here,
  identical frames, seeks six timeline kinds.
- **Timeline.** `animejs` 5.0.0 (MIT). Rendered through HyperFrames
  with no GSAP.
- **Type.** `@fontsource/cairo`, `ibm-plex-sans-arabic`, `inter`, all
  5.3.1 (OFL-1.1). Arabic and Latin display faces, licence files read.
- **Transitions.** `gl-transitions` 3.7.0 (MIT). 482 shaders, per-file
  headers read, 29 run.
- **Camera and 3D.** `three` 0.187.0 (MIT). Rendered in software WebGL.
- **Finish.** `postprocessing` 6.39.6 (Zlib), and FFmpeg `lut3d`.
  Bloom, aberration, noise and a LUT ran.
- **Data.** `d3` 7.9.2, `d3-geo` 3.1.2, `topojson-client` 3.1.0,
  `world-atlas` 2.0.2, `maplibre-gl` 6.21.0. Pure SVG charts and maps;
  tiles self-hosted. Not run.
- **Brand.** `lottie-web` 5.13.0 (player only), `svgo` 4.1.0,
  `flubber` 0.4.2. Seekable player; the studio's own animations only.
- **Sound.** FFmpeg filters, `beat-this` 1.1.0, `librosa` 1.0.1, the
  Kenney CC0 sets. Loudness and ducking ran; the rest read only.
- **Captions.** `whisper.cpp` v1.9.6 with MIT weights, libass through
  FFmpeg, `pysubs2` 1.9.1*. English word timings and Arabic burn-in
  ran.
- **Footage.** `scenedetect` 0.7.4, `rembg` 2.0.89, BiRefNet,
  FFmpeg vidstab; Real-ESRGAN and `rife-ncnn-vulkan` need Vulkan
  (not run).

The same ten lines, for the report: render core `hyperframes`
0.10.15; timeline `animejs` 5.0.0; type `@fontsource/*` 5.3.1;
transitions `gl-transitions` 3.7.0; 3D `three` 0.187.0; finish
`postprocessing` 6.39.6; data `d3` 7.9.2 with `maplibre-gl` 6.21.0;
brand `lottie-web` 5.13.0; sound FFmpeg with `beat-this` 1.1.0;
captions `whisper.cpp` v1.9.6 with libass; footage `scenedetect`
0.7.4 and `rembg` 2.0.89.

## Licence traps (sentences in part 4, section B)

1. GSAP: free only if "end users are not charged a fee of any kind".
2. Remotion: "a company license is required for for-profit
   organizations of a certain size".
3. LottieFiles animations: share-alike, and no building a competing
   library; the player is MIT, the files are not.
4. Mapbox GL JS: "for use only with the relevant Mapbox product(s)".
5. `@imgly/background-removal`: AGPL-3.0.
6. ApexCharts: refused at $2M or above; Highcharts: paid.
7. LYGIA shaders: 30-day commercial trial.
8. Copyleft audio code (essentia.js, pedalboard, aubio); madmom is
   non-commercial; MusicGen weights are CC-BY-NC (HyperFrames' doctor
   offers it as a fallback); Demucs weights "not clear".
9. RobustVideoMatting: GPL-3.0.
10. Sonniss: no AI/ML training; Freesound mixes CC0 with by-nc;
    OpenStreetMap tiles: no bulk download.
11. HyperFrames: a usage beacon in its skill, CLI telemetry, blocks
    that copy other companies' interfaces.
12. FFmpeg in apt is a GPL build.
13. Registry field and file disagree for two packages: read the file.

## Not available as open code

Part 4, section C, by family: Arabic kinetic type with joined letters;
content-following transitions; product 3D and liquid simulation;
scanned grain, flares and look packs; broadcast-grade data
animation with right-to-left; logo and sonic reveals; dense premium
sound; polished caption styles; stable commercial-safe video matting.
These are rebuilt from public behaviour.

## Render service needs (part 4, section D)

Node 22.19 or newer; Chrome or Chromium, headless, no GPU needed
(software WebGL works); FFmpeg with libx264, libass, fribidi,
harfbuzz, vidstab, pinned to one build; fonts as TTF or OTF in
fontconfig (this host has no Arabic fallback); Python 3.13 venv for
scenedetect, rembg, fonttools; git, cmake and a compiler for
whisper.cpp; Vulkan only for upscaling and interpolation; no network
at render time; `DO_NOT_TRACK=1`.

## Refused or could not be checked

`api.github.com` and github.com page views returned 403 (raw files
and the CDN worked); the search service had no credits; Pixabay,
ZapSplat and Shadertoy returned 403; Fontshare, BBC, Mixkit sound
terms, Sonniss's licence document and the Bria model card were not
readable. Arabic speech to text, Vulkan tools, and 453 parameterised
transitions were not run. Full list: part 4, section E.

## Risks

- HyperFrames is one company's project: releases are near daily, its
  frame-adapter interface says "experimental v0 API", and it ships
  telemetry. Pin, vendor, and keep a direct playwright capture as the
  fallback the design already names.
- Determinism was proven on one machine with software WebGL and
  FFmpeg 6.1.1; HyperFrames says its loudness numbers match only on
  FFmpeg 8.0.1.
- The GSAP decision touches the default template and skills of the
  chosen renderer; anime.js avoids it but its adapter text names v4
  (v5.0.0 worked here).
- Arabic quality is unproven beyond one font and one splitting test;
  Arabic speech timings are untested.
- Licences change (GSAP's changed owner and terms; Remotion says its
  terms change at 5.0). Re-read at each version bump.
- Weights and sound sets carry their own licences: record the licence
  with every file.
