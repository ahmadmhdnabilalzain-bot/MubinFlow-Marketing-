# craft-3d lab

Vite + three.js demos, one per technique. Recipes live in
`skills/web-developer/library/craft/`.

- `npm install`, then `npm run dev` (port 4701).
- Captures: `NODE_PATH=$(npm root -g) node tools/shoot.mjs`
  (Playwright, SwiftShader; writes `shots/`).
- Posters: `node tools/poster.mjs`. Clay stills: `node tools/clay.mjs`.
- Scroll test: `node tools/scroll-check.mjs`.
- Screens: `node tools/make-screens.mjs`.
- Assets are CC0 (Poly Haven); see `public/models/camera/LICENCE.txt`.
