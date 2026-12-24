# Playbook: a restaurant site with a menu that turns and reveals

Decision rule: the booking path and the menu text come first; 3D only
for the 6 to 10 hero dishes, one shared canvas, each dish loaded one
swipe ahead, and every rung of the fallback ladder completes a booking.

Map: steps 1 to 3 brief and assets; 4 to 6 build; 7 gate; the worked
example is the last section.

Verified: 2026-12-13. Method files:
[food and hospitality 3D](food-and-hospitality-3d.md),
[first frame and gates](first-frame-and-gates.md),
[weight ledger](weight-ledger-from-teardowns.md).

**Trigger**: a restaurant, café, caterer or food brand asks for a 3D or
interactive menu, or a competitor's site is the bar.
**Inputs**: dish list with prices in AED, allergen and dietary text
signed by the venue, the venue's own photographs, opening hours,
booking or order channel, copy in the chosen languages, brand files.
**Output**: a site in the chosen languages in the `landing-page-build`, the
staged
ledger, the QA report with the gate below.

## Steps

1. **Brief the decision.** What does the visitor decide: where to eat,
   what to order, or how to book? Done when one sentence says it and
   the booking channel (form, call, WhatsApp, a booking tool) is named.
2. **Sort the dishes.** Hero dishes (6 to 10) and the rest. Each hero
   dish gets one option: image with depth, turntable, or real-time
   model (see the method, section 2). Done when the sheet lists each
   dish, its option, its asset owner and its due date.
3. **Make the assets.** Photographs first. Turntables and models come
   from the generation specialist's Blender route, checked by the chef
   against the real dish. Done when each model is compressed (aim 600 KB) and
   KTX2 textures are 1024 on a side.
4. **Build the HTML first.** Menu text, prices, the reserve button, the
   telephone link and the language links in the server HTML; one
   consent bar at the bottom. Done when it works with script off and
   the reserve button is reachable in the first screen at 390 and 1440.
5. **Add the stage.** One canvas, `makeStage`, dish buttons that call
   `show`, the poster behind it, the pause when off-screen, the pixel
   ratio governor. Done when 30 swaps leave one geometry alive.
6. **Mirror it.** Where Arabic is chosen, it is equal: the dish rail, the stage
   side,
   the labels as HTML. Done when the Arabic menu is rendered, read back
   and passes the Arabic gate.
7. **Gate.** Every line below passes on the phone profile, or the
   failing dish drops to the next option.

## Quality gate

- Booking in three taps from the first screen, JavaScript off.
- Aims: stage 0 500 KB; scene stage 3 MB on the phone; each dish model 600 KB.
  [judgment]
- LCP 2.5 s or less and layout shift 0.1 or less on the phone profile
  [S1]; first scene frame marked and reported.
- Reduced motion: no auto-turn; the dish is still and selectable.
- Menu, price and allergen text identical in each chosen language and in the
  HTML; the allergen text is the venue's own wording.
- No layer covers the reserve button; no pop-up before the second page.
- The canvas is `aria-hidden`; the dish list is operable by keyboard.

## Worked example (fictional venue)

Zahrat Al Khaleej Kitchen, an invented family restaurant in Abu Dhabi,
28 dishes, bookings and delivery orders by WhatsApp, Arabic first.

- Brief sentence: "A family deciding what to share can see the mezze
  board and the grill before they book."
- Hero dishes: 8. Six get image with depth (a 140 KB WebP each, the
  shader from the method). Two are layered and get real-time models:
  the mezze board (lift the dishes apart) and the mixed grill (lift the
  skewers); 420 KB and 560 KB after Meshopt and KTX2.
- Stage 0: 310 KB (HTML, CSS, a 38 KB script, Arabic and Latin font
  subsets, the poster). Scene stage: 1.4 MB on the phone. [judgment]
- Booking: "احجز طاولة / Book a table" and a WhatsApp link in the first
  HTML; opening hours; telephone link.
- Fallback ladder: scene; depth image; plain photograph; list.
- Expected result: to be measured on the phone profile at the gate; the
  numbers above are the plan, not a measurement.

## Failure modes

- A chef-unchecked model that looks wrong sells worse than a photo.
- Dietary or halal claims written by the agency instead of supplied.
- A film hero of 8 MB on a page opened in a hurry.

## Choosing

- **Photograph, depth image or model per dish**: photograph for the
  many; depth image where the dish is flat and plated; real-time model
  only where lifting parts apart sells (a mezze board, a grill). Does
  not fit all 28 dishes: cost and weight multiply.
- **One shared canvas** for all hero dishes: the default; one context,
  one geometry alive at a time. Does not fit a page of four unrelated
  scenes; there use separate small pages.
- **Booking channel**: WhatsApp link for a family restaurant; a booking
  tool for a venue with tables to manage. A form alone loses visitors
  who are on the phone already. Ask what the venue answers fastest.
- **Plain list with photographs and a film** (no live 3D, 5bb): a venue
  without a chef or time to check models, or with a menu that changes
  weekly. A wrong model sells worse than a photo.
- Decide by how often the menu changes and who checks the dish. [judgment]

## Fits and does not fit

This playbook fits the kind of site named in its trigger; it does not fit the
neighbouring kinds in the [index](index.md). The worked example is one case, not
a template: say why its choices fit this brief and why the near alternatives
(another route, another tier) do not.
