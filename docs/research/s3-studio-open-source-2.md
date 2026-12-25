# Studio survey, part 2: data, maps, brand, frameworks, footage

Since ruled: Remotion and GSAP are not used, their MIT packages too. No
generation upscaler (such as Real-ESRGAN) is used on film.

Part of `s3-studio-open-source.md`. Legend as in part 1 (Ver, Date,
Lic, KB, HL, AR, V). Python and system tools: KB is `-`.

## 7. Charts and data animation

| Name | Ver | Date | Lic | KB | HL | AR | V |
|---|---|---|---|---|---|---|---|
| d3 | 7.9.2 | 26-11 | ISC | 861 | ?N | -N | B |
| @observablehq/plot | 0.6.19 | 26-11 | ISC | 1700 | ?N | ?N | L |
| vega | 6.4.0 | 26-08 | BSD-3 | 3640 | ?N | ?N | L |
| vega-lite | 6.5.0 | 26-10 | BSD-3 | 5801 | ?N | ?N | L |
| echarts | 6.1.0 | 26-05 | Apache | 58884 | ?N | ?N | L |
| chart.js | 4.6.2 | 26-11 | MIT | 6070 | ?N | ?N | L |
| plotly.js | 4.3.1 | 26-11 | MIT | 95652 | ?N | ?N | L |
| apexcharts | 8.10.0 | 26-11 | Community | 29944 | ?N | ?N | S |
| highcharts | 13.1.1 | 26-09 | Highsoft | 71031 | ?N | ?N | S |
| countup.js | 2.10.1 | 26-07 | MIT | 1236 | ?N | -N | L |
| @number-flow/react | 0.6.2 | 26-07 | MIT | 24 | ?N | ?N | L |
| manim (Python) | 0.22.1 | 26-10 | MIT* | - | ?N | ?N | S |

Notes.

- d3 (scales, shapes, interpolators, layouts) draws SVG that the
  studio can drive frame by frame: charts become pure functions of
  data and time. ISC licence read. Not run here. HyperFrames ships
  `data-chart`, `flowchart` and `nyt-graph` blocks and a
  `data-in-motion.md` guide (listing read): study them.
- Chart libraries with built-in animation (echarts, chart.js,
  plotly.js, vega) animate by their own clocks and are awkward to
  seek; leave them unless a seek hook is proved. Not checked.
- apexcharts and highcharts: licence traps (part 4, traps 6 and 7).
- Arabic in charts (numerals, right-to-left axes, mirrored layouts)
  is the studio's own work in either case; no library was tested.
  Numerals: decide Western or Eastern Arabic digits per brand.
- manim: maths animation in Python with its own renderer; not a fit
  for brand work; the licence field says MIT, file not read.

## 8. Maps and geographic animation

| Name | Ver | Date | Lic | KB | HL | AR | V |
|---|---|---|---|---|---|---|---|
| maplibre-gl | 6.21.0 | 26-12 | BSD-3 | 29629 | ?N | ?N | B |
| d3-geo | 3.1.2 | 26-11 | ISC | 249 | ?N | -N | B |
| topojson-client | 3.1.0 | 19-11 | ISC | 66 | ?N | -N | B |
| world-atlas | 2.0.2 | 19-09 | ISC | 8027 | -N | -N | B |
| three-globe | 2.45.7 | 26-11 | MIT | 25588 | ?N | -N | L |
| globe.gl | 2.46.2 | 26-08 | MIT | 38699 | ?N | -N | L |
| deck.gl | 9.4.2 | 26-11 | MIT | 6390 | ?N | -N | L |
| cesium | 1.148.1 | 26-12 | Apache | 79245 | ?N | -N | L |
| ol | 10.11.0 | 26-10 | BSD-2 | 12530 | ?N | -N | L |
| leaflet | 1.9.4 | 23-05 | BSD-2 | 3652 | ?N | -N | L |
| mapbox-gl | 3.36.1 | 26-12 | Mapbox | 66967 | -N | -N | S |
| Natural Earth data | - | - | public domain | - | -N | -N | B |
| OSM raster tiles | - | - | see notes | - | -N | -N | S |

Notes.

- Path drawn on a flat map or a globe: d3-geo with topojson and
  `world-atlas` (country outlines, ISC) as pure SVG gives full
  control and no tile service. Natural Earth terms page read:
  "All versions of Natural Earth raster + vector map data found on
  this website are in the public domain." The source of
  `world-atlas` (it is ISC) was not checked: confirm before use.
- Street-level maps need vector tiles and a style: maplibre-gl is
  the open renderer (BSD-3 file read). Tiles must be self-hosted or
  from a provider whose terms allow video use; none was verified.
