# U23 live scenario (16 Dec 2026)

Real tool: `node tools/site-bar-check.mjs <url>` (the CLI over the same
`runBar` that `site_check` calls). Real page: the spatial-starter
template, built with `vite build` and served from `dist/`.

## Built page: `live-built-spatial-starter.txt`

The page has a WebGL canvas (`canvas` PASS). The new gates found
three real faults in the template: the scene keeps drawing under
reduced motion (47 draws in 1 s), the pointer is hidden under reduced
motion, and text is pure white. Not fixed here: the template is not a
U23 file.

## One page per fault (`faults-raw.txt`)

Fixture pages, each with one fault, run through `runDesign` in real
Chromium: no canvas (FAIL canvas), no still and a drawing scene
(FAIL static fallback), black fill and black WebGL clear colour (FAIL
pure black or white), a fixed cover named preloader at 2.5 s (FAIL
preloader), `cursor:none` on touch and reduced motion (FAIL cursor).
The clean page passes all five.
