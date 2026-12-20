# Scene fallbacks, reduced motion, and Arabic in motion

Use for any page with WebGL, 3D, scroll scenes or animated text. The
site must work fully at first launch for every visitor: the fallbacks
are built with the scene, not added after a complaint.

Verified: 2026-12-11

## The fallback ladder

1. **Scene** on a capable device.
2. **Reduced scene**: no post-processing, fewer particles, pixel ratio
   capped at 1.5 on mid tier (2 on flagship), `frameloop="demand"`
   when still. [judgment]
3. **Video loop**: a muted `playsinline` loop rendered from the same
   scene by the team, 1.5 MB or less (mp4 and webm), with a poster.
4. **Poster alone**: the still hero. Used for no WebGL, `Save-Data`,
   slow connections and reduced motion. [judgment]

Steps:

1. Test for WebGL in a try-catch when creating the context; on
   failure or a `webglcontextlost` event, move down the ladder.
2. Probe frame time in the first second with `detect-gpu` (MIT) as a
   coarse tier; step down when frames run over 33 ms. [S212]
   [judgment]
3. Keep every claim, price, phone and call to action in HTML text.
4. Test with WebGL disabled, with a throttled mobile profile, and with
   the OS reduced-motion setting on. Screenshot each state into the
   `qa-report`. Done when all three load a complete, usable page.

## The in-app browser tier

Paid social opens links inside the app's own web view, not the
phone's browser. On a mid-range Android over 4G this is the common
case for a social-led launch, so it is a tier of its own, planned
before the build, not a fallback found at QA. [judgment]

1. **Detect by capability first, user agent second.** User-agent
   strings are imitated and change; test the feature, not the brand.
   [S244] Test WebGL by creating the real canvas context once and handing it
   to the renderer (a throwaway probe context costs main-thread time;
   built and measured in [loading order](
   ../library/rich/loading-order.md), section 9), and read
   `navigator.connection.saveData`,
   `deviceMemory` and `hardwareConcurrency` where present, and a
   first-second frame-time probe. Use the user-agent only as an extra
   vote: social apps add their own name to it (Instagram, a Facebook
   app token, a TikTok token) and Android web views carry `; wv`.
   [judgment] Done when the page picks the tier with the user-agent
   header removed.
2. 2. **The tier is poster plus short video, never WebGL.** The first paint is
   the poster image (`fetchpriority="high"`; a poster that covers the whole
   viewport is excluded from LCP, so the reported element is usually the
   headline: [S847], measured in [loading order](
   ../library/rich/loading-order.md), section 2; about 60 to 90 KB in AVIF with
   a WebP fallback). A muted `playsinline` loop of 1.5 MB or less (H.264 first,
   AV1 where the view plays it) starts after load. No smooth-scroll library, no
   scroll-jacking, no canvas. A web view shares memory with a feed that is
   already heavy, and `webglcontextlost` fires when the GPU runs out of memory.
   [S243][judgment] Done when the tier ships zero three.js bytes.
3. **Weight arithmetic on a slow link.** Slow 4G in lab throttling is
   about 1.6 Mbps, so 0.2 MB a second. First load 1.2 MB is about
   6 s of transfer, but LCP waits only for the 80 KB poster and the
   HTML: about 0.4 s of transfer plus round trips, so LCP under
   2.5 s holds. The 1.5 MB loop arrives after paint and must not
   block it. [judgment] Done when the throttled trace shows the loop
   request starting after LCP.
4. **Things a web view breaks; test each.**
   - Storage may be separate from the phone's browser: consent is
     asked again, a cart is not shared, and a passkey or saved login
     may not exist. Offer guest checkout and never rely on a prior
     visit.
   - Sound and fullscreen are often blocked: keep every message in
     text or captions.
   - `100vh` ignores the app's bars: use `100svh` or `dvh`.
   - Payment pop-ups, 3-D Secure frames, `tel:`, `wa.me` and app-store
     links may open oddly: place one quiet "open in your browser"
     line near the action, never a blocking wall.
   - File downloads and `window.open` can fail: no step may need
     them.
5. **Test without a device.** Emulate: user-agent override with a
   social token and `; wv`, WebGL disabled, 4x CPU slowdown, slow 4G.
   Screenshot the tier into the `qa-report` and write "emulated, not
   a real device". [judgment]

## Reduced motion

Under `prefers-reduced-motion: reduce`: [S192]

- No autoplay camera moves, no scroll-hijack, no parallax; a still
  pose, or at most a 2 to 4 degree sway.
- A scroll scene becomes a stack of stills, each with its words.
- Anything moving over five seconds has a visible pause control
  (WCAG 2.2.2). [S225] No more than three flashes a second.
- Smooth page transitions drop to an instant swap.

## Slow phones and weak networks

- Load the poster first and the scene on idle or on tap; show a
  tap-to-start control on `Save-Data`.
- Cap the work: draw only while visible (`IntersectionObserver`),
  never a hidden canvas; dispose on route change.
- No real-device tool exists: report the emulated phone run of
  `packages/web-capture` and say it is emulated. [judgment]

## Canvas access and search

- A meaningful canvas has `role="img"` and an `aria-label`; a purely
  decorative one is `aria-hidden="true"`. If it carries controls (a
  product viewer), real HTML buttons sit beside it with visible focus.
- Keep native scroll position; never trap the keyboard.
- Content lives in server-rendered or pre-rendered HTML; every route is
  a real URL that works without the scene. Do not lazy-load the LCP
  poster; lazy-load the scene code. [judgment]
- List what was checked; never write that the site meets WCAG.

## Arabic and right-to-left in motion

1. **Words in a scene** are a picture or shaped geometry, never an
   unshaped text object. On a canvas 2D surface, set `direction`
   to `rtl` with a loaded font; in WebGL, draw the Arabic on a 2D
   canvas and upload it as a texture. Never one glyph per letter.
   [judgment]
2. **Display Arabic in the scene** is repeated in HTML for readers and
   search. Body Arabic is HTML only.
3. **Mirror the composition** on the Arabic page: scene layout,
   scroll cues, carousels and progress bars run right to left.
   Numbers and Latin names keep their own direction.
4. **Animate text by word**, never by letter (see the
   [text splitter](gsap-to-open-map.md)); no `letter-spacing`.
5. **Slide and wipe on the logical axis**, so an enter from the start
   edge comes from the right on the Arabic page.
6. **Length**: Arabic often runs longer; test the motion with the real
   strings and the font file's licence recorded.
7. **Every Arabic word passes the automated checks** before launch:
   OCR read-back, glyph shaping and the three-reader panel (attested
   usage). Done when the result is logged beside the string.

Guidance for builders, not legal advice; accessibility claims are
limited to what the checks showed.

## Choosing

- **Which rung to ship as the default**: the video loop for a brief
  where the scene only impresses; the reduced scene where the visitor
  acts on the object. The poster alone is always the floor, never the
  default for a capable device.
- **Detect GPU, or test the first second's frame time**: both; the
  detector gives a coarse tier before load, the frame probe catches a
  hot phone. Step down at the first run over 33 ms.
- **In-app browsers (Instagram, WhatsApp, TikTok)**: skip the scene and
  show the loop; do not try to detect and fix their WebGL limits.
- **RTL in motion**: mirror direction of travel, not the object; keep
  Arabic text out of per-letter splits that break joining; use the
  pack's splitter.
- **Does not fit**: a page that was never going to have a scene.
- **Trap**: a fallback tested once on a desktop. Test with WebGL off and
  a throttled mobile profile and keep the screenshots.
