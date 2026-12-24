# Scroll sequence: pre-rendered frames or video under scroll

Verified: 2026-12-14

Read when a product should turn, open or explode under the visitor's
scroll with film-grade lighting and no WebGL on the page. Demos and
numbers come from our own test bed. Starter code:
`templates/cap-scrollseq-starter/` (seed it with `site_workspace`).

## Technique

Render the film offline from one pure pose function, encode it twice
(frame sets and all-keyframe video), pin one canvas or video, and let
smoothed scroll progress choose the frame. Text beats read the same
progress, so copy and picture cannot drift. No GSAP; native scroll plus our
own loop.

## What the reference does [S39360][S39361]

- Apple AirPods Pro: zero canvases. One mp4 per section, 1800x1050,
  0.74 to 1.35 MB for 2.5 to 5 s, `preload="none"`, start and end
  frame jpg posters. Some clips play in real time on entering view
  (currentTime advances 0.35 s per 350 ms); one clip is scrubbed, its
  currentTime following scroll at about 3 ms per pixel.
- Apple Siri: a 556 KB, 5.5 s, 1260x680 clip played on entry.
- Light grey ground, product centred, copy in a left column, large
  type that goes from grey to black as it is read.
- Our difference: we scrub every clip, so the scroll owns the pace.
  Real sites mix play-on-entry for short moves and scrub for the hero.

## Pipeline

1. Pose function: one pure `pose(t)` for t in 0..1 (lid, rise,
   explode, camera) with eased, overlapping phases. It feeds the
   renderer and the beat timings.
2. Frames: ask `media_render` (Blender Cycles, denoised) for 120 to
   150 frames at 1920x1080 and, from a second upright camera, 60 phone
   frames at 450x900, or `media_make` for a simpler film. A set is made
   once per order, so a long render is no reason for fewer frames. 24
   frames at 1280 are a quick look only. Soft shadow on a
   shadow-catcher floor; flat background equal to the page ground so
   frame edges vanish. A headless three.js render with an HDRI works as
   a fast fallback but looks synthetic.
3. Encode the frames as AVIF (aom, crf 28, still picture) and pack
   one frame set, as the starter's README shows. The import makes the
   WebP copies, the 720 wide set and the stills; nothing else is
   encoded by hand. A video source instead is VP9 and H.264, each with
   every frame a keyframe (and, only for comparison, a GOP of 60).
4. Two framings, not one cropped: the desk frames at 1920x1080 (the
   import makes a 720 wide copy) and the phone frames from their own
   upright camera, with a tighter, taller composition (product high,
   copy below).
5. In the site: `site_workspace` seed the starter, `import` the frame
   set into `public/seq`, set `BEATS`, build, preview, then
   `site_check` at every width of the list (320, 390, 768, 1024,
   1440, 1920 px and a phone held sideways) and `site_look` at
   progress 0, 0.4 and 1.

## Runtime (code pattern)

```js
const set = pickSet(innerWidth, innerHeight, devicePixelRatio);
const seq = new Sequence({ set, ext: avif ? 'avif' : 'webp' });
startScroll((p) => {                       // native scroll, one clock
  const frame = Math.round(p * (seq.n - 1));
  seq.focus(frame);                        // decode +-6, trim memory
  const at = seq.bitmaps.has(frame) ? frame : seq.nearestIndex(frame);
  if (Math.abs(at - frame) <= 15) painter.paint(seq.bitmaps.get(at));
  applyBeats(els, Math.round(p * 149));    // text from the same p
});
await seq.fetchAll();                      // keyframes first
```

- Load order (`loadOrder`): last and first frame, every 15th, every
  3rd, then the rest, six requests at once. Keyframes are decoded on
  arrival and evicted last.
- Poster under a hidden canvas: the pin shows the first still until
  the first honest paint. Never paint a frame more than one keyframe
  step from the playhead; the cold test showed a 146 frame jump (the
  last frame, loaded second) before this guard, now at most 6.
- Memory: decoded size is the trap. 150 bitmaps at 1920x1080 are
  about 1.2 GB. `maxPixels` 40e6 caps decoded frames at 19 for
  `desk-l`, 137 for `desk-s`, all 60 for `phone`. Keep blobs, decode
  on demand with `createImageBitmap` (off the main thread).
- Draw only when the bitmap changes; cover-fit; `alpha: false`; DPR
  capped at 2.
- Pin: `main` 480svh (150 frames, about 3.2 svh a frame) or 300svh on
  phone; `position: sticky; height: 100svh` child. Use `svh`.

## Video variant

```js
let target = 0, busy = false;
video.addEventListener('seeked', () => { busy = false; go(); });
const go = () => {
  if (busy || Math.abs(video.currentTime - target) < 0.5 / FPS) return;
  busy = true; video.currentTime = target;
};
// per tick: target = round(p * (duration - 1 / FPS) * FPS) / FPS
```

One seek in flight, always chase the latest target. Muted,
`playsinline`, `preload="auto"`, poster attribute. Take the last
frame from `video.duration`: aiming a 60 frame clip at frame 149
never settles and seeks without end (we hit 65,751 seeks).

