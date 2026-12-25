# Playbook: a product configurator for a bike or car workshop

**Trigger**: a workshop, dealer or customiser (bikes, cars, scooters,
boats) wants customers to pick colours, parts and wheels on a 3D model,
see a live price and send the build as an enquiry or an order.
**Inputs**: the parts and price list with the client's own part names
and codes; manufacturer or CAD data for the real shapes; the rules for
which options fit which models; the enquiry route (WhatsApp, form,
sales calls); brand file; languages.
**Output**: a live configurator with a shareable link, a price that
matches the client's list, a quote or enquiry path, and the quality
gate passed.

Methods: [R3F patterns](3d-r3f-patterns.md) (the
configurator pattern that ran), [glTF
pipeline](3d-gltf-pipeline.md),
[three.js core](3d-three-core.md), [camera and
picking](3d-camera-and-picking.md), [post and
budgets](3d-post-and-budgets.md).

Verified: 2026-12-13. The state, price, picking and URL logic ran in the
pattern file; the rest is judgment. [judgment]

## 1. The option model comes first

Write the configuration as data before any model exists: the options
(group, name, code, price in AED, which models), the rules (requires,
excludes, defaults), and the base price. The page, the scene, the quote
and the URL are all views of that one object. A price that the page
computes must equal the price list; test it by script against the
client's sheet. Decision rule: every option the client can quote gets a
code; an option without a code is not offered. [judgment]

## 2. Model for configuration

- One model, many states. Parts that change are separate named nodes
  (`wheel_front`, `wheel_rear`, `seat`, `fairing`); colour changes swap
  a material by name; shape changes toggle node visibility; never load
  a second file for a colour (3D asset rule 6).
- Repeated parts (spokes, bolts, cells) are instances. [3D pipeline]
- Starting points, not ceilings (write the scene's budget and measure):
  bike 40,000 to 80,000 triangles on desktop, half that on phones with
  a lower LOD pair; car body: 120,000 desktop and 50,000 phone, wheels
  and interior as separate loads. [judgment]
- Paint: a glossy paint needs a real environment map and the clearcoat
  extension, which Blender writes from its Clearcoat input.
  Matte, pearl and metallic are three material presets, not three models.
  [S515] [judgment]
- Real products are built from the client's CAD or measured drawings;
  an invented shape on a real product is a misrepresentation.

## 3. Interface

- Panel of groups, 44 px targets, one price line that updates, a
  "reset" and a "share" button. In Arabic the panel sits on the start
  (right) side: set direction on `<html>`, never `dir="auto"` on the
  container.
- Picking: tap a part on the model to open its group; a hit proxy for
  thin parts; cursor and focus ring change on hover.
- Orbit with limits; auto-rotate off after the first touch; a reduced
  motion visitor starts without auto-rotate.
- Camera presets (front, side, detail) as buttons, flown with eased
  moves.
- Price format `ar-AE` with AED in Arabic, `en-AE` in English; VAT as
  the client's own price list states, shown the same everywhere.

## 4. State, link, enquiry

The configuration serialises to a URL hash (`#paint=matte&wheels=carbon`)
and back; the enquiry carries the same string, the option codes and the
total, so the workshop can reprice it without a second call. The link
and the WhatsApp message are built from the same function. No payment
is taken by the configurator unless the client has a payment route
(see [UAE commerce](../../frameworks/gulf-commerce.md)).

## 5. Loading and fallbacks

Poster of the default build as the LCP image; the engine after first
paint; the model streams in; options load their extra parts lazily when
their group opens. Fallback (no WebGL, low tier): a gallery of the
default build photographs per colour with the same option list and
price line, and the same enquiry link. A configurator that cannot run
must still sell.

## Quality gate (all must pass)

- Price on the page equals the client's list for twenty sampled
  configurations, scripted.
- Rules enforced: an excluded option cannot be selected; a required part
  appears with its parent.
- Link round trip: copy the link, open it in a clean browser, the same
  build and price appear.
- Frame rate 30 or more on the emulated low-tier phone while orbiting; first
  render of the default build within 3 seconds after first paint.
- Models meet the scene's written budget, measured; draw calls under
  30 on the phone.
- Arabic: panel side, price format, mirrored layout checked.
- Keyboard: every option reachable as a labelled button group; the
  price sits in a status line. No screen reader is run.
- Fallback opened and the enquiry still works.

## Worked example (fictional)

**Client**: Al Wasl Cycle Works, a fictional Dubai workshop selling
custom road and gravel bikes, with a WhatsApp line and a showroom.

Option data: frame size (S, M, L; no price change), paint (red, pearl
white AED 600, matte graphite AED 400), wheels (alloy, carbon AED
1,800), saddle (standard, leather AED 350), base price AED 9,500.
Arabic labels: `الطلاء` (paint: `أحمر` red, `لؤلؤي` pearl, `رمادي غير
لامع` matte graphite), `العجلات` (wheels: `ألمنيوم` alloy, `كربون`
carbon), `السرج` (saddle). The enquiry message in Arabic reads
`طلب تخصيص دراجة: رمادي غير لامع، عجلات كربون، المجموع ١١٬٧٠٠ د.إ.`
(bike customisation request: matte graphite, carbon wheels, total
AED 11,700).
Rule: carbon wheels require the disc-brake frame; rim-brake frames hide
the carbon option. A matte graphite carbon M build totals AED 11,700 on
the page, and the same sum in the WhatsApp message.

Model: one frame model from the supplier's CAD, 62,000 triangles after
simplify, 1.1 MB with meshopt; wheels, saddle and paint switch by node
and material name; a lower-detail pair of 28,000 triangles for phones.
Engine: R3F, frameloop on demand, one key light and a neutral
environment, `NeutralToneMapping`, contact shadow baked once.

Gate record (to be filled at launch): the twenty-configuration price
script result; first render time; frames a second on the low tier;
screenshots of default, matte carbon and an Arabic page at 390 px.

Non-expert version for the owner: "Customers build their bike on the
page, see the price change as they choose, and send you the exact build
on WhatsApp. If their phone cannot run 3D, they pick from photos and
still send the same message."

## Choosing

- **Configurator**: a priced option list and real CAD or drawings, so
  every combination can be rendered. Beats a gallery plus enquiry only
  when options change the price or the look the buyer cares about.
- **Gallery plus enquiry form**: made-to-order work with no fixed
  options. Near alternative: a configurator that fakes options, which
  promises what the shop cannot deliver.
- **Photographs of stock**: a dealer whose stock changes daily.
- **Images route versus real-time**: fixed angles and few options use
  images; many options or a free camera use real-time with stills on
  phones (see the showroom playbook).
- Decide by the option count and who answers the enquiry. [judgment]

## Fits and does not fit

Fits: products with a priced option list and real CAD or drawings.
Does not fit: a made-to-order shop with no fixed options (an enquiry
form with photos), or a dealer whose stock changes daily (photographs
of stock). State why a configurator beats a gallery plus enquiry here.