- Trap: the OpenStreetMap tile server policy (read) lists as
  prohibited "Bulk download (“scrape”) tiles or offer prefetch
  features." and warns "heavy or inappropriate use ... We may block
  access, without notice". A render farm is heavy use.
- Mapbox GL JS since 2.0 is not open (trap 4).
- Arabic place names: the label font and the language of the tiles
  matter (Natural Earth carries names in 20-odd languages, read);
  no map was rendered here.

## 9. Ready-made animation players and their libraries

| Name | Ver | Date | Lic | KB | HL | AR | V |
|---|---|---|---|---|---|---|---|
| lottie-web | 5.13.0 | 25-05 | MIT | 24820 | yP | -N | B |
| @lottiefiles/dotlottie-web | 0.83.2 | 26-11 | MIT | 7170 | ?N | -N | L |
| @rive-app/canvas | 2.57.1 | 26-12 | MIT* | 6543 | ?N | -N | L |
| @rive-app/webgl2 | 2.57.1 | 26-12 | MIT* | 7000 | ?N | -N | L |
| LottieFiles animations | - | - | Lottie Simple | - | -N | -N | S |
| @remotion/lottie | 4.0.548 | 26-11 | Remotion | 26 | ?N | -N | S |

Notes.

- lottie-web: HyperFrames has a Lottie adapter (listing read) and a
  `lottieReadiness` check, so seeking is supported. MIT file read.
  The animations are a different matter: the LottieFiles licence
  (trap 3) is share-alike and forbids building a competing library.
  Build-in means the player, with animations the studio makes itself
  or buys under a licence read for this use.
- Rive: runtimes are MIT by the registry field; `.riv` files from the
  public community marketplace have their own licences, not read.
- Icon-animation services (Lordicon, IconScout) were not read.

## 10. Video-as-code frameworks, galleries, registries

| Name | Ver | Date | Lic | KB | HL | AR | V |
|---|---|---|---|---|---|---|---|
| hyperframes | 0.10.15 | 26-12 | Apache | 27067 | yR | okR | B |
| @revideo/core | 0.11.0 | 26-07 | MIT | 715 | ?N | ?N | S |
| @motion-canvas/core | 3.17.2 | 24-12 | MIT | 845 | ?N | ?N | S |
| remotion | 4.0.548 | 26-11 | Remotion | 2155 | ?N | ?N | S |
| editly | 0.14.2 | 22-12 | MIT | 172 | ?N | ?N | L |
| ffcreator | 7.5.8 | 24-07 | MIT | 328 | ?N | ?N | L |
| @diffusionstudio/core | 4.0.3 | 25-11 | MPL-2.0* | 608 | ?N | ?N | L |
| mediabunny | 1.66.5 | 26-11 | MPL-2.0 | 11652 | ?N | -N | L |
| etro | 0.14.1 | 26-08 | GPL-3.0* | 547 | ?N | ?N | L |
| timecut / timesnap | 0.3.3 | 22-04 | BSD-3 | 49 | ?N | ?N | L |
| puppeteer-capture | 1.70.0 | 26-11 | MIT | 72 | ?N | ?N | L |
| canvas-record | 6.0.1 | 26-11 | MIT | 211 | ?N | ?N | L |
| playwright | 1.65.2 | 26-12 | Apache | 4945 | yR | okR | B |

Notes.

- The studio design already names HyperFrames first and a direct
  frame capture as fallback. The fallback is playwright with a seek
  function per frame (run here: parts 1 and 4 drove Chromium
  from playwright 1.65 at fixed times with identical bytes).
- Revideo and Motion Canvas are TypeScript, generator-based scene
  code with their own runtimes (MIT files read). They are useful to
  study for component structure; the composition-as-data design
  does not need them. Motion Canvas' last release is 24-12.
- Remotion: custom licence (trap 2). Its component registry and
  templates were not read; skills repository
  `remotion-dev/skills` has no LICENSE file at its root (404 on
  `LICENSE` and `LICENSE.md`): treat as all rights reserved.
  Mixed packages: `@remotion/paths`, `shapes`, `noise`, `captions`,
  `media-utils`, `layout-utils`, `motion-blur`, `three` say MIT;
  `@remotion/transitions` and `@remotion/lottie` say "SEE LICENSE IN
  LICENSE.md" and the file is the Remotion licence (compared).
- HyperFrames repository (tree read through the CDN listing):
  52 registry blocks, 4 components (`grain-overlay`,
  `grid-pixelate-wipe`, `shimmer-sweep`, `texture-mask-text`),
  8 examples (`kinetic-type`, `swiss-grid`, `warm-grain`, ...), 13
  skills, a player package, a studio app package, a CLI. A
  desktop app and paid tiers exist beside it; none is needed.
