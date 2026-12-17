# w-hx-b: HorizonX /explore, second half (study, 17 Dec 2026)

Rows: `org/horizonx-catalogue/b.json` (3156 rows, one per page).
Pictures, recordings and sounds: private references repository,
listed in `lab/w-hx-b/shots.sha256` (3928 files; pull with
`node tools/references.mjs pull lab/w-hx-b/shots.sha256`).

## Split
The live site map today lists 6313 /explore URLs (the brief said 748;
the map tool's own list changes between runs). Sorted, part a takes the
first ceil(6313/2) = 3157, ending at `low-dwarf-upset-04-voice`. Part b
is the next 3156, from `low-dwarf-upset-05-voice` to the end
(`zip-04-inventory-sound`). If part a counted a different map, the
boundary moves and the overlap must be reconciled by the lead.

## Row conventions
JSON lines may not pass 80 columns, so `url` is always `[base, slug]`
and any long text is a list of chunks: join with `''`. `capture.files`
are names inside `lab/w-hx-b/shots/<slug>/`. `holds` is `partial` for
every real row: nothing in this part is held as a finished catalogue
item; `ours` lists what we hold of that kind of thing and `gap` what is
missing, with the unit that would close it.

## Counts
| family | pages | paid (Premium) | notes |
|---|---|---|---|
| sound | 2439 | 0 | 1466 sounds, 458 effects, 342 voices, 52 loops; WAV+MP3 |
| game-asset | 329 | 1 | 292 glTF PBR props, 18 GLB/FBX/Blender, 19 game UI |
| shader | 113 | 113 | React + TypeScript + WebGL2, 77 props each |
| template | 100 | 33 | 34 landing pages, 30 Figma app screens, SaaS, AI |
| section | 42 | 23 | heroes, footers, sections, testimonials |
| dashboard | 24 | 17 | 15 Figma, 8 HTML/CSS/JS |
| 3d-site | 20 | 20 | three.js environments, simulators |
| image-effect | 20 | 0 | imagery packs |
| other | 18 | 3 | 13 stock motion videos, 1 gallery, 3 pages return 404 |
| component | 15 | 7 | |
| design-system | 14 | 1 | industry design systems |
| logo | 10 | 4 | brand identity packs |
| ui-kit | 6 | 5 | |
| icon | 5 | 0 | open icon sets |
| cursor | 1 | 1 | hover trail hero |

Price: 1797 pages "included with every membership", 1128 of them also
under a CC0 licence (free to use), 228 marked Premium, 3 not seen.
Licence on every member item: personal, client and commercial use,
modify and adapt, no resale or redistribution of the source files, no
sharing of account access.

Held vs gap: held 0 whole, partial 3153, no holder 3 (the 404 pages).
Every family has a holder for making one on request; none has the
finished, browsable, exportable library.

## Seen and not seen
- 385 non-sound, non-prop pages: desktop and phone first screens plus a
  scroll recording each (`--video`). Full-page stills and section
  crops were dropped to keep the private push small.
- 16 exemplar pages (8 sound, 8 prop) captured the same way; the other
  sound and prop pages share the template, noted per row.
- All 2439 preview mp3 and all 254 preview mp4 the pages link on the
  public CDN are saved (what the ear and the moving eye get).
- Hover and cursor: the page-level probe (`tools/visual-probe.mjs`)
  ran on 4 pages (hover trail hero, a particle simulator, a 3D
  environment, a shader). It covers the site's own hover, menu, phone
  widths and footer; the product's own hover and cursor behaviour is
  seen only in the preview recordings, not tried live. No product
  controls are open without a sign-in, so shader prop ranges are
  recorded as stated ("77 props") and not measured.
- 3 pages (`maximize-02-ui-sound`, `maximize-04-ui-sound`,
  `maximize-06-ui-sound`) return 404: not seen.

## The strongest 10 things we do not have (and the unit that closes each)
1. Ready sound library, 2439 pieces: WAV + MP3 pair, licence and README
   per file, voice packs of hundreds, loops. Unit: sound-library
   (generate and curate, licence record, browse index).
2. 3D prop library, 329 real-scale PBR glTF and GLB/FBX/Blender files.
   Unit: 3d-prop-library (Blender + asset-pipe at volume, budget check).
3. WebGL2 shader components as React exports with 77 props each (113).
   Unit: w-effects-frameworks plus a shader prop editor.
4. Figma-source deliverables (84 pages: dashboards, app screens,
   sections). Unit: figma-export (design to Figma file, components).
5. Procedural three.js environments (20: meadow, water, interiors,
   skies). Unit: env-3d.
6. Game UI screens as working HTML + PNG/SVG at 1x and 2x (19). Unit:
   game-ui.
7. Industry design systems (14). Unit: design-system-library.
8. Stock motion clips (13 MP4) and imagery packs (20). Unit:
   motion-clip-library and imagery-pack.
9. Open icon sets (5). Unit: icon-set.
10. Brand identity packs with mockups (10). Unit: brand-pack.

## Live run
`lab/w-hx-b/live-run.md`.
