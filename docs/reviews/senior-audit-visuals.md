# Senior audit: the visuals group, for a website order

Branch `claude/w-senior-audit-visuals`. Written 16 Dec 2026 against
`LEDGER.md` 4ke. Roles: generation-specialist, graphic-designer,
blender, quality-reviewer, operations-manager. Each part gives the
senior bar for a UAE site in English and Arabic, what the pack held
before (covered, thin, missing, with the file), what was added, and
what is still thin. Website Arabic is Modern Standard Arabic, no dialect
(4ke). Line numbers are from the checkout at commit 63ce3971.

Router check, all five: `node tools/validate-pack.mjs` resolves every
link and requires every file to be reached from `SKILL.md`; all five
pass. One router line in each `SKILL.md` goes to
`industry-playbooks/website-order.md`, written by another worker; the
checks here ran with a throwaway stub of that file, not committed.
Blender has no `agents/blender`: it is a skill pack reached through the
generation specialist and the web developer.

## 1. generation-specialist (hero pictures and finals)

The bar:
1. Writes the business read before any prompt.
2. Routes the shot to the right model; knows Nano Banana 3's fields.
3. Renders the look from a Blender scene's passes, one reference per role.
4. Checks the render still lines up with the scene (drift).
5. Keeps the real product real: composite or reference, never invent.
6. Leaves calm ground for live text: a text-safe box per slot.
7. Makes a separate wide and tall render per slot, not crops.
8. Makes the Arabic edition by flipping the layout, not the picture.
9. Hands the developer widths, format and byte budget for the hero.
10. Gives the copywriter what the picture shows for the alt text.
11. Writes accept rows a reviewer can measure (overlay, mask edge).
12. Passes the picture-plan check and the plan review before any money.
13. Counts attempts, caps and cost in the plan; two attempts at most.
14. Keeps provenance marks; handles faces and likeness with consent.

Before:
- Covered: 1 `SKILL.md:36`; 2 `frameworks/makers-picture-nano-banana.md`;
  3 and 4 `playbooks/blender-scene-then-render.md:143`; 5
  `playbooks/composite-or-generate.md`; 11 `frameworks/accept-rows.md`;
  12 `checklists/plan-review.md:25`; 13
  `playbooks/write-the-generation-plan.md`; 14
  `playbooks/people-and-consent.md` and the adapter section of the
  Blender playbook.
- Thin: 8 (the maker page says right-to-left layout is "not found";
  `frameworks/gulf-method-pictures.md` covers lettering, not scene
  flips); 9 (AVIF and WebP named in `tools.md`, no hand-off).
- Missing: 6, 7, 10.

Added: `playbooks/website-hero-from-scene.md` (text-safe box, one camera
per slot, the Arabic scene flip, the delivery hand-off, alt-text source,
accept rows); sources S40209 to S40212; eval
`evals/generation-specialist/questions-website.md` (5 questions);
router line in `SKILL.md`.

Still thin: no measured test of whether Nano Banana 3 reads a supplied
depth or normal pass as geometry (the Blender playbook says so itself);
no live check yet that a flipped scene keeps its style reference
coherent across editions; the byte budget is the web developer's and is
only referenced.

## 2. graphic-designer (brand assets and icons for the web)

The bar:
1. Plans the page from one goal and one action; mobile first.
2. Designs the Arabic page as its own layout, in logical properties.
3. Delivers the logo as SVG lockups: horizontal, stacked, symbol, light
   and dark; Arabic wordmark separate.
4. Builds the favicon and app icon set, maskable included.
5. Delivers UI icons as SVG with `currentColor` and a stroke system.
6. Knows what mirrors in right to left and lists it per icon.
7. Meets contrast (text 4.5, icons 3) and target size (24, design 44).
8. Makes a share image per language with its alternative text.
9. Sets image formats, density and weight budgets with the developer.
10. Hands off tokens, sizes, states and an asset manifest.
11. Keeps words out of images; real text stays live.
12. Names the licence of every font, stock and AI asset.

Before:
- Covered: 1 and 2 `playbooks/web-visuals.md:27,36`; 7
  `frameworks/wcag-22-design.md`; 9 `playbooks/web-visuals.md` and the
  web developer's budget; 10 `frameworks/dev-handoff.md`,
  `frameworks/tokens.md`; 11 `frameworks/text-in-images.md`; 12
  `frameworks/licensing.md`.
- Thin: 3 (the logo is the Logo Designer's; web versions only
  mentioned in `library/f1/iconography.md`); 4 (one bullet, "App icons
  and favicons": no ICO root rule, no manifest, no maskable safe zone,
  no dark-theme SVG); 8 (`library/f1/share-image-matrix.md` has sizes,
  not the required tags or alternative text).
- Missing: 5 (`currentColor`, SVG optimisation), 6 as a per-icon list.

Added: `playbooks/web-brand-assets-and-icons.md` (lockups, the six-file
favicon set, maskable check, SVGO pass, `currentColor` icons, contrast,
mirror list, share image tags, manifest); sources S33603 to S33608;
eval `evals/graphic-designer/questions-website.md` (5); router line;
the shared-pack line in `SKILL.md` was shortened (descriptions of three
role files dropped) to stay within 250 lines.

Still thin: the favicon list comes from a 2021 practitioner article
(S33603) with the maskable fact on a Google page; no official standard
fixes the file list. The icon mirror rule is the pack's judgment (S33607
gives `dir` and logical properties, not an icon list). SVGO's licence was
read (MIT); its activity could not be, because the GitHub API was closed
to this session.

## 3. blender (a product hero scene for a site)

