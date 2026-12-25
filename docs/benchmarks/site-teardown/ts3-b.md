# Teardown TS3, part 2: Unseen, OFF+BRAND, Rive, catalogue

Same method and caveats as `ts3.md` (one load and scroll per page,
headless Chromium with software WebGL, own run 2026-12-11). Study
of technique only; no site's code, assets or look is to be copied.

## 4. Unseen Studio (unseen.co)

### Stack seen

- WordPress theme (`/wp-content/themes/unseen/`), three bundles:
  `manifest.js`, `vendor.js` (1.2 MB), `theme.js` (419 KB).
- Three.js (WebGL2 context, `.glb` model, string `WebGLRenderer`),
  GSAP and ScrollTrigger (strings), post-processing classes
  (string `EffectComposer`), OGL (string only), a page-transition
  library (string only).
- `html` class `asscroll-disabled`: a smooth-scroll library of that
  name is present. The document is only 900 px tall: the page is
  not scrolled by the browser. Scroll is virtual or 3D-driven.
- Decoders in use: Draco (281 KB wasm) and Basis/KTX2 (500 KB wasm),
  both fetched at load. Audio: a 970 KB WebM, fetched at load.
- Fonts: a neo-grotesque and a high-contrast serif display. 98 KB.
- Google Analytics via gtag.

### Notable sections

- Hero room: sees a 3D room scene with objects (a chair model
  `chair.glb`, 201 KB). Technique: real-time Three.js scene,
  camera moved by scroll or pointer. Assets: KTX2 textures
  `room-1` 963 KB and `room-2` 900 KB, GLB models, audio.
- Project menu: sees project thumbnails in the scene (an `arch`
  KTX2 texture, 167 KB). Technique: textures swapped on a 3D
  surface. Assets: one KTX2 per project.
- Text and navigation: 30 inline SVGs for icons and marks.
- Footer: not found (no `footer` element on the page).

The page mostly lives in a single full-window canvas
(1440x900 on desktop, 780x1688 on phone at 2x).

### Motion system

GSAP drives timelines; a loader precedes the scene; sound is
loaded with the page (autoplay is blocked by browsers until a
click, so it must be gated). Easing values: not found.

### 3D

Engine Three.js. Models: Draco-compressed GLB. Textures: KTX2
(Basis) at roughly 0.9-1 MB each for room shots. Shaders and
post-processing: classes present as strings; exact effects not
found. 136 extra WebGL contexts were created in my run: almost
certainly a capability probe loop, not 136 live scenes. `[judgment]`

### Type and colour

Two families (grotesque plus serif). Body text near-black on a
transparent body: colour comes from the 3D scene, not CSS.

### Speed (lab)

| | Desktop | Phone |
|---|---|---|
| LCP | 1.5 s | 1.5 s |
| CLS | 0.0004 | 0 |
| Total on wire | 9.4 MB | 9.5 MB |
| Scripts | 2.3 MB | 2.4 MB |
| Models and textures (xhr) | 4.9 MB | 4.9 MB |

LCP is early because the first paint is a loader; the scene arrives
later. Same 9.5 MB reaches a phone: no lighter variant seen.

### Phone and reduced motion

Phone: full WebGL scene still runs (canvas 2x). Reduced motion:
weights identical to normal; no reduced version found. No
non-WebGL fallback could be tested here (software GL is available).

### Accessibility seen

Header, nav, main present; no footer; no skip link; `h1` is the
word "Home" (a hidden title, not the brand statement). Alt: no
images in the DOM at all (the visuals are canvas), so no text
alternative for scene content was found.

### Arabic and right-to-left `[judgment]`

`lang="en-GB"`, no `dir`. In-scene text on textures would need to
be regenerated per language. Hard case: the canvas is the page.

## 5. OFF+BRAND (itsoffbrand.com)

The bare domain redirects (HTTP 301) to the `www` host.

### Stack seen

- Webflow (global `Webflow`, jQuery, class `w-mod-js`) plus one
  custom bundle `ob.2026.index.23.js` (839 KB) from their own
  asset host.
- Lenis (`html` class `lenis`, global present). GSAP and
  ScrollTrigger (strings). Three.js and OGL (strings; one WebGL
  and one WebGL2 context, canvas 720x720). Swiper and a
  text-splitting helper (strings only).
- Third parties: a personalisation / A/B testing service
  (Intellimize), a CDN, Google tags, a bot-challenge script.
- Font: one custom face, 31 KB, a retina-weight display grotesque.

### Notable sections

- Hero: sees the large headline "A DIFFERENT CREATIVE APPROACH"
  (76 px) over a light page. Technique: Lenis plus text reveals.
