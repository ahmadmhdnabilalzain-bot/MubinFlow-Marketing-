# Playbook: a 3D restaurant menu that rotates and reveals each dish

**Trigger**: a restaurant, cafe or cloud kitchen wants a menu page
that shows its dishes as objects the visitor can turn, one by one, and
the budget covers a model for each dish (or for the hero dishes).
**Inputs**: the dish list with names in the chosen languages, descriptions,
prices in AED, allergen notes; photographs of each dish from several
sides; the ordering route (WhatsApp, delivery app link, booking); the
brand file; the languages.
**Output**: a menu page in the zip with the quality gate below passed, a
build file, and the sizes and timings printed in the build log.

Methods are in [R3F patterns](3d-r3f-patterns.md),
[three.js core](3d-three-core.md), [camera and
picking](3d-camera-and-picking.md), [glTF
pipeline](3d-gltf-pipeline.md) and [scene fallbacks and
RTL](../../frameworks/scene-fallbacks-and-rtl.md).

Verified: 2026-12-13. The scene logic is the menu pattern that was
built and run for this pack; the playbook around it is judgment.
[judgment]

## 1. Brief (before any model)

- One sentence: what the visitor does ("turn each dish, see what is in
  it, order it"). If it is "look at 3D", stop.
- Count the dishes and choose which get a model. Rule: a model for a
  dish only when its shape sells it (a whole fish, a layered dessert, a
  platter). Soups, stews and rice look better in a good photograph or a
  short loop; use them in the same ring as flat cards. [judgment]
- Ordering route and what is added to a basket or message.
- Allergen and ingredient text exactly as the client supplies it.

## 2. Models (the long pole)

Ask the generation-specialist for each model through the media sheet
(see [asset rules](../../frameworks/3d-asset-rules.md)). Per dish,
as a starting point the concept's budget may change: 20,000 triangles,
one packed texture set at 1024, named nodes
(`plate`, `main`, `garnish`), baked occlusion, origin at the plate
centre. A real dish is built from the client's photographs and recipe,
never invented. Shine comes from the model's materials; steam is a generated
plate, never
drawn by code (5bc).
Compress in the build and run the budget checker on every file.
Decision rule for the route: photographs of a solid object, a scan; a
loose or liquid dish, a Blender build with hand-painted textures; a
rush job, a high-quality still plus a short turntable video. [judgment]

## 3. Scene

- One shared plate set where the plates match; swap only the food
  material or mesh; clone, never reload (3D asset rule 6).
- Ring or rail: a ring for 3 to 8 dishes, a vertical rail for more.
  Scroll turns the ring; the active dish lifts and slows; the others
  stay readable as a smaller shape. In Arabic the next dish sits on the
  end side (the left), so flip the ring's direction from `document.dir`.
- Light: one warm key, a neutral environment, a contact shadow;
  `NeutralToneMapping` so saffron stays saffron. [judgment]
- The reveal (a dissolve, a lid lift, ingredient layers peeling out) is
  one uniform on the dish; reduced motion shows the end state at once.
- Label, description, price and an "Order" button are HTML beside the
  canvas, not texture.

## 4. Loading order

1. HTML with the real menu as a list: names, descriptions, prices,
   allergens, order links. This is also the search content and the
   no-WebGL page.
2. Poster image of the first dish (the LCP element), preloaded.
3. Engine and the first model after first paint, then each next dish
   when its neighbour becomes active. Never all models at once.
4. Dispose models two steps behind the active one on the low tier.

## 5. Fallbacks

No WebGL, a failed load, low tier, `prefers-reduced-motion`: the
scroll-snap list of dish cards with poster images, the same text, the
same order buttons. Test by opening the page with the canvas blocked.

## Quality gate (all must pass)

- Dish list in HTML matches the client's list word for word, in
  each chosen language; allergen text unchanged.
- First dish interactive within 3 seconds on a mid phone over fast 4G
  or better; the page without 3D is already readable and orderable.
- Every model meets the scene's written budget (1.5 MB and 100,000
  triangles is the starting point for one object, not a ceiling) and is
  measured; models load after the first words, behind a poster.
- 30 frames a second on the emulated low-tier phone, 60 on the laptop,
  measured with `requestAnimationFrame` timing; the adaptive pixel
  ratio logs.
- Arabic page: ring direction, labels, price format (`ar-AE`, AED) and
  numerals rendered, read back and passed through the Arabic gate.
- Keyboard: arrow keys or buttons move between dishes; every order
  button reachable; reduced motion respected.
- Console clean; no third-party request except the ordering link.

## Worked example (fictional)

**Client**: Beit Al Saffran, a fictional Emirati restaurant in Dubai
with eight signature dishes and a WhatsApp order line. Prices in AED.

Brief decisions: models for four dishes (a whole grilled hammour on
rice, a layered umm ali pudding, a dates and luqaimat platter, a
camel-milk coffee set) and flat cards for harees, machboos and two soups
(`هريس`, `مجبوس`: harees, machboos). Engine: three.js through R3F, since
the page keeps a basket count and the Arabic and English text in React
state. Budgets: 18,000 triangles and 1 MB per model after meshopt;
textures at 1024, ETC1S colour, UASTC packed.

Loading plan: poster of the hammour (WebP, 90 KB) as LCP; engine after
first paint; hammour model first; the next three models fetch only when
their neighbour is active; the four flat cards need no model.

Reveal: each model dissolves in over 1.2 seconds as it becomes active;
under reduced motion it shows at once. The Arabic page flips the ring so
swiping to the left shows the next dish.

Gate record (planned, to be filled with measured numbers at launch): LCP
poster under 2.5 s; first model ready under 3 s; four model files and
their sizes; frames a second on the low tier; screenshots of both
languages at 390 and 1440 px.

Non-expert version for the owner: "Visitors turn four of your dishes in
3D and see every dish with photos. If their phone is old, they see a
swipeable photo menu instead. Both versions order through WhatsApp."

## Choosing

- **3D menu**: 3 to 12 dishes whose shape sells them (layered, tall,
  sharing boards). Beats a photo menu only where turning the dish
  shows something a photograph hides.
- **Photo menu with a short loop**: drinks that look alike or a venue
  with no model budget. Say so plainly.
- **List with a viewer for hero dishes**: a long menu (about 60 items).
- **Turntable video**: a dish that needs motion but not choice; cheaper
  than a live model and runs on every phone.
- Decide by how many dishes the shape sells and who checks the models
  against the real dish. [judgment]

## Fits and does not fit

Fits: restaurants with 3 to 12 dishes whose shape sells them.
Does not fit: a cafe whose drinks look alike (photographs and a short
loop), a 60-item menu (a list with a viewer for the hero dishes), or a
client with no budget for models (photo menu, with film or stills made in
advance as the depth, 5bb). State why the 3D
route beats the photo menu for this client, and why a turntable video
does not.
