# site-runtime

The web runtime for client sites (round 32, unit WR4). Open tools only
(`LEDGER.md` 4dx): Motion and Three.js, both MIT, pinned. No GSAP.
No Lenis: scrolling is the browser's own, and pinned pieces read it.
React Three Fiber is not used yet; add it only where a section needs it.

## What is here

- `tokens.ts`: a full light and dark token set from two or three client
  colours, every text and control pair checked for WCAG AA and
  re-checked by `checkTokens`. It extends the colour maths of
  `packages/brand-kit`. A colour that fails is moved and the move is
  reported; bad input is refused with a reason.
- `capabilities.ts`: what the browser can do, and the fallback ladder
  (scene, video, poster). The poster is the floor.
- `reveal.ts`: scroll reveals; content shows without scripts, and
  everything shows at once under reduced motion. Mirrors for RTL.
- `split-text.ts`: split by word, line or character. Cursive scripts
  (Arabic and others) are never cut below the word.
- `transitions.ts`: View Transition API as an enhancement only.
- `shader-bg.ts`: gradient and noise shader with a CSS gradient set
  first as the fallback.
- `hero3d.ts`, `hero-scene.ts`: poster first, GLB fetched near view,
  drawing paused off screen, pixel ratio capped, ladder on any failure.

- `scroll/` (round 36, WR2): pinned sections, horizontal scroll,
  scroll-scrubbed image sequence, kinetic and variable-font type,
  marquee, counter, clip reveals, Arabic-safe split text. Each has a
  typed `mount*` function returning `{ form, dispose }`, one form
  choice (`full`, `phone`, `still`), a shared frame budget, and a page
  in the demo (`scroll.en.html`, `scroll.ar.html`). No WebGL needed.

## Checks

`npm run -s typecheck` and `npx vitest run` in this package. The
browser tests build the demo (`dist/demo`, English and Arabic) and drive
the pre-installed Chromium for reduced motion, no WebGL, right-to-left,
near-view loading, pause off screen and a phone budget.

## Not done

Real-device frame rates (needs a phone), KTX2 and Draco tooling for
client models, post-processing, React Three Fiber sections. The demo's
Arabic lines are layout text; the attested-usage check (4cx) is pending.

## Interaction blocks (`src/interact/`)

Each block has a typed `mount*` function that returns a handle with
`dispose()`, or `null` when its form does not apply. Each times its own
frame work against a budget (`budget.ts`) and steps down if a phone is
slow. Demo: `/interact.en.html` and `/interact.ar.html`.

- `mountCursor` (magnetic targets): none for reduced motion or touch
  (native cursor stays); coordinates are physical, so RTL is unchanged.
- `mountHoverDistort`: plain image for reduced motion, touch or no WebGL.
- `mountPageTransitions`: plain change without support or with reduced
  motion; slide direction mirrors in RTL.
- No preloader: nothing covers the page while it loads (4sh item 117).
- `mountSound` (off by default): 44px toggle at the inline end; not drawn
  without Web Audio.
- `mountTilt`: flat for reduced motion and touch.

## Consent banner (`src/consent/`, round 54, CON1)

A bilingual banner and preference panel on `vanilla-cookieconsent`
(MIT, pinned). It draws the dialogs; our own state (`state.ts`) is the
single answer everything reads. Say only what it does: it records a
visitor's choice and holds back what they have not agreed to. It makes
no claim that a site meets any law or standard.

- `state.ts` (no DOM, usable on the server): categories `necessary`,
  `analytics`, `marketing`, `preferences`; `allows(state, category)` is
  false for anything optional until the visitor has chosen;
  `fromCookieHeader` reads the `mf_consent` cookie on a request;
  `consentMode` gives the Google consent-mode signals.
- `store.ts`: `createStore` (the cookie, a change event),
  `gateScripts` (runs `<script type="text/plain" data-consent="...">`
  only once allowed, once), `syncConsentMode` (default denied, then
  updates, pushed to `dataLayer`).
- `banner.ts`: `mountConsent({ store, lang })`; Accept all and Reject
  all are equal buttons; `showPreferences()` for a footer link. The
  page must load `vanilla-cookieconsent/dist/cookieconsent.css`.
- `texts.ts`: English and Arabic; the Arabic dialog is right to left.
  Arabic wording is layout text until the attested-usage check (4cx).
- For `packages/conversions` (CNV1): import `fromCookieHeader` and
  `allows` from this package and send nothing server-side unless
  `allows(state, "marketing")` (ads) or `"analytics"` is true.
- Keyboard: focus moves into the open dialog and stays there, Tab and
  Shift+Tab move, Enter and Space act, Escape closes the panel (tested).
  Screen-reader and device checks are not done; automated checks only.

Demo: `/consent.en.html` and `/consent.ar.html`.

## Web-b blocks (`src/web-b/`, R1)

Every block is exported from `src/index.ts` as a `webB*` namespace and
listed in `src/web-b/catalogue.ts` (the web block catalogue,
`org/web-blocks.json`).

- `web-b/alpha`: `mountAlpha`, a cut-out product loop that keeps alpha.
- `web-b/ar`: `mountAr`, a model viewer with an AR button where the
  device has one.
- `web-b/atmos`: `mountAtmos`, height fog, light shafts, smoke ribbons.
- `web-b/audio`: `mountAudio`, sound cues and an ambient bed behind a
  visible toggle.
- `web-b/clip`: `mountClip`, a glTF clip scrubbed by scroll or click.
- `web-b/explode`: `mountExplode`, named parts that slide apart on scroll.
- `web-b/fluid`: `mountFluid`, a stable-fluids field under the pointer.
- `web-b/form`: `siteForm`, fills an enquiry form's ids and times; no script.
- `web-b/hls`: `mountHls`, an adaptive muted film with a poster floor.
- `web-b/keys`: `mountKeys`, multi-stop scroll keyframe groups.
- `web-b/ktx2`: `loadModel`, glTF with KTX2 textures and a fallback.
- `web-b/loader`: `mountLoader`, an intro wait with real byte progress.
- `web-b/msdf`: `mountMsdfText`, sharp text and numbers inside a scene.
- `web-b/portal`: `mountPortal`, a stencil frame with a scene in a scene.
- `web-b/post`: `buildGradedPost`, grade, dither, reflections, bloom, DoF.
- `web-b/screen`: `mountScreen`, a video on the screen of a 3D device.
- `web-b/shatter`: `mountShatter`, a model that bursts into shards.
- `web-b/strands`: `mountStrands`, hair or fur strands with wind.