- editly, ffcreator, timecut: last releases 22-12, 24-07, 22-04;
  older than the Chrome capture they depend on. Leave.
- etro is GPL-3.0 by the registry field (file not read).

## 11. Footage tooling from a command line

| Name | Ver | Date | Lic | KB | HL | AR | V |
|---|---|---|---|---|---|---|---|
| ffmpeg (system) | 6.1.1 | 24-01 | GPL build | - | yR | okR | B |
| scenedetect | 0.7.4 | 26-12 | BSD-3 | - | yR | -N | B |
| vidstab (in ffmpeg) | - | - | GPL | - | yR | -N | B |
| rembg | 2.0.89 | 26-12 | MIT | - | yR | -N | B |
| BiRefNet | main | - | MIT | - | ?N | -N | B |
| MODNet | master | - | Apache | - | ?N | -N | L |
| SAM 2 | main | - | Apache | - | ?N | -N | L |
| transparent-background | 1.3.4 | 25-05 | MIT | - | ?N | -N | L |
| RobustVideoMatting | master | - | GPL-3 | - | ?N | -N | S |
| @imgly/background-removal | 1.7.0 | 25-07 | AGPL-3 | 1088 | ?N | -N | L |
| Real-ESRGAN | master | - | BSD-3 | - | ?N | -N | B |
| rife-ncnn-vulkan | master | - | MIT | - | ?N | -N | B |
| Practical-RIFE | main | - | MIT | - | ?N | -N | L |
| ffmpeg minterpolate | 6.1.1 | - | GPL build | - | yR | -N | L |
| colour-science | 0.4.7 | 25-12 | BSD-3 | - | ?N | -N | B |
| OpenColorIO | main | - | BSD-3 | - | ?N | -N | L |
| color-matcher | 0.6.0 | 25-03 | GPL-3* | - | ?N | -N | S |
| opencv-python-headless | 5.1.0.95 | 26-11 | Apache* | - | ?N | -N | L |
| kornia | 0.9.2 | 26-11 | Apache* | - | ?N | -N | L |

Notes.

- FFmpeg 6.1.1 (Ubuntu 24.04 build, `--enable-gpl`): ran `lut3d`,
  `vidstabdetect` with `vidstabtransform`, `xfade`, `minterpolate`,
  `loudnorm`, `ass`, `drawtext` (part 4, proof 6). Filters present
  but not run: `haldclut`, `libplacebo`, `zscale`, `tonemap`,
  `colorbalance`, `curves`, `chromakey`, `despill`, `v360`,
  `deshake`, `sidechaincompress`, `arnndn`. Absent: a bloom filter
  and a `gltransition` filter. HyperFrames' own doctor says its
  loudness numbers are comparable only on FFmpeg 8.0.1 (read).
- scenedetect 0.7.4 in a Python venv: on a 6 s clip made of three
  different test patterns, `detect-content` found three scenes and
  the cuts at 2.000 s and 4.000 s exactly. Footage of real shots was
  not tried. Needs only `opencv` (headless).
- rembg 2.0.89 with model `u2netp`: ran on CPU, one 960 by 540 frame
  in about 45 s including package start and a 4.6 MB model download
  from the project's GitHub release (the download host was reachable
  from this container). Cut quality was not judged: the test image
  was a rendered knot with grain. Models differ in licence: the
  rembg README lists `bria-rmbg` (Bria RMBG-2.0), whose card could
  not be read here (see part 4). BiRefNet, rembg and MODNet files
  read: MIT, MIT, Apache.
- Matting of video (consistent edges frame to frame): RobustVideoMatting
  is GPL-3.0 (file head read): study only. SAM 2 is Apache (read).
  A per-frame rembg or BiRefNet pass flickers unless smoothed:
  not tested.
- Upscaling and interpolation: Real-ESRGAN (BSD-3 file read) and
  RIFE ncnn (MIT file read) need Vulkan. This container has only the
  Vulkan loader (`libvulkan1`) and no driver, so neither was run;
  a Vulkan software driver or a GPU host is a render-service choice.
  Weights licences of these were not read.
- Colour matching between shots: `colour-science` and OpenColorIO
  are BSD-3 (OCIO file read). The only ready colour-transfer tool
  found, `color-matcher`, is GPL-3.0 by classifier: rebuild the
  method (histogram or mean and variance transfer in Lab) in the
  studio.
- Stabilisation: vidstab ran. FFmpeg's vidstab library is GPL, which
  matters only if an FFmpeg build is shipped (part 4, trap 18).