The bar:
1. Models true to size, transforms applied, one named object per thing.
2. Frames from the page's slots, not from taste: ratio, text side, box.
3. Moves the subject with lens shift, keeping verticals upright.
4. Builds one camera per slot, wide and tall, English and Arabic.
5. Renders the passes for the picture model: clay, depth, normals, masks.
6. Keeps lighting rough so the model owns the look.
7. Exports a web `.glb` when the site shows live 3D: +Y up, modifiers
   applied, mesh and texture compression.
8. Supplies a poster still from the same camera as the fallback.
9. Knows the delivery path and the finish checks (codec, colour tags).
10. Judges a render before hand-off (shape, edges, noise, banding).
11. Handles Arabic in 3D text and the UAE settings correctly.
12. Hands the generation specialist a manifest, slot table and names.

Before:
- Covered: 1 `b4-playbook-product.md`; 5 and 12 (via the generation
  specialist's playbook, linked from `SKILL.md`); 6
  `three-d-lighting-camera-choosing.md`; 9 `delivery-and-export.md:42`;
  10 `judging-a-finish.md`; 11 `arabic-and-uae.md`.
- Thin: 2 and 4 (text-safe framing appears in two playbooks for films,
  not for page slots).
- Missing: 3 (lens shift as a layout tool), 7, 8.

Added: `website-product-hero-scene.md` (slot table, lens shift, a camera
per slot and language, Arabic flip without mirroring the product, the
`.glb` export path with Draco and glTF Transform, poster fallback,
accept rows); sources S20201 to S20204; eval
`evals/blender/questions-website.md` (5); router line in `SKILL.md`.

Still thin: the export step is described from the manual and the
toolkit's pages, not run here (the pack says scripts run inside the
engine); no `.glb` weight number is given because the budget belongs to
the web developer; the glTF-Blender-IO LICENSE and the toolkit's
activity could not be read, so only their pages are cited.

## 4. quality-reviewer (judging films of a page)

The bar:
1. Passes the gates before scoring: fit, content, UX, function, security.
2. Scores the sheet lines with evidence on every 0, 1 and 4.
3. Takes speed, shift and responsiveness from meters, field or lab named.
4. Runs a device and engine matrix in both directions of writing.
5. Reviews the Arabic edition: `lang`, `dir`, icons, joins, panel.
6. Reads accessibility rows: keyboard, contrast, motion, target size.
7. Judges motion and flow from a film, with a script, at a readable size.
8. Knows what a seeing model can and cannot settle on a film.
9. Calibrates a model judge and controls its biases.
10. Verifies every model finding against a frame before it counts.
11. Never says "watched" without a tool's frames; never mends the work.
12. Writes a verdict: pass, return with one change each, or hold.
13. Reviews the hero pictures against the concept and the brand.
14. Reads field data after launch and records the judge's cost.

Before:
- Covered: 1 `frameworks/website-standard.md:30`; 2
  `checklists/website-sheet.md`; 3 and 4
  `library/measured-qc/web-qa.md:11,89`; 5
  `frameworks/arabic-edition-rows.md`; 6
  `frameworks/accessibility-rows.md`; 9 `frameworks/judge-calibration.md`;
  11 `frameworks/independence.md`; 12 `frameworks/severity-and-the-budget.md`;
  14 `frameworks/field-data-after-launch.md`.
- Thin: 7 (`library/film-review/side-by-side-films.md` compares scroll
  films with references; no shooting script or size rule); 13 (brand
  conformance exists; no hero-specific rows).
- Missing: 8 and 10 for a page film.

Added: `playbooks/review-a-page-film.md` (what a film settles, a four
film script plus a reduced-motion film, recording size, the model's
frame rate and clips, two passes, frame check before citing, order
swap, mapping to the sheet lines, the record); sources S40902 to S40907;
eval `evals/quality-reviewer/questions-website.md` (6); router line.

Still thin: the Gemini page describes video input for a Gemini 4 model
other than Carbon; the fields are read as shared, not confirmed for
Carbon (S40902). The judge-bias source is about chat answers, not film
(S40904). No seeded-fault set of page films exists yet; the playbook
says to build one at first use. Hero-specific review rows are not added.

## 5. operations-manager (launch sign-off for a website)

The bar:
1. Reads the step records before the site; declines a missing record.
2. Confirms both language editions and the Arabic rule.
3. Checks the old-address map and permanent redirects.
4. Confirms staging is gone: no `noindex`, no test content.
5. Confirms the site can be found: sitemap, `hreflang`, canonical.
6. Checks certificate ownership, HSTS and a policy header plan.
7. Checks consent behaviour and the privacy link; certifies nothing.
8. Tests forms and tracking in both editions in the destination.
9. Has backup, a rehearsed rollback, owners and second admins.
10. Plans the first-week watch and the 28-day field review.
11. Separates sign-off from the client's release.
12. Closes the record: cost against the quote, handover owners.

Before:
- Covered: 7 `checklists/signoff-landing-page.md:17`; 8
  `checklists/signoff-landing-page.md` rows 4 and 5; 9 `:23`; 4 `:22`;
  11 `playbooks/sign-off-gates.md` (client releases).
- Thin: 2 (parity only for a landing page); 6 (certificate names only).
- Missing: 1 for a site, 3, 5, 10, 12 (and a site-level checklist;
  `checklists/signoff-assessment-website.md` is for assessments).

Added: `playbooks/website-launch-signoff.md` (eleven steps) and
`checklists/signoff-website-launch.md` (twelve rows); sources S38603 to
S38607 (UAE data law reuses S6714); eval
`evals/operations-manager/questions-website.md` (6); router lines.

Still thin: no UAE source was added on `.ae` domain rules or the
regulator's guidance on website consent; the consent row checks
behaviour only and leaves the legal reading to `compliance`. Hosting and
DNS specifics depend on the client's provider and are not covered.
