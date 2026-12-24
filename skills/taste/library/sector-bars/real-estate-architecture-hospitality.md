# Sector bar: real estate, architecture and hospitality

The least a website of ours may be in this sector, from five studies:
[Hubtown](../websites/hubtown.md) ("H"), [BBF](../websites/bbf.md) ("B"),
[Explore Primland](../websites/explore-primland.md) ("P"),
[Springs](../websites/springs.md) ("S", from the studio's films only) and
[Casa Momo](../websites/casa-momo.md) ("C"). A reviewer answers each point
yes or no by looking, desktop and phone. It is a bar to meet, never a scene
to copy. Points marked "owner" rest on the owner's words.

## Points a site must meet

1. Subject: the first screen is the place itself, or one symbol object in its
   own landscape, filling the screen and already moving (B film of 25 cuts;
   C film; P 3D terrain under drifting cloud; H turning cube over water; S
   drifting photograph tiles).
2. Light: one light and one grade across pictures and interface (P one low
   warm sun; C warm side light; B low sun; S renders graded to one green and
   cream; H one electric blue).
3. Journey: at least 5 chapters or places, each with its own picture, ground
   or view (H 6; B 8; C 8; S 6; P estate, venues, close level, seasons).
4. Choose a home: projects, homes or places are chosen by looking or by
   filtering, each with its own page or panel (H map and list; B filter
   words; P pins and houses; S finder by plan or filters; C nine cards).
5. The land is shown: a map, terrain, plan or facade in the site's own
    colours, from a real model, a picture model or the client's drawings and
    never drawn by code, that answers on the pointer or scroll.
6. Signature moment: one move made for this place, 0.3 to 2 s, that the
   visitor starts or watches (P season spreads over the land in 1.4 s; S
   water bands over 1.2 s; H tiles open from the centre in 0.9 s; B film
   shrinks under a falling mark; C a window opens between the name).
7. Changes: between places or pages the ground is covered by the brand's
   colour or mark, never a white flash of loading (P green wipe; B colon,
   1.7 to 2.5 s; C dark olive about 1 s; S and H seamless).
8. Arrival: does the name or mark arrive by its own sequence while the
    visitor can already act, with main content within 2.5 s?
9. Menu or place bar: opens in 0.7 s or less over the dimmed page, and each
   item answers under the pointer (B panel 0.35 s; H panel 0.7 s, words by
   1.2 s; P list 0.5 to 0.7 s; C phone menu 0.6 s).
10. Buttons: at least 3 controls change more than their shade, within 0.5 s
    (H labels decode, rows fill; B arrow leaves and returns; P labels roll,
    cross turns; C labels roll, a chip follows the pointer).
11. Colour: one ground family and at most two accents, chapters free to swap
    ground (C olive, cream, terracotta; P cream and green; B white, colour
    only in pictures; H navy to blue; S cream and dark).
12. Type: a display line of at least 4% of screen height, words arriving by a
    reveal (S capitals a sixth of the screen; C statements 6%; B 45 px of
    1080 with fade and line reveal; H decode; P letter by letter).
13. Pictures made for this developer or host: the building or land, inside,
    and people or place around it, or true renders for what is not built (B
    and C own photography; P renders and photographs; S renders; H renders).
14. Facts where compared: size or rooms, plus at least one of a price or
    "from" figure, a status, or an enquiry that names that home (B status and
    price on the card; S price and price per square metre; P rooms, and
    "from" in the enquiry form; C m2 and guests, check availability on the
    home; H type, status and city).
15. Act: enquire, book or call is within 1 action from every desktop screen
    and 2 on a phone (B and P top pill; C "Book Now", in the phone menu; S
    "contact us"; H contact and WhatsApp).
16. Proof: counts, reviews, named people or designers, construction progress
    (B figures; C review count and host; S construction by month; H counts).
17. Phone: the same places recomposed tall, touch for every pointer action,
    panels that take the screen (P; C; B; H "next" buttons).
18. Smooth: does it scroll and answer smoothly on an ordinary laptop and
    phone (60 frames a second is the aim)?

## Principles for a scene (never a scene to copy)

- For land or a masterplan, open on the whole place and let the buyer go
  down to one home and its facts.
- Give a company with many projects one symbol and one landscape, and reuse
  both.
- Take one idea from the name or place (water, a mark, a season) and let the
  change, the colour and the pointer obey it.
- Change two halves of a screen in opposite directions; never show a blank.

## How it still sells

Price or "from", status, area, plans, brochure and a short form are real text
that work without the scene. A sold out home shows no price (B left two, a
fault). A form asks name, phone, preferred channel (WhatsApp included) and
consent.

## Typical weak versions

- A stock aerial video, a gold gradient and "register your interest".
- A grid of renders with the price only after a form.
- A default map widget with red pins.
- A heavy scene that leaves a phone without words for 5 s (H, a fault).
- A tour lesson that never ends by itself (P on phone and tablet, a fault).

## How to build it

Code draws no object, liquid or particle field (5bc, 5bd): where a recipe
here does, that part is a film, a picture or a render.

A recipe says how a studied site did it. Where it draws a picture, object or
scene in code (lines, rings, discs, particle shapes), that is their choice,
not ours: ours come from a real model, a picture model or the client, and
code only moves and lights them (5bd). Lettering may be code, at top craft.
Their libraries are their choice too: we never use GSAP, and we keep
native scroll with no smooth-scroll library.

- Terrain (P): height model, instanced trees, one sun, cloud sprites and
  shadow maps, two levels of detail behind a branded wipe, pins from a
  table. Three.js and GSAP named by the page. Guides: [city][city],
  [sky and light][sky], [threejs][three].
- Symbol world (H): one self-lit block with bloom, a mirror water plane,
  low-detail ridges, a camera on a fixed path per chapter, tile dissolve.
- Water change (S): a displacement shader of noise or sine bands over about
  1 s and a flow-map ripple on background pictures. The studio says WebGL;
  that it is custom GLSL is not confirmed.
- Photograph route (B, C): 10 to 15 shot film cut at about 1.2 s, two or
  three parallax speeds, a mark-based wipe, rounded masks that square off,
  cut-out objects at depths. No 3D engine. Guides: [scroll][scroll],
  [type][type], [transitions][trans].
- Owner asks BBF for depth-map transitions and ripples and Casa Momo for 3D
  rooms: none seen. A depth-map push over a photograph is our own idea.

## What a small UAE client can have

- Kept: the place on the first screen, five chapters, the drawn map or plan in
  the brand's colours, a home finder, one change made for the place, WhatsApp
  and enquiry in one tap.
- Made smaller: one rendered top view in three zoom steps in place of a live
  terrain; a floor table with pictures in place of a facade model; a still or
  short loop for the first screen, main content within 2.5 s.
- Never dropped to a plain grid. A building, plan or view that was not
  supplied is never drawn as real.

## Also

A floor that most tidy sites pass, so it is not the bar:

- Sound off until asked, with a visible switch (H, P offer it).
- Body text at least 16 px on a solid backing over pictures.
- A not-found page that leads home; legal pages reachable.
- No heading hidden under a floating header on the phone (B, C, faults).

[city]: ../../../blender/city-streets-blocks-terrain.md
[sky]: ../../../blender/city-sky-light-atmosphere.md
[three]: ../../../web-library/open-3d-threejs.md
[scroll]: ../../../web-library/open-motion-scroll.md
[type]: ../../../web-library/open-motion-type.md
[trans]: ../../../web-library/open-3d-transitions.md
