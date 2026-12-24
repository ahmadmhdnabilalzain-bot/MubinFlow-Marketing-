# Playbook: a 3D configurator site, brief to launch

Use for a bike or car workshop, a custom-furniture maker or any
business whose site lets a visitor choose colours, parts or wheels on
a live 3D model and see a price. Not for a brochure site with a model
as decoration (use [hero first](../../playbooks/hero-first.md)).

Decision rule: the site sells without the scene. The quote request, the
price table and every option exist as HTML on real URLs; the 3D view
is the best way to choose, never the only one. A launch passes only
when the poster rung, the scene rung and the field beacon all pass.

Verified: 2026-12-13

Methods: [loading order](loading-order.md), [threads and
budgets](threads-and-budgets.md), [accessibility of
3D](accessibility-3d-motion.md), [search visibility](search-visibility.md),
[fonts](fonts-arabic-english.md), [field measurement](field-measurement.md). The
model itself (glTF, compression, materials) is the real-time 3D unit's; this
playbook sets the limits it must meet.

**Trigger**: a client wants a configurator or "build your own".
**Inputs**: brief, the option list with prices and exclusions, brand,
photographs, a model or the CAD source, the languages the client
chose, the quote and payment path, the budget and date.
**Output**: a built, measured, accessible site with a poster rung, a
scene rung, a beacon and a launch record.

## Steps

1. **Write the option model first**, as data: parts, options, price
   in AED, VAT shown as the client's tax position requires, exclusions ("ruby
   paint not with matte
   wheels"). One file feeds the page, the 3D scene, the price line and
   the structured data. Done when a spreadsheet of every valid
   configuration can be generated from it and the client signs it.
2. **Write the five-line budget** ([scroll and frame
   budgets](../../frameworks/scroll-and-frame-budgets.md)) and the tier row from
   [threads and budgets](threads-and-budgets.md), section 5. Done when it is in
   the build file, with the phone profile to test named.
3. **Map the URLs**: home, one page per product line (bike, car), a
   page per ready-made build, quote, contact, in each chosen language. A
   configuration is a state, not a URL; a ready-made build is a URL.
   Done when each URL has a title, headline and unique text.
4. **Design the rungs first**: poster per product (frame zero of the
   scene), the 1.5 MB loop, the HTML-only chooser (a form of selects with
   the live price), then the scene. Show the client the form version
   first; it must already be sellable. Done when the client approves
   the form and the poster.
5. **Brief the model** with the limits: draw calls, triangles, textures in
   resident MB, largest texture ([threads](threads-and-budgets.md)); one
   material per option swap, not one model per colour. Done when the first test
   model passes the checker below.
6. **Build the page shell** with the load order from [loading
   order](loading-order.md): HTML, poster, one font file, tier module, scene on
   idle. Configurator route: the scene starts at `load`. Done when the throttled
   run shows the poster before any scene byte.
7. **Build controls as HTML** ([accessibility](accessibility-3d-motion.md),
   section 2): radio groups, rotate buttons, a status line for the price, canvas
   `role="img"` with the current state in its label. Done when the whole
   purchase path works by keyboard.
8. **Add the beacon** ([field measurement](field-measurement.md)) with a rung
   field and a tap-to-frame number. Done when a test visit writes one beacon.
9. **Arabic**: right-to-left mirror of the layout, the Arabic subset
   font, text in the scene drawn after the face loads, option names in
   both languages from the same data. Done when the Arabic page passes
   every check the English page passes.
10. **Run the checks** (gate below) on the emulated phone and low tier
    (no real-device tool exists; say it is emulated); record each in the
    `qa-report`.
11. **Hand over** the zip and the set-up guide; we never put a client's
    site live ([staging and
    rollback](../../frameworks/staging-and-rollback.md), our own site).
12. **No watch after delivery** (4rz): the guide tells the client how to
    read the beacon per rung against the gate.

## Quality gate

All must hold; write the evidence beside each:

- No scene byte before the poster paints (throttled trace).
- Poster rung: LCP 2.5 s or less in our test runs on the phone profile (field
  data is
  the client's, 4rz);
  layout shift 0.1 or less; every option, price and link in HTML.
- Scene rung: INP 200 ms or less in our test runs; median frame
  time under 33 ms on the emulated target phone, labelled so; no
  `webglcontextlost` in a ten-minute session; draw calls, triangles
  and texture MB inside the tier row.
- The rich-site rules (read `scripts/rich-site-check.mjs`) hold on
  every template, and on the scene manifest for each tier.
- Keyboard only completes a quote request; reduced motion shows no
  easing; the screen reader line reads "not run".
- Raw HTML of each URL names the product, the price from, the city and
  the call to action; JSON-LD parses and matches the page.
- Each chosen language passes the same list.

A gate that fails twice makes the scene cheaper; the depth stays (5bb).

## Worked example (invented business)

Dune Workshop, a Dubai workshop for custom bicycles and car wraps.
Invented figures throughout; replace with the client's.

- Options: frame (3), paint (6 colours), wheels (4), seat (3), with
  prices from AED 4,200 for the base bike; one exclusion rule.
- URLs: `/bikes/`, `/cars/`, `/builds/desert-sand/`, `/quote/`, and
  `/ar/` equivalents.
- Budget (mid tier): 100 draw calls, 150,000 triangles, 96 MB of
  textures (starting points, not ceilings; write and measure the scene's
  own); the bike model arrives with 5 textures of 2048 square.
  Checker on a manifest of those five as raw RGBA: 106.7 MB, over; as
  ASTC 4 by 4 (KTX2): 26.7 MB, passes. The model is sent back for
  compression, not cut.
- Rungs: scene on a strong phone; reduced scene (pixel ratio 1) on the
  mid tier; the 1.5 MB loop in the in-app browser of a paid social
  ad; the poster plus the HTML chooser for reduced motion and data
  saver.
- Beacon (the client reads it after delivery, 4rz): share of visits per rung,
  p75 INP per rung,
  context-loss count. The guide tells the client that if the scene rung is on a
  minority of visits, the question is who saw the loop
  (for example, paid social in-app visits), and the ad creative should
  show the loop. No figures are given; any would be invented.

## Choosing

- **Configurator**: a choice-led site where the buyer picks parts and
  sees a price. Needs a fixed option list, a model that matches the real
  product and a place for the enquiry to land.
- **Menu playbook instead**: a content-led catalogue of many items to
  browse, not combine. A configurator for a 28-dish menu is a menu with
  extra cost.
- **Story playbook instead**: a linear narrative with one action at the
  end and no options to choose.
- **Photographs and an enquiry form**: the client cannot supply the
  catalogue data or CAD; promising a configurator without them fails at
  the gate.
- Decide by what the visitor does: choose (configurator), browse (menu),
  follow (story). [judgment]

## Fits and does not fit

This playbook fits a configurator; it does not fit a brochure site with a model
as decoration, or a client who cannot supply the data it starts from. Name the
playbooks you rejected and why: the configurator for a choice-led site, the menu
for a content-led catalogue, the story for a linear narrative. The worked
example is one case, not a template.

## Failure modes

- A configuration price computed in the scene only.
- One model file per colour.
- A quote form that needs the scene to submit.
- Launching on the lab score of the scene page.
