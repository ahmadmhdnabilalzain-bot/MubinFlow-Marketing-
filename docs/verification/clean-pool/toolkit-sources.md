# Sources for the kit's code pages (24 December 2026)

## Libraries

- Version, licence name, last publish: `npm view <name>` on the registry.
- Licence text read in each installed package: rapier3d-compat LICENSE
  (Apache 2.0), spark LICENSE (MIT), maplibre-gl LICENSE.txt (BSD 3).
- Holes: `pnpm audit --json` listed 5 advisories in the repository, none on
  these four or their dependencies.
- Alive: publish dates above. No issue tracker was read.

## Weights

esbuild minified, then gzip, on the recipes: three.js glass about 190 KB;
physics about 1.8 MB in all; splats about 1.1 MB in all; map script 262 KB,
its worker 144 KB, its style sheet 10 KB.

## Runs

- Every script block on `kit/code-*.md` was cut from the page, built and
  opened in Chromium with software WebGL at 1440x900 and 390x844, and the
  pictures looked at. No phone, no graphics card, no Safari or Firefox:
  frame rates there are unknown.
- `tools/kit-pages.test.mjs`: written first and seen to fail; then it
  caught a missing data file before passing 4 of 4.
- Found by running: a second three.js (0.180.0 at the repository root)
  made the splats blank; a scroll film stuck on frame one on a server
  without byte ranges; a map without its style sheet lost its pin.
- Model preparation: a 53,260 byte bottle gave 11,856 (meshopt) and 7,560
  bytes (draco, 1603 of 1664 triangles).
- The sound button reported a running audio context; nobody listened.

## Only the maker's word

Capture files in Spark; maps from real shapes; anything a library's own
documentation says that no recipe here does.

## Fresh reader (done-when)

A sub-agent with only `kit/` and the build page, and an invented business (a
glass studio in Sharjah), built a page with a turnable glass piece, Arabic in
3D and a map pin, without asking anything. It rendered at 1440 and 390 and
dragged; the reader judged it only passable: three demo blocks rather than a
designed page. It found the Arabic cropping again after a resize (fixed and
rerun with a resize), and gaps in the build command, serving, two scenes on
one page, the map's file path and turnable glass (now written). Not rerun by
a second fresh reader. Still open: no recipe stops a three.js loop off screen
or gives its still picture, and no recipe composes a whole page.
