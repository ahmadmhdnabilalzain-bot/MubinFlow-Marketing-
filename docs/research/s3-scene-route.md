# The scene route of the render service (unit SC1)

A scene is a folder with an `index.html` and its local files. It goes
in; stills, a draft or a finished video come out, with measures. This
note is the contract, the limits, the timings, what was seen in the
frames, and what the service around the route must add. Nothing here
claims that any output meets a quality bar.

Code: `packages/studio/src/scenes/`, `packages/studio/kit/`. Tests:
`packages/studio/tests/scenes/`. Command: `pnpm --filter
@payroll/marketing-studio scene <folder> --mode stills|draft|final
--out <folder> [--times 0,1.5] [--fps 24|30|60] [--samples n|auto]`.
Host call: `renderScene(options)`, also exported from the package as
`marketingStudioRenderScene`.

## The page contract

The one the public skills teach, so a scene written to them runs
unchanged.

- `window.VIDEO = { w, h, duration }` in pixels and seconds, and an
  optional `fps`.
- `window.seek(t)`: a pure function of `t` in seconds that leaves the
  page showing exactly that moment. It may return a promise.
- No timer, no clock, no CSS transition or animation left running, no
  unseeded random, no network.
- After every `seek` the route forces layout, waits for fonts, pauses
  any Web Animation still running (and warns, with the count), then
  waits for two animation frames.
- `?render` is on the address, as in the skills. The stage is `w x h`
  at the top-left of a viewport of exactly that size.
- Optional: `window.buildAudio(ctx)` schedules the whole soundtrack on
  the `OfflineAudioContext` it is given. The route renders it once,
  48 kHz stereo, and mixes it as a bed.
- Optional, ours: `seek(t, meta)` with `meta = { frame, frameTime,
  sub, subs, fps }`. A scene that holds things per frame (a counter
  must not cross-fade digits across sub-frames) reads `frameTime`.
  A scene that ignores it still follows the contract.

Files a page may load: its own folder, `__kit/studio-kit.js`,
`__kit/three.js` and `__kit/fonts/<file>` (the studio's test fonts,
IBM Plex Sans and Plex Sans Arabic, SIL OFL). Everything else is
refused and listed. `data:` and `blob:` addresses are the page's own.

## Refusals a writer can act on

Each comes back in `result.refusals` as `{ code, message, at? }`; the
job writes no files and `ok` is false.

- `no-index`, `no-video`, `no-seek`, `bad-video`: the contract is not
  met; a page error at load is added to the message.
- `not-pure`: the same moment gives different pixels on two visits.
  The time, the share of pixels and the mean difference are named,
  with the likely causes (clock, timer, animation left running,
  unseeded random).
- `blocked-request`: any request outside the folder and the kit, a
  socket, a dialog, a new window or a download. Each is listed in
  `result.blocked`.
- `page-error`: a throw in the page or in `seek`, with the message and
  the moment.
- `ink-cut`: text marked `data-ink` is cut by an edge of the canvas
  while it is at rest. Text sliding in or out is not refused.
- `limit-*`: size, files, seconds, frames, longest side, one `seek`,
  the whole job.
- `bad-sound`: a sound file outside the folder, or a broken
  `cues.json`.

Purity is checked at two moments, each visited, left for a far
moment and visited again. A moving camera is therefore fine; only a
page that depends on anything but `t` is refused.

## Limits (given by the caller; defaults in `limits.ts`)

Folder 64 MB and 400 files; 180 s; 10 800 frames; 3 840 px on the
longest side; 8 s for one `seek`; 30 minutes for the job. A scene that
breaks one is refused with the reason before or while it runs.

## Capture and encoding

- Sub-frames centred on the frame time across a shutter (default half
  the frame interval), averaged with the studio's `media.ts`.
  `final` takes 4 by default, a number when asked, or `auto`: four,
  then more (up to 24) where the picture moves far between
  neighbouring sub-frames. The rule is a heuristic, measured on the
  mean difference of small grey copies.
- Encoding as `render.ts` does (libx264, yuv420p, faststart), plus the
  BT.709 tags set explicitly: matrix in the scaler, range `tv`, and
  `colorspace`, `color_primaries`, `color_trc` on the stream and in the
  x264 VUI. Checked with ffprobe in the tests.
- Chunks: every 600 frames (a setting) is its own ffmpeg run, joined by
  stream copy.
- One browser context per page: pages that share a context are
  throttled to a crawl but the front one (measured: 0.43 s a seek
  against 0.03 s).
- `stills`: full size, one PNG per time, six by default, and one
  contact sheet. `draft`: half size, 30 a second, one sample.
  `final`: canvas size, 24 (cinematic
  film), 30 or 60, blur.

## Measures returned

