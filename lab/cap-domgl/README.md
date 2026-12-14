# cap-domgl lab

DOM-to-WebGL sync: real `<img>` in the page, one fixed canvas draws them.
Run: `npm install && npm run dev` then open `/?engine=ogl` or
`/?engine=three`. Add `&gl=off` for the plain DOM path.
Shots: `NODE_PATH=$(npm root -g) node tools/shoot.mjs` (server running).
Recipe: `skills/web-developer/library/craft/cap-domgl.md`.
Shots are curated JPEGs; the script writes PNGs (git-ignored).

Images: none committed. Run the 8 jobs in `jobs.json` (Z-Image-Turbo,
960x1200, seeds 3900-3907) with `tools/gpu.mjs` (branch
claude/agent-toolbox) into `assets/generated/` (git-ignored); the page
reads `/assets/generated/dune-0N.jpg`. Until then tiles are empty.
The committed `shots/` were taken with earlier procedural placeholder
images: they prove the mechanics (sync, warp, ripple, hero), not the art.
