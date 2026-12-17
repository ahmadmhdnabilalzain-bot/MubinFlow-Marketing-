# Live run, 17 Dec 2026 (real tools, public pages, no sign-in)

- `node tools/web.mjs map https://horizonx.so --limit 20000`: 7140
  URLs, 6313 under /explore.
- All 3156 pages of the half read and parsed; 714 kept (non-sound).
- `node tools/capture.mjs <url> --out <dir> --video`: 714 pages (4 to
  5 at a time), 1 timeout (`signal-flashlight`) re-run and passed.
  Cookie banners closed with "Reject"; no sign-in, no bot check.
- `node --import tsx tools/visual-probe.mjs`: 4 pages.
- 254 preview mp4 from cdn.horizonx.so saved.
- Private push: 2428 files in `shots.sha256`, pulled back with all
  hashes matching.
- Cost: no paid model calls, capture compute only.
