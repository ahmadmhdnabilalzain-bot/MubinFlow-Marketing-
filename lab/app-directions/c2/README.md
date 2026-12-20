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

- Scene (`js/scene.js`, `js/shaders.js`): space in the brand inks, a
  dark glass core, five ring shaders. A ring shows live state:
  order stage (8 segments), five-concept progress (5), change rounds
  (3), the five-minute change window and the 48 h review clock (a
  depleting arc). Rings turn slowly, expand on a state change, and
  light glides along their metal edge. The camera pushes in 420 ms,
  eased, on every screen change.
- Glass (`css/glass.css`): DOM panels with backdrop blur and a light
  edge, so text stays crisp and selectable.
- Screens: sign-in, home, service orbit, service chat, the five
  concepts with the pick and its five-minute change window, payment
  (no amounts, a skeleton where the price-list figure goes, Stripe-
  confirmed states), live job progress (rounds, hold to approve),
  content approval (approve, comment, one free revision, 48 h
  clock), delivery with the host guide picker, support (FAQ, form).
  States: empty, loading, error, offline.
- Stills (`stills/`): concept previews are real renders, made in
  three.js (glass, stone, softbox light), composed into finished page
  designs. The owner's Google image key was not present, so Nano Banana
  stills were not made; `stills/render.cjs` remakes these renders.

## Files

`js/anim.js` one clock and the springs (300, 28, 0.8); `js/main.js`
router and shell; `js/views/*` one file per screen; `js/i18n-*` Arabic
and English, one language per page; `check-i18n.mjs` fails on a missing
key or English letters in an Arabic string; `shoot.cjs`, `record.cjs`,
`perf.cjs` make `shots/`, `video/` and `perf/`; `tokens.json`.

## Motion and access

Reduced motion: the scene is still, rings do not turn, panels fade.
Focus rings are 2 px yellow. Every control is 48 px or larger.
