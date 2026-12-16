# Video-led pages: loops, scrubbed clips and offline renders

Use when a page wants the "3D look" of a premium product page without a
live 3D scene, or any section driven by video, a scroll-scrubbed clip
or an image sequence. Technique only: never rebuild a named site.

Verified: 2026-12-11

## Why start here

Offline renders delivered as video and stills are the cheapest "3D" a
client can have: no shader work, no model on the phone, nothing to
break on a weak GPU. A teardown of a top product page found video as
the motion engine, native scroll, no WebGL, and one page that paid
about 20 MB on desktop and 8.7 MB when reduced motion was on.
[judgment] Choose this route before the live scene in
[open motion stack](open-motion-stack.md) when the object does not
need to be turned by the visitor.

Know when not to use a clip: a still or a poster beats a loop when the
point is one fact, when the clip would run over about 6 s, or when
reduced motion or Save-Data is on. Captions, transcript, no autoplay
sound and the fallback chain are in
[media and fonts](media-and-fonts.md). Video is never the only route
to a key fact. [judgment]

## The techniques, each with its open tool and test of done

1. **Poster first, then video.** A still of the first frame paints as
   the LCP element; the video replaces it only when it can play.
   - Tool: `<video poster>` with `preload="none"` or `metadata`, a
     small script that sets `src` on `canplaythrough` or when the
     section is near the viewport (`IntersectionObserver`).
   - Done when: LCP is the still, no video byte loads before the
     still has painted, and a throttled run shows the still alone
     without a blank box.
2. **Loop set: mp4, webm, poster, a small phone file.** Muted,
   `playsinline`, `loop`, no `autoplay` attribute until visible.
   - Tool: ffmpeg in the build (a build tool, not shipped; read its
     licence in the build file [unverified]); two `<source>` lines
     in the order webm then mp4, a second set chosen by
     `media="(max-width: 700px)"` on each source.
   - Weight lines: hero loop 1.5 MB or less on a phone, section loop
     1 MB or less, eight seconds or shorter. [judgment]
   - Done when: the phone downloads the small file only, checked in
     the network panel, and the loop shows no seam.
3. **A pause control on every moving video.** Anything that moves
   over five seconds can be stopped (WCAG 2.2.2). [S225]
   - Tool: a real `<button>` with `aria-pressed`, visible focus, a
     44 px target; it calls `pause()` and `play()`.
   - Done when: tab reaches it, space toggles it, and the state is
     announced by its label ("Pause video", "Play video").
4. **Scroll-scrubbed video.** Scroll progress sets `currentTime`.
   - Tool: a tall wrapper, a `position: sticky` child and one
     `requestAnimationFrame` loop writing `currentTime` from the
     wrapper's progress. The clip is encoded with a key frame every
     few frames (ffmpeg `-g 2` or smaller) so seeking is smooth.
   - Rules: native scroll stays; the section ends on its last frame;
     no more than one scrubbed clip in view at a time.
   - Done when: on a throttled phone profile the scrub holds 30
     frames a second or the section swaps to the still stack
     (rule 6).
5. **Scroll-scrubbed image sequence.** For a short move where video
   seeking stutters. 60 to 90 frames in webp or avif, drawn to a
   `<canvas>` 2D context.
   - Tool: `ImageBitmap` preload in chunks, one draw per frame.
   - Weight: 1.5 MB total on a phone, about 25 KB a frame at 60
     frames, or move to a loop. [judgment]
   - Done when: the first frame shows with no wait, later frames load
     in the background, and the sequence stops loading on `Save-Data`.
6. **Reduced motion removes the video bytes, not the box.** Under
   `prefers-reduced-motion: reduce` the video is never fetched; a
   still stands in at the same size. [S192]
   - Tool: set `src` only when `matchMedia` allows motion; give the
     frame `aspect-ratio` in CSS so the page does not jump.
   - Done when: the reduced run transfers no video, and layout shift
     with and without the setting is the same (one teardown showed
     0.705 when a still replaced video at a different size).
7. **Offline renders instead of live 3D.** Stills and loops rendered
   from the client's real product model by the generation
   specialist's Blender route; start-frame and end-frame stills for
   each section so something shows before any video byte arrives.
   - Tool: Blender (GPL application; its output is the client's) and
     ffmpeg; a render is approved before any paid step.
   - Done when: each section has its two stills, its loop, and a line
     in the media sheet with origin and licence.
8. **Streaming for long video only.** A page with a clip over 30
   seconds uses adaptive streaming (hls.js, Apache-2.0) or a hosted
   player; loops never need it. [judgment]
   - Done when: the player script loads only on tap or near view.

## Arabic and the Arabic twin

- Words in the video are baked into a frame, so every language
  needs its own render; plan two renders, not a subtitle trick on
  one. Each Arabic word passes the automated Arabic checks
  (text hygiene and dialect markers; steps in
  `skills/arabic-editor/playbooks/run-the-arabic-gate.md`)
  before it is
  rendered (attested usage; checked by automated readers).
- Keep every claim, price and button in HTML over the video, never
  inside it.
- Mirror the composition on the Arabic page: the subject and text
  swap sides, so the render brief states both.

## Choosing

- **Loop with poster**: a hero that needs motion but no control. The
  default; 1.5 MB or less on a phone, eight seconds or shorter.
- **Scroll-scrubbed video**: a short paced move with a key frame every
  few frames. Does not fit a long clip or a weak-phone audience; use
  the image sequence or a loop.
- **Image sequence on canvas**: 60 to 90 frames where video seeking
  stutters. Does not fit a tight image budget; a loop does.
- **Adaptive streaming**: only clips over 30 seconds.
- **Live 3D instead**: the visitor must turn or configure the object;
  otherwise offline renders as video are cheaper and break less.
- Decide by who controls the move, the phone budget and whether the
  client already has a render. [judgment]

## Failure modes

- A hero video of 6 MB on a phone. Catch: the small source rule.
- A video with no still, so the first view is a black box. Catch:
  rule 1.
- A reduced-motion still at another size. Catch: rule 6.
- Autoplay with sound, or a loop with no pause. Catch: rules 2 and 3.
