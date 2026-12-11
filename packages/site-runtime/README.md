# site-runtime

The web runtime for client sites (round 32, unit WR4). Open tools only
(`LEDGER.md` 4dx): Motion, Lenis and Three.js, all MIT, pinned. No GSAP.
React Three Fiber is not used yet; add it only where a section needs it.

## What is here

- `tokens.ts`: a full light and dark token set from two or three client
  colours, every text and control pair checked for WCAG AA and
  re-checked by `checkTokens`. It extends the colour maths of
  `packages/brand-kit`. A colour that fails is moved and the move is
  reported; bad input is refused with a reason.
- `capabilities.ts`: what the browser can do, and the fallback ladder
  (scene, video, poster). The poster is the floor.
- `smooth-scroll.ts`: Lenis, off for reduced motion and touch.
- `reveal.ts`: scroll reveals; content shows without scripts, and
  everything shows at once under reduced motion. Mirrors for RTL.
- `split-text.ts`: split by word, line or character. Cursive scripts
  (Arabic and others) are never cut below the word.
- `transitions.ts`: View Transition API as an enhancement only.
- `shader-bg.ts`: gradient and noise shader with a CSS gradient set
  first as the fallback.
- `hero3d.ts`, `hero-scene.ts`: poster first, GLB fetched near view,
  drawing paused off screen, pixel ratio capped, ladder on any failure.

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

| Block | Reduced motion | Phone (touch) | No WebGL | Right to left |
| --- | --- | --- | --- | --- |
| `mountCursor` (magnetic targets) | none, native cursor | none | n/a | physical coordinates, unchanged |
| `mountHoverDistort` | plain image | plain image | plain image | unchanged |
| `mountPageTransitions` | plain change | same | n/a | slide direction mirrored |
| `mountPreloader` | goes at once | same | n/a | locale digits, opt-in Arabic-Indic |
| `mountSound` (off by default) | stays off until chosen | 44px toggle | not drawn without Web Audio | toggle at inline end |
| `mountTilt` | flat | flat | n/a | unchanged |