- Showreel / clip grid: 14 autoplay muted looping `<video>`
  elements in the DOM; only one 618 KB MP4 was fetched during
  load (others lazy). Technique: video tiles started on view.
- WebGL canvas: a 720 px square canvas, shown as an image-effect
  or shader tile. Technique: WebGL texture effect. Exact effect:
  not found.
- 71 images (43 requests, 2.2 MB), 36 inline SVGs.

Page height 11,065 px desktop, 8,809 px phone.

### Motion system

Webflow interactions plus custom GSAP; Lenis smooth scroll; hover
and scroll reveals. Timing and easing: not found.

### 3D

No models seen. WebGL used on a small canvas for an image effect.
Post-processing: not found.

### Type and colour

One bespoke display face in capitals on warm off-white
(`rgb(229,228,224)`) with near-black text (`rgb(29,29,29)`).
A single bold colour system with an `html` class `light`
(theme switch exists).

### Speed (lab)

| | Desktop | Phone |
|---|---|---|
| LCP | 2.5 s | 1.8 s |
| CLS | 0.050 | 0.000002 |
| Total on wire | 4.3 MB | 2.6 MB |
| Scripts | 1.4 MB | 1.8 MB |
| Images | 2.2 MB | 0.1 MB |

Phone gets far fewer images (7 vs 43). Good lesson: serve a
smaller set of images to phones.

### Phone and reduced motion

Phone: lighter images, WebGL canvas bigger (1350 px, 2x), Lenis
kept. Reduced motion: no change in weights, Lenis stays, videos
still set to autoplay (14 of 14). No reduced-motion handling seen.

### Accessibility seen

No `header`, `nav` or `footer` elements (div-based Webflow
structure), one `main`; all images have `alt`; no skip link.

### Arabic and right-to-left `[judgment]`

`lang="en"`, no `dir`. Webflow supports RTL only by manual
styling; the bespoke face is Latin-only. Capitalised display type
does not exist in Arabic, so the whole type system needs rethinking.

## 6. Rive (rive.app)

### Stack seen

- Framer (meta generator "Framer", `framerusercontent` asset host,
  `data-framer-name` attributes, React runtime string).
- Rive runtimes loaded from a public package CDN: the WebGL2
  build (2.45.1, 2.3 MB wasm) and the canvas build (2.45.0, 2.1 MB
  wasm). Global `rive` found. Nine 2D canvases and three WebGL2
  contexts: many small live Rive graphics on one page.
- Lenis and Lottie strings are probably noise from bundled
  code; treat as "not confirmed". Showcase pieces load from a
  separate `player` host.
- Analytics and ad pixels: Google, Amplitude, LinkedIn, X.
- Fonts: 7 files, 1.3 MB: two display faces, a monospace-style
  pixel face and a UI sans.

### Notable sections

- Hero: sees "BUILD GAMES, APPS, AND INTERACTIVE UI" in a pixel-
  styled display face on black, with product video. Technique:
  autoplay looping MP4 (7.5 MB) plus live Rive canvases.
- Feature rows: loops that autoplay only on view (4+ videos with
  autoplay false until visible). Assets: MP4, 3.4 MB for one.
- Showcase titles: interactive games and UIs running in the page
  (images 1.5-1.8 MB each as posters). Technique: embedded Rive
  player with state machines.
- Long page: 20,871 px desktop, 34,701 px phone.

### Motion system

Mostly Framer's built-in animation (scroll reveals, hover,
variants) plus the Rive state machines for product demos. The
product is the proof: interaction is the content. Easing: not found.

### 3D

The product claims 2D and 3D; on the home page 3D is shown inside
Rive content, not by a Three.js scene. Models and shaders in the
page: not found.

### Type and colour

Black ground, neon accents, pixel / sci-fi display face
(`Orbitron`, `Tomorrow`) with a clean UI sans. Strong theme,
easy to carry in tokens.

### Speed (lab)

| | Desktop | Phone |
|---|---|---|
| LCP | 1.1 s | 0.5 s |
| CLS | 0.0002 | 0 |
| Total on wire | 25.8 MB | 22.0 MB |
| Scripts | 3.1 MB | 3.1 MB |
| Video | 11.0 MB | 9.2 MB |
| Wasm and data (fetch) | 4.4 MB | 4.4 MB |

LCP is low only because the first paint is light; the page keeps
pulling about 22-26 MB. A heavy page by design.

### Phone and reduced motion

