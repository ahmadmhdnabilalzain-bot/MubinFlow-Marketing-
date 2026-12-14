# cap-scrollseq lab

Pre-rendered scroll sequences: a self-made product film rendered
offline, shipped as frame sets and as video, scrubbed by Lenis.
Recipe: `skills/web-developer/library/craft/cap-scrollseq.md`.

- `npm install`, `npm run dev` (port 4711).
- Render: `npm run render -- desk` and `-- phone` (PNG into `raw/`,
  git-ignored). Needs Playwright (`NODE_PATH=$(npm root -g)`).
- Encode: `npm run encode` (ffmpeg: AVIF, WebP, VP9, H.264).
- Shots: `npm run shots`; contact sheets `tools/sheet.sh <page> <w>`.
- Numbers: `npm run measure` writes `shots/measure.json`.
- Pages: `01-frames`, `02-video`, `03-beats`. Add `?hud=1`.
- Licences: `LICENCE.md`.
