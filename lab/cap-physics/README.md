# cap-physics lab

Vite + three + Rapier demos for the physics and tactile recipe in
`skills/web-developer/library/craft/cap-physics.md`.

- `npm install`, `npm run dev` (port 4711). Pages: `01-pile`,
  `02-repel`, `03-magnetic`, `04-cards`, `05-bench`.
- Stills: `NODE_PATH=$(npm root -g) node tools/shoot.mjs [demo...]`
  (demos in `tools/demos.mjs`; writes `shots/`, needs the dev server).
- Posters: `node tools/poster.mjs` (writes `public/posters/`).
- Test hooks: `?tier=high|low|poster`, `?manual=1` (no loop; use
  `window.__phys.advance(s)` or `window.__cards.advance(s)`).
- Licences: see `LICENCE.txt`. Software GL needs `?tier=high`.
