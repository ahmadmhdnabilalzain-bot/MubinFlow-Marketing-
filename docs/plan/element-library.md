# Element library plan (LEDGER 4tl, 4tj, 4tk)

Planning only: no picture, shader or model is made by this note.
Goal: an element library of our own, broader than HorizonX's, that our
makers draw on to design each client's work from the brief. It is
never sold, packed or offered as a download (4tj). Game assets are out
(4tk). Nothing of HorizonX's is copied: no code, shader, model or
picture of theirs is used (4mt).

## 1. What HorizonX covers

Counts are the public sitemap entries, read 20 December 2026
(`horizonx.so/sitemap.xml`, free web read). Quality marks are from the
page captures of tools, shaders, mockups, 3D environments, explore,
cursors and textures, held in the private references repo.

- Tools (live, tunable UI elements): 354. Families on the page: UI/UX
  (loaders, buttons, thinking states, hover, checkbox, orbs, tooltips,
  switches, inputs, selectors, pagination, cards, brands, menus,
  accordions, AI, range sliders, steppers, testimonials, charts,
  breadcrumbs, modals) and 3D and perspective (carousels, spheres).
- Shaders (editable, tunable live): 251. Families: particles,
  gradients, lines, ripples, waves, light.
- Textures (image effects, editable): 84.
- Logos: 75. Cursors: 42. SVG to 3D: 1 tool.
- Mockups: 46. Families: screens, packaging, brand and print, apparel
  and merch, outdoor and events.
- 3D models: 520. 3D environments: 33 (landscapes, water and coasts,
  skies and space, interiors, abstract).
- Products by shelf: UI and UX 163, code 258, assets 65, icons 12 sets,
  branding 16, design systems 31, vibe coding 16, sounds 4,853, game
  assets 121. Collections: 110.
- Quality marks: every piece is lit and finished like a studio render;
  glass, chrome and liquid-metal materials; photographic skies and
  planets; each piece opens live; export at 2K and 4K; named looks;
  consistent card design and filters; search; commercial licence.

