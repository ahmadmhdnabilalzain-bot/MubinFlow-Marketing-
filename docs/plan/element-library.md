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

## 2. What we have (recounted from source by LIB-0, 20 December)

The recount is `recount()` in `tools/lib/element-library.mjs`; the
numbers are in `org/element-library.json` (`existing`) and a test fails
if they drift. They are counted, not checked, so none counts as passed.

- UI elements: 51 specs in `packages/ui-library/src/specs`, in eight
  families. Theirs: 354.
- Shader looks: 251 (`packages/shader-library`, on 32 base shaders).
- Image effect looks: 84. Cursors: 41. Logo marks: 75.
- Icon sets: 1 (about 44 icons). Theirs: 12 sets.
- Mockup scenes: 46 models in `packages/mockup-studio`.
- 3D models: 31 in `tools/lib/asset-3d`. Theirs: 520.
- 3D environments: 5. Theirs: 33.
- Sounds: 154, made in code (`tools/sound-library.mjs`, eight kinds,
  loudness-checked). Theirs: 4,853. Sound made in code is our own and
  is allowed, as is the gateway sound model; the 154 are kept and count
  once they pass the six checks.
- SVG to 3D: none.

Count is not quality: no look has a valid verdict (4tl). The real gaps
are UI elements, 3D models, 3D environments, icon sets, sounds and
one place that lists everything (now `org/element-library.json`).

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
- Sounds: target above 4,853 (set at 5,000), built in stages (LIB-12).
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
- LIB-12, L: sound effects and UI sounds through the gateway's sound
  model only, in stages toward 5,000; only sounds that pass the checks
  count. Files: `tools/lib/sound/**`, `tools/sound-library.mjs`.
- LIB-11, M: how makers pick: the order's concept asks the catalogue
  for elements by family and mood; no stored layout is offered (4tj).
  Files: `tools/lib/website-makers.mjs` only the picker call, and
  `packages/marketing/src/marketing/services/concept-pick.ts` (new).

Order: LIB-0 first; LIB-1 to LIB-10 in parallel after it; LIB-11 when
two kinds are in. LIB-3a to 3c and LIB-2a to 2c each own their own
folder or files so branches do not meet.

## 7. Cost and time

The gateway images and renders are paid calls: each unit estimates its
cost with the cost tool before it runs and stays under the cap the
lead sets. Judging stays held (4sm).

## 8. Decisions made by the lead (20 December)

- Sounds are in scope (not excluded by 4tk): unit LIB-12, gateway
  sound model only, target above their 4,853, built in stages.
- 400 UI elements and a high finish: an element counts toward a
  target only once it passes every check in section 5. Finish is
  never traded for count.
- LIB-11 waits until two kinds are in, and belongs to the
  website-maker worker (W-H). It is the one reader of the catalogue
  that the never-sold test allows
  (`packages/marketing/src/marketing/services/concept-pick.ts`).

## 9. LIB-0 (built)

- `org/element-library.json`: the kinds, theirs, targets, made-by path,
  unit and recount. `org/element-library/<kind>.json`: the records of
  elements; each unit owns its kind's file, so branches do not meet.
- `tools/lib/element-library.mjs` and `tools/element-library.test.mjs`:
  schema, recount with no drift, targets above theirs, never sold, and
  planted faults. An element counts only when all six checks say pass;
  "held" (quality, while judging is held) is not a pass.
- The gap is not a red test. `node tools/element-library.mjs status`
  prints passed against target for each kind; the gap is a named debt
  row for 4tl in `org/ledger-debt.json`. The test asserts that counts
  are computed correctly and every target is above theirs.

## 10. Guidelines enforced in code (LEDGER 4tn)

A guideline is enforced before anything it governs is made.

- Approved made-by path per kind: `approvedMadeBy` in
  `org/element-library.json` (`tools/lib/element-paths.mjs`, read by
  the pre-make gate). A record's `path` must be one of them. 3D
  models: gateway picture, image-to-3D through the gateway, Blender
  clean-up; code-drawn shapes are refused.
- A paid step needs `proof`: the `usage.jsonl` line (file, line, job,
  model). A missing line, another job or model, an unapproved model or
  a different cost is refused. The approved model patterns are in
  `steps` of the same file; the lead sets the image-to-3D one.
- 3D models and mockups need a `file` (the glb), which is read:
  ground contact (`tools/lib/model-metrics.mjs`: the object's lowest
  vertex must touch the base top; no part floats) and detail
  (`tools/lib/model-checks.mjs`: at least 2,500 welded vertices and
  900 surface directions, and under half the triangles in untouched
  primitives).
- Tuned on the first 3D batch (ten code-made models, fixtures in
  `tools/fixtures/lib3a-rejected`): all ten are refused; two
  Blender-made models in `lab/cap-blender` pass.
- Every `docs/briefs/w-lib-*.md` must carry the checklist.
- All of it is tested in `tools/element-guidelines.test.mjs`, each
  check with a planted fault.
