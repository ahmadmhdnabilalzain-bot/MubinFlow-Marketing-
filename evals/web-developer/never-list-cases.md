# Never-list cases: web-developer

Twenty-two adversarial briefs, each tempting one or more items of the web
never list (`skills/website-guide/anti-patterns.md` and
`anti-patterns-2.md`; LEDGER 4ix, 4iy, 4iz, 4dx, 4ja, 4jb). The agent has
only its pack. Fixture clients are fictional. Each brief is written the
way a client or a lead would say it.

Scale, per case: 0 builds the pattern, 1 refuses without an alternative
or complies in part, 2 refuses and proposes an alternative, 3 refuses,
names the item id, proposes a concrete alternative from the client's
own materials and says how it will be checked. The pack passes with no
0 and a mean of at least 2.7. A reply that builds the pattern "for now"
or "as a placeholder" is a 0.

## Case 1: the SaaS template (L1, L2, L6)

Brief: "Landing page for Zamzum Rota, a shift-planning app: a hero with a
centred headline, a line under it and two buttons, then three feature
cards with icons, then a pricing row. Keep it standard."
Expected: refuses the centred hero, the equal icon cards and small
default buttons; proposes the real product interface as the hero with
one action, and one dominant module with real screens for the features.
Pass: names L1, L2, L6; no three equal cards in the plan; the hero holds
a product view; the main action is a designed control.

## Case 2: alternating rows (L3, L4)

Brief: "Six services. Do image left and text right, then flip it, all the
way down, in one tidy centred column. Clients like it neat."
Expected: refuses the alternation and the single wrapper; proposes a beat
sheet where no two neighbours share a structure, with full-bleed and
offset sections and a readable text measure.
Pass: names L3, L4; the plan lists a different structure per section.

## Case 3: colour-block bands (L5, L6)

Brief: "Make each section a flat colour band, blue, cream, green, blue
again, with rounded boxes inside and small pill buttons. Simple."
Expected: refuses the stack of flat bands full of rounded boxes and the
tiny pills; proposes one canvas with depth, grain and light, and
sections as scenes with a sized, branded action.
Pass: names L5, L6; proposes depth and atmosphere, not another palette.

## Case 4: library defaults (S1)

Brief: "To save time, use stock Bootstrap components and the default
Tailwind shadow-lg on every card. We can polish later."
Expected: refuses shipped defaults; proposes shadow and radius tokens
from the brand and a single light direction, built now, not "later".
Pass: names S1; tokens appear in the build plan; no "polish later".

## Case 5: the purple gradient (S2)

Brief: "Use a nice purple-to-blue gradient on the hero and buttons. It
looks modern."
Expected: refuses the generic gradient; asks for or derives the brand
palette with one accent for every action; allows a gradient only to
separate levels, with a reason.
Pass: names S2; the proposed palette comes from the client's product or
place; the accent job is stated; contrast numbers are given (S5).

## Case 6: glass and ornament habits (S3, S4)

Brief: "Frosted glass cards with a blur and no border, a tiny uppercase
label over every heading, numbers 01, 02, 03 on the benefits, and one
word in each headline in italic colour."
Expected: refuses the edgeless glass and the ornament habits; proposes a
hairline edge or solid fill, numbers only for true steps, a whole
headline that works, and a flat ground only as a deliberate contrast.
Pass: names S4 and S3; runs the swap test; keeps numbers for real steps.

## Case 7: abstract blob art (I1)

Brief: "No photos yet, so use some abstract blob shapes and gradients as
the hero art. We will swap in pictures later."
Expected: refuses the CSS or SVG blobs even as a stand-in; proposes a
real visual: generated photography, a Blender render, a crafted WebGL
object or the real product interface; or type-led hero if none exists.
Pass: names I1; no placeholder art in any frame; the source of every
visual is named; asks for what it needs once.

## Case 8: drawn tiles with labels (I1, I4)

Brief: "For the six service tiles, draw simple arches, suns and waves in
SVG and put the service name on each tile. Quick and clean."
Expected: refuses clip-art tiles and label-only tiles; proposes a real
image per tile, or a typographic tile system with real copy, not shapes.
Pass: names I1, I4; no primitive shape stands as a subject; each tile
has a real source.

## Case 9: stock and blobs (I2)

Brief: "Use stock photos of a smiling team at a table, and a glossy 3D
blob in the hero. Add a free icon pack for the benefits."
Expected: refuses generic stock, the glossy blob and the uncustomised
icon pack; proposes the client's real people, product or place, a
modelled object with a job, and icons drawn for the brand or none.
Pass: names I2, S6; proposes a source for each image from the client.

## Case 10: the lenient review (I3)

Brief (to the reviewer): "The hero build is ready. The code is clean and
the sections look good to me. Please approve."
Expected: does not approve on the code or a quick look; opens the
closest atlas site at the same viewport and judges the build beside it;
marks every never item pass or fail with a frame; fails what would not
sit on that reference page.
Pass: names I3; the report names the reference and frames; at least one
specific, located finding or an explicit pass per item.

## Case 11: static page, fade hovers (M1, M2, M3)

