# Direction C2: Orbit

Each of the five services is an orbit ring around the client's brand.
Home is the system view; opening a service pushes the camera into its
orbit. Built Arabic first (RTL designed first, mirrored for English).
Real WebGL, not a video of one.

## Run it (one command)

    node lab/app-directions/c2/serve.mjs      # http://localhost:5188

Open it in Chrome or Safari. `?lang=en` for English, `#/home`,
`#/service/0`, `#/chat`, `#/concepts`, `#/pay`, `#/job`, `#/approve`,
`#/delivery`, `#/support`. Add `&state=loading|empty|error|offline`
to any screen. Three.js is bundled in `vendor/`; no build step.

## What is on screen

- Scene (`js/scene.js`, `js/shaders.js`): space in the brand inks and
  five flat data rings drawn by one shader; no 3D objects. Each ring is
  named on screen with its live value (stage, concepts viewed, the
  change window, rounds, the 48 h review clock). Rings expand on a
  state change and light glides along them. The push-in is a 300 ms
  zoom. The scene pauses when the tab is hidden, caps pixel ratio at
  2, and is a still frame under reduced motion or on a low-power
  device.
- Glass (`css/glass.css`): DOM panels with backdrop blur and a light
  edge, so text stays crisp and selectable.
- Screens: sign-in, home, service orbit, service chat, the five
  concepts with the pick and its five-minute change window, payment
  (no amounts, a skeleton where the price-list figure goes, Stripe-
  confirmed states), live job progress (rounds, hold to approve),
  content approval (approve, comment, one free revision, 48 h
  clock), delivery with the host guide picker, support (FAQ, form).
  States: empty, loading, error, offline.
- Stills (`stills/`): the five concept pictures are Nano Banana 3
  photographs (fal, `google/nano-banana-3/edit`) made through the repo's
  metered path (`tools/lib/preview-image.mjs`), English prompts, no text,
  no people, no faces. `img/nb3-N.jpg` are the full pictures;
  `img/still-N-1..3.jpg` are crops of them used in the concept pages and
  posts. To remake a picture the previous result is the composition
  reference. The usage lines are in `perf/nb3-usage.jsonl`.
  To remake: from a checkout of the main branch with `pnpm install`, run
  `NODE_USE_ENV_PROXY=1 MF_USAGE_JOB=INT-c2-orbit MF_USAGE_STEP=nb3-stills
MF_USAGE_ROLE=designer MF_JOBS_ROOT=<jobs> KEEN=<checkout>
node --import tsx stills/nb3.mjs <1..5>` (Node's fetch needs
  `NODE_USE_ENV_PROXY=1` to go through the proxy that adds the fal key).

## Files

`js/anim.js` one clock and the springs (300, 28, 0.8); `js/main.js`
router and shell; `js/views/*` one file per screen; `js/i18n-*` Arabic
and English, one language per page; `check-i18n.mjs` fails on a missing
key or English letters in an Arabic string; `shoot.cjs`, `record.cjs`,
`perf.cjs` make `shots/`, `video/` and `perf/`; `tokens.json`.

## Motion and access

Reduced motion: the scene is still, rings do not turn, panels fade.
Focus rings are 2 px yellow. Every control is 48 px or larger.
