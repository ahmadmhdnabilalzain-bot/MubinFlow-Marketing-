# Live run, 17 Dec 2026 (real tools, public pages, no sign-in)

- `node tools/web.mjs map https://horizonx.so --limit 20000`: 7140
  URLs, 6313 under /explore. Part b = sorted entries 3158 to 6313.
- Every part-b page read once over HTTPS (3156 pages: 3153 status 200,
  3 status 404). Parsed by `lab/w-hx-b/extract.mjs`.
- `node tools/capture.mjs <url> --out <dir> --video`: 401 pages, 4 at a
  time, 0 failures (`capture-one.sh`). Cookie banners closed with
  "Reject"; nothing passed a bot check or sign-in.
- `node --import tsx tools/visual-probe.mjs`: 4 pages.
- Previews: 2439 mp3 and 254 mp4 from cdn.horizonx.so, 0 missing
  (`previews-missing.log`).
- Private push: 3928 files in `shots.sha256`; `references.mjs pull`
  restored all 3928 with matching hashes, 0 missing, 0 refused.
- Cost: no paid model calls, capture compute only.
