# cap-camera lab

Cinematic camera choreography: Theatre.js path, product reveal,
portrait framing. Recipe: `skills/web-developer/library/craft/
cap-camera.md`.

- `npm install`, `npm run dev` (port 4711). Add `?studio` for Theatre
  Studio (dev only), `?tier=high|low|poster`, `?still=N` to pin a
  chapter, `?bare` to hide the copy.
- `node tools/author.mjs`: write `public/state/*.json` from the key
  tables (`src/rig/chapters.js`, `REVEAL_ROWS` in `src/rig/author.js`).
- `node tools/shoot.mjs 01-path` (also `02-reveal`, `03-portrait`):
  1440 and 375 stills into `shots/`. `BARE=1 OUT=public/stills` writes
  the reduced-motion stills without copy.
- `node tools/check.mjs`: void rule at four phone sizes plus a scroll
  sweep; exits 1 on failure.
- `node tools/extra.mjs`: reduced-motion full-page shots.
- Playwright is global: run with `NODE_PATH=$(npm root -g)` if needed.
- Assets: see `LICENCE.txt`.

Pages: `01-path` (four chapters), `02-reveal` (screen settle),
`03-portrait` (always portrait-framed).

Models: four CC0 Poly Haven glTF objects (`tools/fetch-models.py`),
licences in `LICENCE.txt`. Page chrome (grain, curtain, nav, cursor,
mega type): `src/rig/chrome.js` and `src/chrome.css`.
`tools/mkpages.py` writes the two path pages.
