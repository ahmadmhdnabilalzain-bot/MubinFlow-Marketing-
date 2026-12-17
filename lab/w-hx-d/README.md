# w-hx-d: HorizonX editors and tools (part d)

Sitemaps: `sitemap-editors.xml` (456) and `sitemap-tools.xml` (397), 853
URLs, 17 Dec 2026. This folder holds the rows of the third of the list
that this session took (index % 3 == 0 in `urls.txt`) and every other
URL it had already reached before the list was split. Workers d2 and d3
write the rest; merge by `url`.

Rows: `org/horizonx-catalogue/d.json`. Pictures and clips: `shots/`
(git-ignored), held privately by hash in `shots.sha256`.
Rebuild: `node harvest.mjs urls.txt --mod 3/0`, `node copy-pass.mjs`,
`node build-catalogue.mjs` (it refuses a held file that is missing, a
row with neither `ours` nor `gap`, and any JSON line over 80).

## What was read for every row
- In a browser (1100x700 desktop, 390x844 phone, no sign-in): every
  range with its group, min, max, step and default; selects, choices,
  colours, file slots; the export dialog (the Export button was clicked
  once, never signed in; where the page said "Members only" or
  "membership" the row says so and nothing was got round).
- Behaviour, measured: the stage is captured before and after load,
  hover, click, drag and scroll; the row gives the share of the stage
  that changed (above 0.05% counts as a change).
- Words: the licence and price sentences from the page's own HTML.
- A 10 second recording per page of that interaction run.

## Counts
| family | rows | technique held | gap | controls | ranges | export gated | reacts |
|---|---|---|---|---|---|---|---|
| cursor | 15 | 8 | 15 | 31 | 0 | 15 | 15 |
| logo | 26 | 26 | 26 | 0 | 0 | 0 | 26 |
| mockup | 16 | 8 | 16 | 133 | 105 | 0 | 16 |
| shader | 136 | 93 | 136 | 2450 | 1536 | 113 | 134 |
| tool-editor | 120 | 85 | 120 | 1473 | 715 | 118 | 112 |
| texture | 84 | 41 | 84 | 1465 | 767 | 84 | 16 |
| total | 397 |

"technique held" means a file of ours does the same kind of effect
(matched by technique name; I read each file header, not each row). It does NOT mean we hold the editor: every row
also carries a `gap` for that, because we have no live editor with
controls and exports in any family. So held vs gap is: 0 rows fully
held; the technique is held in the share shown above.

## What HorizonX offers here (from the rows)
- Shaders (251): live WebGL looks, 8 groups (gradients 89, dither and
  print 60, light 29, waves 21, glass and metal 27, lines 19, particles
  5, ripples 1). About 13 controls each. Export: MP4 up to 4K at
  12 to 60 fps, 5 to 15 s; or source as HTML, Svelte, React.
- Textures (84): image or video in, effect out (ASCII 12, dither text
  17, halftone, riso, CRT, holo and more). Export: PNG, JPEG, SVG, TXT,
  web pack (ZIP), MP4, PNG sequence; image size to 1080 and above.
- Mockups (46): 18 screens, 15 packaging, 6 brand and print, 3 apparel,
  4 outdoor. Controls: object, camera, lights, background, device,
  shadow, effects, motion. Export PNG, JPG, MP4, HTML embed, frame
  ratios, 1x or 2x, transparent background.
- Cursors (42): 41 effects in four groups; copy as HTML, Svelte or
  React; export is members only.
- Tools (354): components tuned live (loaders 50, buttons 20, carousels,
  orbs, pointer physics, scroll). Copy as HTML, React, or a shadcn
  registry command, Copy to Figma, Copy Prompt, MCP; export members
  only.
- Logos (75): free placeholder logos, copy as SVG, open in editor.
- SVG to 3D (1): any SVG to a 3D model with materials, lighting, grass
  or fibre surfaces; export GLB, HTML, SVG.
- Licence shown: exports come with membership and a commercial
  licence; logos are free to use as a placeholder; some 3D models in
  mockups are CC BY 4.0 with credit.

## The ten strongest things we do not have (and the unit that closes it)
1. Shader editor with controls and ranges and MP4, React, Svelte
   export (251 pages, about 2,450 controls). Unit: an editor over
   `packages/site-shaders` with a render-to-video exporter.
2. Image or video to effect editor (ASCII, dither, halftone, riso,
   CRT) with SVG, TXT, PNG sequence and web pack export. Unit: a
   GPU-or-canvas effect engine plus an exporter, new package.
3. Mockup studio: phones, laptops, packaging, apparel, signage with
   camera, lights, shadow, motion, transparent PNG and video. Unit: a
   three.js scene editor fed by `scene-kit` products and Blender.
4. Cursor library: 41 effects tuned live and copied as code. Unit:
   effects built on `interact/cursor.ts` plus a code exporter.
5. SVG to 3D: live extrusion with materials and GLB export. Unit:
   an editor over `scene-kit` mesh and the Blender logo playbook.
6. Component library of 354 tuned-live pieces with HTML, React and
   registry export. Unit: a component pack with a registry builder
   over `library/shadcn` and `site-runtime`.
7. Agent hand-off: Copy Prompt, MCP and a per-agent prompt (Claude
   Code, Codex CLI, Cursor) for each piece. Unit: prompt export and an
   MCP surface in the library.
8. Placeholder logo library with copy SVG and recolour (75 pieces).
   Unit: a catalogue of grid-built marks from `vector-kit`.
9. Look catalogue of named presets at this scale (hundreds of
   colourways of a few engines). Unit: preset generators with
   brand-aware palette picking.
10. Deterministic video export of a live look (4K, 60 fps, 15 s,
    opaque) and transparent image export. Unit: a render service that
    reuses `engines/` and `media-studio`.

## Limits
Behaviour is measured on one run each (software WebGL, so some pages
that animate only on a GPU read as still). Colourway shaders share an
engine; the rows still differ in defaults. d2 and d3 cover the rest.
