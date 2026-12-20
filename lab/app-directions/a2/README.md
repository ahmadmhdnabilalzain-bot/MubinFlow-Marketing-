# Command deck (a2)

One glass dashboard floating in dark space. Rings show the order stage,
the five concepts, the change window and the approval clock. The camera
pushes in on every screen change. Real-time WebGL for space and rings;
the panels are ordinary DOM, so text stays crisp and selectable.

## Open it

    node lab/app-directions/a2/serve.mjs      # then open localhost:8099

ES modules need HTTP, so a static server is the only step. Add
`?lang=ar` for Arabic. Add `?state=loading|empty|error|offline` to see
the other states. Screens: `#/signin` `#/home` `#/chat` `#/concepts`
`#/payment` `#/progress` `#/approvals` `#/delivery` `#/support`.

## What is here

- `js/` app, motion (own spring), scene (three.js), one file per screen.
- `css/` tokens, base, deck, screens. `tokens.json` mirrors the tokens.
- `shots/` (WebP) every screen, phone and desktop, English and Arabic, at 2x.
- `video/reveal-60fps.mp4` the reveal and the sign-in to pick flow.
- `perf/` trace summary under 4x CPU throttle and phone emulation.
- `JUDGE.md` the vision sentence judged clause by clause.
- Tools: `shoot.mjs` (shots), `record.mjs` (video), `perf.mjs` (trace).

## Known gaps

- Pictures: `assets/art/c1..c5.jpg` are five different bottles and
  `plate.jpg` is the stone plinth behind the deck, all Nano Banana 3
  photographs (fal, through `tools/lib/preview-image.mjs` and the usage
  gateway; record in `internal/INT-a2-art2/usage.jsonl`, USD 0.47 of the
  0.5 cap). They were made from a plain dark reference so the shapes are
  free. Remake with `NODE_USE_ENV_PROXY=1 node --import tsx make-art.mjs`.
- Performance was measured on software GL, not a phone GPU.
- `vendor/three.module.min.js` is a minified third-party bundle (MIT),
  exempt from the 80-column rule.