Phone: all runtimes still load; page doubles in height. Reduced
motion: two videos fetched (20 MB of media, more than normal),
videos set not to autoplay in my read, many canvases dropped
(1 left). So some respect for the preference is present.

### Accessibility seen

Two navs and a footer, no `main` or `header` landmark, four images
without `alt`, no skip link. Rive canvases have no text alternative
visible. Tab behaviour of the runtime content: not tested.

### Arabic and right-to-left `[judgment]`

`lang="en-US"`, no `dir`. Rive itself supports text runs and can
be fed a font, but right-to-left shaping in Rive: not found in
anything I read; test before promising it to a client.

## Libraries and licences (for the build)

Licence and price are from memory of each project's public
repository, not re-read today. Verify before adding any
dependency. `[judgment]`

- Three.js (Unseen, Locomotive): MIT, free. allowed.
- Lenis (Monument, Locomotive, OFF+BRAND): MIT, free. Not used: we add
  no smooth-scroll library.
- Swiper (strings only): MIT, free. allowed.
- Rive runtime (Rive): MIT, free. allowed.
- Draco decoder (Unseen, Locomotive): Apache-2.0, free. allowed.
- Basis Universal (Unseen, Locomotive): Apache-2.0, free. allowed.
- Locomotive Scroll (Locomotive): MIT, free. Not used: same rule.
- Barba (strings only): MIT, free. allowed.
- OGL (strings only): check, free. check first.
- GSAP (four of six): own licence, free. Not used (owner: no GSAP).

GSAP is not used on any site (owner), whatever its licence says.
Rive's editor is a paid product; the runtime above is not. Fonts
used by these sites are licensed and must not be reused: all are from
commercial foundries or private.

## Technique catalogue

Effort: S under a day, M a few days, L a week or more, for one
developer once the base is built. Needs: what the team supplies.

- Smooth scroll (inertia) (four of the five readable; Rive not
  confirmed). Not used: native scroll is read, never taken over.
- Scroll-triggered reveals (all). Effort S. Needs: nothing.
- Text split and line reveal (Monument, Locomotive). Effort S. Needs: nothing.
- Full-bleed looping hero video (Monument, Locomotive). Effort S. Needs: video
  loop.
- Lazy video tiles (play on view) (OFF+BRAND, Rive). Effort S. Needs: video
  loops.
- Phone-sized image set (OFF+BRAND). Effort S. Needs: resized images.
- 2D canvas decoration (Monument nav grid). Effort S. Needs: nothing.
- Loader then reveal (Locomotive, Unseen). Effort S. Needs: nothing.
- Large type system (condensed) (Monument, OFF+BRAND). Effort S. Needs: font
  licence.
- Warm and bold colour grounds (Monument, OFF+BRAND). Effort S. Needs: client
  colours.
- Page transitions (Unseen, Locomotive). Effort M. Needs: nothing.
- 3D object card on demand (Locomotive). Effort M. Needs: GLB model.
- Rigged 3D character (Locomotive). Effort L. Needs: rigged model.
- Compressed textures for 3D (Unseen, Locomotive). Effort M. Needs: renders,
  KTX2.
- Draco model compression (Unseen, Locomotive). Effort S. Needs: GLB models.
- Full-canvas 3D room (Unseen). Effort L. Needs: models, renders.
- Texture-swapped scene menu (Unseen). Effort M. Needs: project images.
- Gated page sound (Unseen). Effort S. Needs: audio.
- WebGL image-effect tile (OFF+BRAND). Effort M. Needs: images.
- Embedded interactive graphic (Rive). Effort M. Needs: Rive file.
- Many live canvases (Rive). Effort M. Needs: Rive files.
- A/B and personalisation (OFF+BRAND). Effort M. Needs: account.
- Bot challenge on page (Monument, OFF+BRAND). Effort S. Needs: account.

## What the six sites say, in one place `[judgment]`

- Four of the five readable use smooth scroll; none switches it off for
  reduced motion. We keep native scroll, which beats them at no cost.
- Speed is weak at the top: only OFF+BRAND is under 5 MB.
  A tight budget with the same feel is a real win.
- None of the five readable sites has a skip link. Easy win.
- None has Arabic or `dir`. Native right-to-left is open ground.
- Cartier could not be read: use its public campaign case studies
  only as technique references.

## Not done

- cartier.com live site (blocked, not worked around); Awwwards pages
  other than one read through a fetch helper.
- Easing curves, durations, exact shader effects: need reading
  minified code, outside "visitor" rules.
- Field Core Web Vitals; low-end phone tests; real-GPU runs.
- Licence re-check against live repositories.
- Awwwards direct fetch (reset by the host from the container).