Not ours to match: game assets (4tk); design systems, branding packs,
code and vibe-coding packs (sold packs, 4tj). Open for the lead:
sounds (4,853 entries, not in the owner's list for 4tl).

## 2. What we have (counted from files, to be recounted by LIB-0)

- Shader looks: 251 in `packages/shader-library/src/looks/looks.json`,
  on 10 base shaders. Image effect looks: 84 in
  `packages/image-effects/src/looks.json`.
- Cursors: about 41 in `packages/cursor-library/src/cursors`.
- Logo marks: about 75 in `packages/logo-library/src/marks-*.ts`.
- UI elements: 15 section files and about 44 icons in
  `packages/ui-library`. No tunable element catalogue.
- Mockups: 11 model files in `packages/mockup-studio/src/models`; the
  scene count is not catalogued.
- 3D models and environments: five model files and an environment
  builder in `tools/lib/asset-3d`; terrain in `packages/scene-kit`.
  Counts are not catalogued.
- Sounds: `tools/sound-library.mjs`; not counted.

The numbers equal or near HorizonX's for shaders, textures, cursors and
logos. Count is not quality: those looks have no standing verdict
(4tl). The real gaps are tools and UI elements, 3D models, 3D
environments, mockups, icons and one place that lists everything.

## 3. Targets, by kind

A target is more than theirs, so the library is broader. Each kind is a
count in one catalogue and a test that fails until it is reached.

- UI elements (tools): target 400 (theirs 354); ours about 15 sections.
- 3D models and props: target 600 (theirs 520); ours not catalogued.
- 3D environments: target 40 (theirs 33).
- Mockup scenes: target 60 (theirs 46).
- Shader looks: keep 251, target 300 (theirs 251), after quality
  review.
- Image effect looks (textures): keep 84, target 100.
- Cursors: keep about 41, target 50 (theirs 42).
- Icon sets: target 20 sets (theirs 12).
- Logo marks: keep about 75, target 90 (theirs 75); shared with the
  logo service.
- SVG to 3D: one maker that turns a client mark into a lit 3D object.

## 4. Made by us, through the flow

Every element is made through the coded flow with a record (4lc), not
by hand. The made-by path per kind:

- Orbs, blobs, spheres, glass and chrome objects: pictures from Nano
  Banana 3 through the usage gateway (`image-gateway`, 4sg). Code-drawn
  decorative 3D is banned (`decorative-3d`, 4sz).
- 3D models, props, environments: the Blender engine
  (`engines/blender-image`) and the asset pipeline in
  `tools/lib/asset-3d`, exported as glb with a budget file.
- Shaders and looks: GLSL in `packages/shader-library`, with the
  WebGL budget gate (`webgl-budget`: pause off screen, DPR cap 2,
  reduced-motion fallback).
- UI elements: code in `packages/ui-library`; no hand-drawn SVG art
  (`svg-art`: an svg over 28 px fails).
- Textures: engines in `packages/image-effects` on gateway sources.
- Cursors: `packages/cursor-library`. Mockups: `packages/mockup-studio`
  with Blender scenes. Icons: sets under the svg and emoji bans.
- Logo marks: `packages/logo-library`, with the logo service's gates.

## 5. Checks every element must pass

- `node tools/check-ui-bans.mjs` clean (4sd to 4sz): void colour,
  no neon, no stock photo, no emoji icons, Arabic rules, banned fonts.
- Catalogue record: id, kind, family, made-by path, date, cost in
  USD from the metered gateway, source of every input, licence note
  (ours, never sold), size and performance budget.
- Not copied: no input from a rival capture; checked against the
  refused-references list (`tools/refused.test.mjs`).
- Looks right on phone and desktop; reduced-motion and DPR rules.
- Arabic text, where any, passes the Arabic gate (formal, no
  tracking).
- Quality: a picture judge on the floor scale, held until judging is
  lifted (4sm). Until then every element stands at "ready to judge".
- Never sold: no route, page, zip or API lists the library as a
  download or pack; a test scans for it (like the 4tj maker test).

## 6. Units for workers (file sets do not overlap)

- LIB-0, S: one catalogue file `org/element-library.json` and its
  reader `tools/lib/element-library.mjs`; recount every kind above;
  count-target test and never-sold test. Does first; others add rows.
- LIB-1, M: shader looks to 300 and the quality pass of the 251.
  Files: `packages/shader-library/**`.
- LIB-2a, L: UI elements, forms, inputs, controls, loaders, states
  (target 130). Files: `packages/ui-library/src/elements/forms/**`.
- LIB-2b, L: cards, carousels, galleries, menus, navigation (target 130).
  Files: `packages/ui-library/src/elements/layout/**`.
- LIB-2c, L: data, charts, assistants, motion and feedback (target 140).
  Files: `packages/ui-library/src/elements/data/**`.
- LIB-3a, L: 3D models, products and devices (target 200). Files:
  `tools/lib/asset-3d/models-products.mjs`, `models-devices.mjs`.
- LIB-3b, L: 3D models, interiors, cafe and nature (target 200). Files:
  `models-interior.mjs`, `models-cafe.mjs`, new `models-nature.mjs`.
- LIB-3c, L: 3D models, abstract and objects (target 200). Files:
  `models-abstract.mjs`, new `models-objects.mjs`.
- LIB-4, M: 3D environments to 40. Files: `tools/lib/asset-3d/envs.mjs`,
  `env-parts.mjs`, `packages/scene-kit/src/terrain/**`.
- LIB-5, M: mockup scenes to 60 across the five families. Files:
  `packages/mockup-studio/**`.
- LIB-6, S: image effect looks to 100. Files: `packages/image-effects/**`.
- LIB-7, S: cursors to 50. Files: `packages/cursor-library/**`.
- LIB-8, S: icon sets to 20 and the icon rules. Files:
  `packages/ui-library/src/icons*.tsx`.
- LIB-9, M: logo marks to 90 with the logo service. Files:
  `packages/logo-library/**`.
- LIB-10, M: SVG to 3D maker. Files: `tools/svg-to-3d.mjs`,
  `packages/vectorise/**`.
- LIB-11, M: how makers pick: the order's concept asks the catalogue
  for elements by family and mood; no stored layout is offered (4tj).
  Files: `tools/lib/website-makers.mjs` only the picker call, and
  `packages/marketing/src/marketing/services/concept-pick.ts` (new).

Order: LIB-0 first; LIB-1 to LIB-10 in parallel after it; LIB-11 when
two kinds are in. LIB-3a to 3c and LIB-2a to 2c each own their own
folder or files so branches do not meet.

## 7. Cost and time

The gateway images and renders are paid calls: each unit estimates its
cost with the cost tool before it runs and stays under the cap the lead sets. Judging stays held (4sm).

## 8. Decisions for the lead

- Sounds: 4,853 entries on their shelf; not in the 4tl list. Add a
  target or skip.
- Whether LIB-2 counts (400 UI elements) are right, or a smaller set
  with a higher finish is better.
- Where the picker (LIB-11) belongs once the website makers are
  stable.
