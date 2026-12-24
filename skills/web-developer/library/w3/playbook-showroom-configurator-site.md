# Playbook: a bike or car workshop site with a configurator

Decision rule: count the independent options, pick the render route
from that count (images, real-time, or images with a "rotate in 3D"
tap), price on the server, and make every option a real button so the
scene is only a view.

Map: steps 1 to 3 plan; 4 to 6 build; 7 gate; worked example last.

Verified: 2026-12-13. Method files:
[showroom and configurator choices](showroom-and-configurator-choices.md),
[3D asset rules](../../frameworks/3d-asset-rules.md),
[weight ledger](weight-ledger-from-teardowns.md).

**Trigger**: a bike, car, motorcycle, boat or parts workshop wants to
let buyers choose colours, parts or wheels and see a live price.
**Inputs**: the catalogue (options, prices in AED, what combines with
what), the base model in CAD or photographs of the real product, the
enquiry or order channel, brand files, copy in the chosen languages.
**Output**: a configurator page in the chosen languages in the
`landing-page-build`,
the render-route decision on file, the QA report with the gate.

## Steps

1. **Count the options.** Independent options and the combinations they
   make, and the camera freedom wanted. Done when a table shows the
   count and the image total for Route A (angles times combinations).
2. **Choose the route** by the method: A images, B real-time, D hybrid.
   Never pixel streaming. Done when the choice and the reason are on
   file with the phone share of visitors from the client's analytics, or
   an estimate marked as one.
3. **Write the catalogue** as one file the page and the server share:
   options, AED prices, rules (this wheel needs that frame). Done when a
   script lists every valid configuration and the count matches step 1.
4. **Make the model once** (Route B) or the render set (Route A) from
   Blender: named nodes, one body, paint as material, wheels as nodes,
   instancing in the build. Done when the glb meets its written budget
   (1.5 MB is the starting point) and
   every valid configuration renders in a test loop.
5. **Build the page**: the option list in HTML, the scene or the image
   stack as a view of the state, the price as text, the state in the
   address, the enquiry button carrying the configuration to the
   WhatsApp or form handler. Done when a bad share link falls back to
   the defaults.
6. **Price on the server**: the handler recomputes the total from the
   catalogue and rejects an unknown option. Done when a tampered request
   gets the catalogue price, not the page price.
7. **Gate.** All lines below on the phone profile.

## Quality gate

- Option list works by keyboard with the canvas removed and reads in
  the accessibility tree (no screen reader is run); the price is HTML
  text.
- Every valid configuration renders (test loop with screenshots);
  invalid ones cannot be reached.
- Page price equals server price for each tested configuration.
- Aims: stage 0 500 KB; scene stage 5 MB on desktop, 3 MB on a
  phone; model near 1.5 MB (starting point, measured); self-hosted
  decoders. [judgment]
- LCP 2.5 s or less, layout shift 0.1 or less, INP 200 ms or less on the
  phone profile [S1][S2]; first-frame mark reported.
- Reduced motion: no auto-rotate; Save-Data or a weak phone gets Route A.
- No consent or promo layer over the option list.

## Worked example (fictional business)

Sharjah Cycle Works, an invented custom road-bike workshop. Options:
frame colour (5), wheels (3), saddle (2), bar tape (3): 90
combinations. Base price AED 6,900; options AED 0 to 4,200.

- Route A would need 90 combinations times 3 angles, 270 images: near
  its limit and a weak "turn it" feel. The client wants free orbit
  and wheel close-ups, so Route B, with Route D on phones: the phone
  loads three still angles of the chosen build and a "Rotate in 3D"
  button.
- Model: one frame, two wheel nodes with three rim variants, one saddle
  node with two variants; 1.1 MB after Meshopt; one 1024 KTX2 set.
  [judgment]
- State: `?frame=graphite&wheels=carbon&saddle=std&tape=sand`; price
  shown in AED with the line "VAT as stated by the workshop" in both
  languages.
- Enquiry: a WhatsApp message with the configuration and the page price;
  the workshop's handler confirms the catalogue price.
- Arabic: the option names and the price in HTML, the bike placed on the
  inline-end side, labels mirrored.
- To be measured at the gate; the figures above are the plan.

## Failure modes

- One glb per colour. PNG textures. A client-only total.
- A configurator reachable only by mouse.
- A catalogue that lets an invalid pair render.

## Choosing

- **Route A (images)**: few independent options and fixed angles; the
  image total (angles times combinations) is under about 300. Does not
  fit a free orbit.
- **Route B (real-time)**: many options, a free camera, wheel close-ups.
  Does not fit a weak-phone audience on its own; pair it with Route D.
- **Route D (hybrid)**: real-time on desktop, three stills and a
  "rotate in 3D" tap on phones. The default for UAE workshops where
  most traffic is phones and the client still wants the showpiece.
- **Never pixel streaming**: it needs a server per visitor, a cost
  nobody has budgeted, and fails on a bad connection.
- **Price on the server, always**: a client-only total can be
  tampered with; the handler recomputes from the catalogue.
- Decide by the option count and the phone share from the client's own
  analytics, not by what the reference sites did. [judgment]

## Fits and does not fit

This playbook fits the kind of site named in its trigger; it does not fit the
neighbouring kinds in the [index](index.md). The worked example is one case, not
a template: say why its choices fit this brief and why the near alternatives
(another route, another tier) do not.