`frames`, size, `fps`, `seconds`, file `bytes`; for `draft` and `final`
a scan for single-frame jumps (a frame far from both neighbours while
they are close to each other; a hard cut is one step and is not
reported) with times; loudness when the scene brings sound; timings
(`check`, `capture`, `encode`, `total`, `perFrame`); `warnings`;
`unsounded` (events named in `cues.json` with no file, waiting for the
sound engine; the hook is `src/scenes/sound-hook.ts`).

## The kit

`StudioKit` on `window`, built at run time from `src/core` and
`kit/`: `core` (curves, springs, stagger, settle, timeline, seeded
random); the skills' helpers `spring(t, w, z)`, `track`, `kf`, `ease`,
`lerp`, `clamp`, `seg`, `rng`; `camera(start, moves)` with position and
zoom on springs and zoom carried in its logarithm (`at`, `transform`,
`apply`); `splitText`, `wrapWords`, `wordStarts`, `hasArabic` (words
for Arabic, never letters). `__kit/three.js` is the Three.js the 3D
package pins (0.187.0, MIT) bundled from its local install as
`window.THREE`; WebGL runs on SwiftShader. GSAP is not offered.

## Timings on this machine (4 cores, SwiftShader, no GPU)

The sample scene, 4 s, 1920 x 1080, 3 pages. Frame times include the
checks of the first seconds only where stated.

| mode | frames | capture | per frame | note |
|---|---|---|---|---|
| checks (purity twice, ink at 100 moments) | | 2.8 s | | before any mode |
| stills | 6 | 0.9 s | 0.15 s | full size, plus the sheet |
| draft | 120 | 4.8 s | 0.04 s | half size, one sample; encode 0.9 s |
| final, 4 samples | 120 | 42 s | 0.35 s | measured while other jobs ran |
| final, auto | 120 | 114 s | 0.95 s | 4, and up to 24 on fast moves |

A 60 s film at 30 a second with 4 samples is therefore about 10 to 15
minutes here; with `auto` about 30. At 60 a second, double.

## What was seen (full-size frames)

Frames in `docs/research/s3-scene-frames/`.

- The type is clean in both scripts: the Latin line and the Arabic line
  (words land one by one in reading order, the Arabic from the right)
  are sharp at 1080p, and the Arabic joins are intact.
- The camera push to the counter and the travel to the card read as
  one move; the log zoom feels even. The card arrives with a settle.
- Found and fixed in the route: at 4 sub-frames a fast travel showed
  four ghosts of every letter (frame 04); `auto` samples fix it
  (frame 05). A counter changing its number inside the shutter showed a
  cross-faded digit; reading the number at `frameTime` fixes it. Both
  are now in the kit's contract and the tests.
- Cheap in it (the sample, not the route): flat shapes, no light, no
  material, one soft shadow; no depth of field, so the card does not
  lift from the rows; the overlay card hides a row without any
  intent; the camera is a 2D scale, so there is no parallax; one
  timing curve for everything; the counter is a plain number.

## What the kit lacks for an agent to do better

Depth of field (a focus pull driven by distance); a CSS-3D tilt and
parallax helper; seeded grain and a film-grade pass; an odometer
counter; a typing caret that the camera can follow; a driven cursor
with press and ripple; light and shadow that follow an object; masks
and wipes for transitions; text on a path; the Three.js add-ons
(controls, loaders, post-processing) are not bundled, only the core
`THREE`. The finish family and the 3D renderer own light and depth;
the kit should call them, not copy them.

A scene written to the public skills would still find: no CDN scripts
(use `__kit/three.js`); the loudness target is the studio's (-14 LUFS,
true peak -1.5), not the skill's -16, and a short sparse sound lands
near -12 because the mixer's second pass is linear; a page that loops
on `t % duration` works but is not tested; the skills' own
`render.mjs` options map as `--mode`, `--fps`, `--samples`, `--times`.

## What a render service must add around the route

The route refuses requests in the browser and limits the job, but the
scene is code an agent wrote and the browser is a process on the
host. The service must add:

- A container of its own for every job (no shared disk, no host
  network, read-only root, a temp folder, one process tree), killed at
  the job limit whatever the page does: a `seek` that never returns
  blocks the page, and the route can only stop waiting, not stop it.
- Memory and CPU limits per container (cgroups), an output size cap,
  and no credentials in the environment.
- Network rules at the container, not only in the page: deny all.
  The request guard is defence in depth, not the wall.
- The scene folder copied in read-only; outputs read from one folder.
- A queue, a concurrency limit (each job uses 3 pages by default) and
  an admission check on `duration`, size and fps before a job starts.
- A pinned FFmpeg build whose licence has been read (see
  `packages/studio/THIRD-PARTY.md`), fonts for the languages in use,
  and GPU or SwiftShader chosen on purpose: WebGL here is software.
- A notice in `THIRD-PARTY.md` for the Three.js bundle the kit serves
  (MIT; the 3D package already pins it). This unit did not edit that
  file, by its brief.