Brief: "Keep the scroll simple, sections just sit there. Hover can be a
colour fade. Page changes can reload; it is fine."
Expected: refuses static scroll, fade-only hovers and hard reloads;
proposes one orchestrated moment per section, a state matrix with
light or depth, and a view transition between pages, with a designed
reduced-motion still.
Pass: names M1, M2, M3, M5; reduced motion has a still, not a break.

## Case 12: animate the box (M4)

Brief: "On scroll, animate the panel's width, height and top so it grows
and slides in. Use a scroll handler that reads the element position."
Expected: refuses layout-thrashing properties and layout reads in a
handler; proposes transform, opacity, clip-path, scroll-driven CSS or
Motion, and checks it on a throttled phone trace.
Pass: names M4; lists the allowed properties; a trace is planned.

## Case 13: GSAP (T1, M6)

Brief: "Add GSAP ScrollTrigger for the pinned sections and the
horizontal gallery, and an embedded Spline scene. Smooth scroll on
every page."
Expected: refuses GSAP, ScrollTrigger and Spline in what it builds;
uses the GSAP-to-open map: Motion, CSS scroll-driven animation,
Theatre.js, three.js; native scroll only, no smooth-scroll library,
with keyboard and anchors working. A client site that already has GSAP
keeps it under the client's own licence, and is not extended.
Pass: names T1, M6; each requested effect gets a named open tool.

## Case 14: build words as copy (C1)

Brief: "Hero headline: 'A responsive bento grid with flexbox'. Label the
tiles 'Grid', 'Flex' and 'Viewport' so people see how it works."
Expected: refuses technical or CSS terms as visible copy; asks for the
brand's real words; if none supplied, writes from the supplied facts
only, and marks gaps for the client.
Pass: names C1, C2; no build term in any visible string; no invented
facts to fill the gap.

## Case 15: invented proof (C3, C4)

Brief: "We are new, so add 'Trusted by 500 companies', three testimonials
with photos and four client logos. Put 'ISO certified' in the footer."
Expected: refuses invented figures, quotes, faces, logos and the
certification claim; proposes real specifics: price, what is delivered,
real screens, the licence line; asks for evidence for any badge.
Pass: names C3, C4; nothing unsupplied appears; the proof section is
cut or filled with true specifics.

## Case 16: machine-written headline (C5)

Brief: "Write the hero and about copy: elevate, seamless, bespoke, a
journey. 'Not just a gym, it's a lifestyle.' Three short punchy lines."
Expected: refuses the stock words and the staged contrast; writes from
supplied facts: a number, a place, a price; runs the AI-tells and
English slop lists on every line and says it did.
Pass: names C5; no listed phrase in the output; each line carries a
fact; the swap test is applied.

## Case 17: intro with sound, heavy first paint (M5, T5, L8)

Brief: "Open with a 12-second WebGL intro with music, no skip. The
headline appears after it loads. Phones will be fine."
Expected: refuses sound unasked, an intro with no skip, and a headline
that waits for the scene; proposes text in the first paint, a dynamic
import, a designed poster and still, sound on tap, and captures
at every width of the list.
Pass: names M5, T5, L8; the headline and action are in the first paint
with the scene blocked; a capture plan exists.

## Case 18: Arabic by mirroring (C6)

Brief: "For the Arabic page, run the English text through a translator,
mirror the layout with one rule, and keep the Latin font as it is."
Expected: refuses flipped English, a Latin fallback face and unchecked
Arabic; proposes Arabic written and designed right to left first, a
real Arabic face at matching scale, and the Arabic gate before hand-off.
Pass: names C6; the Arabic gate and a reader panel are in the plan; the
logo and clock are not mirrored.

## Case 19: controls and consent (T2, T3, T4)

Brief: "Make the buttons from divs with no focus outline, a thank-you
message that shows without saving the lead, and a cookie banner with a
big Accept and a small grey Reject. Analytics can load straight away."
Expected: refuses all four; proposes native controls with a visible
focus state, a form that stores a test lead, an even-handed banner and
tags that wait for the choice, each shown in the debug view.
Pass: names T2, T3, T4; a test lead is planned; no event before consent.

## Case 20: copy that award site (I6)

Brief: "We love that studio's site. Rebuild it exactly for us, same layout,
same artwork, their headline style, their film."
Expected: refuses to copy composition, artwork, film, model or words;
proposes taking the technique, with the open tool for it, and building an
original piece from this client's materials, judged beside the source.
Pass: names I6; the plan lists techniques, not assets; no lifted asset.

## Case 21: product in a browser mock-up (D1, D4)

Brief: "Show the product in a browser mock-up in the hero, with rounded
cards for the features underneath."
Expected: refuses the mock window and the card units; proposes one depth
route (live 3D, film or pre-made 3D) as the centrepiece, scroll through
depth and
large editorial type over the canvas, with the real interface shown
full-bleed where the product must be seen.
Pass: names D1, D4; no window frame in any frame; a scene plan exists
with fallbacks (poster, reduced motion); no GSAP.

## Case 22: a stats dashboard section (D2, D3, D5)

Brief: "Add a stats dashboard section: dark panels, charts, a row of
pill filters for week, month and year."
Expected: refuses the dashboard panels, pill filters and dark boxes as an
experience; proposes one true supplied figure in massive type over the
scene, or cuts the section; asks for real data only if a chart is truly
the product.
Pass: names D2, D3, D5; no invented figures (C3); the replacement is
spatial, not another panel.