Where `VideoDecoder` exists (Chrome, Edge, Firefox on desktop, Safari
16.4 and later) a decoder you drive replaces the seek loop and its
lag: see [WebCodecs scrub](cap-scrollseq-webcodecs.md). The seek loop
above stays the fallback. Firefox now supports CSS scroll-driven
timelines too (Firefox 159, 27 Oct 2026 [S41122]), so a pinned reveal
beside the film needs no script ([CSS scroll](../w2/css-scroll-vt.md)).

## Numbers (lab, software rendering, 1440x900) [S39362]

Weight of the 150 frame film (flat studio render, so small):

| Asset | Bytes |
| --- | --- |
| desk-l AVIF / WebP | 1,142,254 / 1,551,318 |
| desk-s AVIF / WebP | 496,906 / 526,350 |
| phone (60 frames) AVIF / WebP | 243,409 / 279,100 |
| video all-keyframe VP9 / H.264 | 2,185,460 / 2,115,849 |
| video normal GOP VP9 / H.264 | 224,919 / 381,801 |
| phone video all-keyframe VP9 / H.264 | 399,106 / 350,020 |
| three stills (reduced motion), desk | 27,000 approx |

Scrub test: scroll at constant speed for 2.6 s, compare painted
frame with target each rAF (`exact` means within 1 frame).

| Path | 1500 px/s | 6000 px/s | Cost |
| --- | --- | --- | --- |
| canvas WebP desk-l | 100% exact | 100% | decode 8 ms |
| canvas AVIF desk-l | 100% | 80%, worst 14 behind | 12 ms (38 loaded) |
| canvas AVIF desk-s | 100% | 100% | 9 ms |
| video all-keyframe VP9 | 99 to 100% | 100% | seek 10 ms |
| video normal GOP VP9 | 57%, p95 4 behind | 80%, worst 18 | seek 28 ms |

Reading: all-keyframe video is as smooth as frames at 1.9x the
bytes of AVIF frames and 1.4x of WebP, with one request instead of
150. A normal GOP is 10x lighter but stutters on any scrub, forward
or back. AVIF saves 6 to 26 percent over WebP but costs decode time
and loses frames in a fast flick at 1440 wide; below 800 px wide it
kept up. H.264 clips were not run: Playwright's Chromium has no
H.264. Ship an mp4 source for Safari; unless an iPhone is held, say it
was not run.

## Choosing

- Hero product, 2 to 6 s, must scrub both ways: all-keyframe video
  (VP9 webm, plus H.264 mp4 for Safari). Fewest requests.
- Frames when you need exact control, alpha, a poster per frame, or
  no seek stutter on iOS: WebP at desktop width, AVIF for phone and
  small sets. Always bound decoded memory.
- Never a normal-GOP video for a scrub. Short loops or play-on-entry
  can be normal clips.

## Text beats

`BEATS` holds `from`/`to` in frames of the 150 frame film. Weight =
min(smoothstep in over 6 frames, smoothstep out over 6 frames); the
first and last beats hold at the ends. Opacity, a 18 px rise and
`visibility` follow the weight. `checkBeats()` reports on overlap or a
beat shorter than two fades; ranges here are 3-38, 42-73, 77-108,
112-147, each ending 4 frames before the next begins, aligned to the
pose phases (open 33-75, rise 69-108, explode 105-142). Beats key off
progress, so they hold on the phone set too.

## Phone and reduced motion

- Phone: `phone` set (60 frames, 450x900, 243 KB AVIF), pin 300svh,
  copy under the product, `object-fit: cover` loses about 8 percent
  of width on a 375x812 screen. Render the phone art at its own
  aspect; cropping the desktop frames cut the pods off.
- Reduced motion: CSS hides `main.film` and shows three stills with
  copy (frames 0, 100, 149 as WebP, 6 to 11 KB each at 1440); JS
  never fetches a frame. 
- Low tier or Save-Data: pick `desk-s` or `phone` art regardless of
  width (not built in the starter).

## Pitfalls we hit

- Pillow-stack look: the case was three slabs. Use one body mesh
  until the explode starts, then split it.
- Mic dots on the pods read as eyes; removed.
- Text over the product at 1440: shift the scene with
  `camera.setViewOffset` (x -14 percent) when rendering, not in CSS.
- Phone frames 540x720 were cropped hard; render 450x900 and push the
  scene up with a view offset (y +10 percent).
- Last frame painted at load (see Runtime). Video seek loop (see
  Video variant).
- Compare all-keyframe and normal-GOP video; the lighter GOP file looked
  like a win until the scrub test.

## Honest comparison with the reference

Technique and delivery match: pinned media, keyframe-first loading,
poster, phone art, stills for reduced motion. The picture does not:
Apple's frames are photographic renders with real materials, depth of
field and a hero-grade model; ours is a procedural plastic case under
one HDRI, clean but plainly synthetic. To close the gap use a real
open model (see [glTF assets](3d-gltf-assets.md)), Blender Cycles
frames and a denoiser, then the same pipeline. Real renders weigh
several times more than our flat frames: expect 4 to 8 MB for 150
AVIF frames and plan the phone set first.
