# w-hx-b: HorizonX /explore, second half, no sounds (17 Dec 2026)

Rows: `org/horizonx-catalogue/b.json` (714 rows, one per page).
Pictures and recordings: private references repository, listed in
`lab/w-hx-b/shots.sha256` (2428 files; pull with
`node tools/references.mjs pull lab/w-hx-b/shots.sha256`).

## Scope
The live map lists 6313 /explore URLs. Sorted, part a owns the first
half and every sound page (4853, final lead rule). Part b is the
non-sound pages from `low-dwarf-upset-05-voice` onward: 714 rows.
The 3 pages that returned 404 were sound pages and are dropped. Sound
rows and files were removed; part a's earlier copies of my sound
previews remain in the private repository (an unused leftover).

## Row conventions
JSON lines may not pass 80 columns, so `url` is always `[base, slug]`
and any long text is a list of chunks: join with `''`. `capture.files`
are names inside `lab/w-hx-b/shots/<slug>/`. `holds` is `partial` for
every row: nothing here is held as a finished catalogue item; `ours`
lists what we hold of that kind of thing and `gap` what is missing,
with the unit that would close it.

## Counts
| family | pages | Premium |
|---|---|---|
| game-asset | 329 | 1 |
| shader | 113 | 113 |
| template | 100 | 33 |
| section | 42 | 23 |
| dashboard | 24 | 17 |
| 3d-site | 20 | 20 |
| image-effect | 20 | 0 |
| component | 15 | 7 |
| other (stock motion, gallery) | 15 | 3 |
| design-system | 14 | 1 |
| logo | 10 | 4 |
| ui-kit | 6 | 5 |
| icon | 5 | 0 |
| cursor | 1 | 1 |

Price: 292 CC0-licensed (free to use; download shown as included with
membership), 194 included with every membership, 228 Premium.
Licence on member items: personal, client and commercial use, modify
and adapt, no resale of the source files, no account sharing.
Held vs gap: 0 whole, 714 partial. Every family has a holder for
making one on request; none has the finished, browsable, exportable
library.

## Seen and not seen
- All 714 pages have their own full capture: desktop and phone first
  screens and a scroll recording (`--video`). Full-page stills and
  section crops were dropped to keep the private push small.
- 254 preview mp4 files the pages link on the public CDN are saved
  beside them (the product's own motion).
- Hover and cursor: `tools/visual-probe.mjs` ran on 4 pages. It covers
  the site's own hover, menu, phone widths and footer; the product's
  own hover and cursor behaviour is seen only in the recordings.
  Controls need a sign-in, so shader prop ranges are recorded as
  stated ("77 props"), not measured.

## The strongest 10 things we do not have (and the unit that closes each)
1. 3D prop library: 329 real-scale PBR glTF and GLB/FBX/Blender
   files. Unit: 3d-prop-library.
2. WebGL2 shader components as React exports, 77 props each (113).
   Unit: w-effects-frameworks plus a shader prop editor.
3. Figma-source deliverables (84: dashboards, app screens, sections).
   Unit: figma-export.
4. Procedural three.js environments (20: meadow, water, interiors,
   skies). Unit: env-3d.
5. Game UI screens as working HTML + PNG/SVG at 1x and 2x (19). Unit:
   game-ui.
6. Industry design systems (14). Unit: design-system-library.
7. Ready templates (100 landing pages, SaaS, AI, app screens). Unit:
   template-library.
8. Stock motion clips (13 MP4) and imagery packs (20). Unit:
   motion-clip-library and imagery-pack.
9. Open icon sets (5). Unit: icon-set.
10. Brand identity packs with mockups (10). Unit: brand-pack.

## Live run
`lab/w-hx-b/live-run.md`.
