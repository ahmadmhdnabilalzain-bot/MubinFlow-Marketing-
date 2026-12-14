# cap-domgl lab

DOM-to-WebGL sync: real `<img>` in the page, one fixed canvas draws them.
Run: `npm install && npm run dev` then open `/?engine=ogl` or
`/?engine=three`. Add `&gl=off` for the plain DOM path.
Shots: `NODE_PATH=$(npm root -g) node tools/shoot.mjs` (server running).
Recipe: `skills/web-developer/library/craft/cap-domgl.md`.
Shots are curated JPEGs; the script writes PNGs (git-ignored).

Images: `public/img/dune-*.jpg` are procedural PLACEHOLDERS from
`tools/make-images.py`. `jobs.json` holds the Z-Image-Turbo prompts to
replace them (same ids and sizes, so no code changes). Not yet run.
