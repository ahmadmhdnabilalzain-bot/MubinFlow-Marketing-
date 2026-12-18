# w-hx-c: HorizonX study, part c (everything but /explore items)

Rows: 1279 (1147 pages and files, 132 claims). Written by
`lab/w-hx-c/build-rows.mjs` into `org/horizonx-catalogue/c.json`.

## Counts per family

"Held" is a row where a file of ours does the same kind of thing and
nothing is missing; "partly" has a holder and a named gap; "gap" has no
holder yet. A gap names the unit that would close it.

| family | rows | held | partly | gap |
| --- | --- | --- | --- | --- |
| tool-editor | 358 | 0 | 358 | 0 |
| shader | 258 | 0 | 258 | 0 |
| other | 223 | 127 | 33 | 63 |
| claim | 132 | 27 | 45 | 60 |
| texture | 91 | 0 | 0 | 91 |
| mockup | 50 | 0 | 0 | 50 |
| cursor | 43 | 0 | 0 | 43 |
| sound | 27 | 0 | 27 | 0 |
| docs | 26 | 26 | 0 | 0 |
| agent-interface | 22 | 0 | 0 | 22 |
| component | 13 | 0 | 13 | 0 |
| template | 9 | 0 | 9 | 0 |
| game-asset | 8 | 0 | 0 | 8 |
| section | 5 | 0 | 5 | 0 |
| 3d-site | 4 | 0 | 4 | 0 |
| logo | 3 | 0 | 3 | 0 |
| orb | 2 | 0 | 2 | 0 |
| dashboard | 1 | 0 | 1 | 0 |
| design-system | 1 | 0 | 1 | 0 |
| ui-kit | 1 | 0 | 1 | 0 |
| icon | 1 | 0 | 0 | 1 |
| image-effect | 1 | 0 | 0 | 1 |

## Captures

- Pages with a picture or recording: 1142 of 1147.
- Pages with a recording of movement: 507.
- Editor pages whose controls, ranges and steps were read: 787.
- Not seen, by reason:
  - 1: MCP endpoint: needs sign-in, not called
  - 4: sign-in or payment page: not opened

Pictures and recordings are in the private references repository
(LEDGER 4nx); `lab/w-hx-c/shots.sha256` lists them by hash.

## Claims (family claim)

- positioning: 2
- catalogue: 2
- capability: 99
- terms: 17
- reach: 2
- tool: 10

## Units named by the gaps

| unit | rows |
| --- | --- |
| w-hx-tool-library | 344 |
| w-effects-frameworks | 269 |
| w-hx-texture-editor | 99 |
| w-hx-owner-4fq | 59 |
| w-hx-templates-library | 56 |
| w-hx-mockup-editor | 56 |
| w-hx-cursor-kit | 46 |
| w-hx-mcp-server | 37 |
| w-hx-orbs | 35 |
| w-hx-sound-library | 30 |
| w-hx-3d-library | 20 |
| w-hx-game-assets | 12 |
| w-hx-figma-output | 8 |
| w-hx-placeholder-logos | 6 |
| w-hx-app-connectors | 6 |
| w-hx-creator-program | 5 |
| w-hx-icon-library | 4 |
| w-library-search | 3 |
| w-hx-community | 2 |
| w-hx-svg-to-3d | 1 |
| w-hx-study-followup | 1 |

## The ten strongest things in this part that we do not have

Each names the kind of unit that would close it. Counts are HorizonX's
own (llms.txt, llms-catalog.txt and the pages).

1. **Agent interface (MCP).** Nine tools (search, inspect with every
   setting and range, export as HTML, Svelte or React, library search,
   download, DESIGN.md, quota), OAuth sign-in, a discovery file and
   eight client setup pages. Unit: build an MCP server for our own
   catalogue and agents (`w-hx-mcp-server`).
2. **Shaders, 251 live editors.** Palette, speed, scale, grain and
   direction controls, answer to the pointer, export as HTML, Svelte,
   React or an MP4 frame. We hold 12 effects with HTML export only.
   Unit: framework export plus a larger effect set
   (`w-effects-frameworks`).
3. **Tools, 354 tunable interactive components** (loaders, buttons,
   carousels, galleries, pointer physics) with a controls panel built
   from the component, Copy Prompt and Copy to Figma. Unit: a component
   generator with controls and three exports (`w-hx-tool-library`).
4. **Textures, 84 looks** (ASCII, dither, halftone, CRT) applied to the
   visitor's own image or video; export PNG, JPEG, MP4, PNG sequence,
   SVG, plain text or a web pack. Unit: an image and video effect editor
   (`w-hx-texture-editor`).
5. **Mockups, 46 3D scenes** (phones, laptops, tablets, watches, cards):
   pose, light, backdrop, 9:16 to 16:9 frames, keyframe timeline,
   PNG or JPG to 4096 px, MP4 to 1920 px, interactive embed. Unit: a
   browser mockup editor over device models (`w-hx-mockup-editor`).
6. **Cursors, 41 editors.** Trails, spotlights, characters; tune and
   export as HTML, Svelte or React. Unit: a cursor effect kit
   (`w-hx-cursor-kit`).
7. **Figma output.** Real-layer Figma files, copy-to-Figma from any
   component or shader, a Figma Community plugin. Unit: Figma writer and
   plugin (`w-hx-figma-output`).
8. **Sound library, 4,853 sounds** (CC0, WAV and MP3, played in the
   browser). We generate a sound to order. Unit: a browsable licensed
   library with preview (`w-hx-sound-library`).
9. **3D: 520 glTF models, 33 three.js environments, SVG to 3D** (GLB or
   HTML scene, 15 materials). Units: `w-hx-3d-library`,
   `w-hx-svg-to-3d`.
10. **Game assets (121), icon libraries (12), Logoipsum (75 placeholder
    logos with editor).** Units: `w-hx-game-assets`,
    `w-hx-icon-library`, `w-hx-placeholder-logos`.

Also open: desktop app and Claude and ChatGPT apps
(`w-hx-app-connectors`), creator and affiliate programmes
(`w-hx-creator-program`), a free shadcn registry of drops, two editors
named in llms.txt with no public page (`w-hx-study-followup`), and eight
language versions outside the UAE (`w-hx-owner-4fq`: the owner decides,
LEDGER 4fq).

## Where we hold or lead

- DESIGN.md per brand with rules (`packages/brand-kit/src/design-md.ts`)
  matches the `get_design_md` tool.
- Reduced motion, off-screen pause and a still fallback are built into
  the effect export (`packages/site-shaders/src/export.ts`), matching
  HorizonX's stated house rules for Copy Prompt output.
- Safe upgrade of an existing site (`packages/site-workspace`) matches
  the "upgrade this landing, leave the pricing alone" example.
- Sound to order (`packages/media-gen/src/eleven-sound.ts`) and loudness
  measured mixes (`packages/piece-make/src/sound.ts`).
