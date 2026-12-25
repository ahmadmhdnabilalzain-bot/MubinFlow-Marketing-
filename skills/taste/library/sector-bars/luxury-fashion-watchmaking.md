# Sector bar: luxury, fashion and watchmaking

The level of the references, not of a tidy shop. Two Cartier worlds were
seen live: [Watches and Wonders](../websites/cartier-watches-and-wonders.md)
("W") and [Le Choeur des Pierres](../websites/cartier-le-choeur-des-pierres.md)
("C"). Four were seen from films only:
[Gucci Dive](../websites/gucci-dive.md) ("G"),
[Moncler Mondogenius](../websites/moncler-mondogenius.md) ("M", not the
Grenoble project the owner named),
[Dioriviera](../websites/dior-dioriviera.md) ("Do") and
[Rouge Dior](../websites/dior-rouge-dior.md) ("Ro"; neither Dior study is a
Sauvage site). Points marked "owner" rest on the owner's words. A reviewer
answers each point yes or no by looking, desktop and phone. It is a bar to
meet, never a scene to copy.

## Points a site must meet

1. Subject: the hero product is modelled and lit, or filmed, at studio level,
   holds at least a third of the screen height in its own scene and is the
   sharpest thing there (W watch about a third; C necklace over half; Ro
   lipstick about half; Do each product on its own plinth).
2. Material: metal, stone, cloth or gloss show real reflections, grain or
   inner depth, with soft light or shadow around them (W mirror steel and
   gold; C gem domes and colour pools; Ro black gloss and chrome bands).
3. Camera or product moves: a timed or scroll-tied move carries the visitor
   on, 0.5 to 3 s a step (W room change 1.3 to 1.8 s; C dive about 2.5 s;
   Do a half turn in 1.2 s; Ro camera down the case and cap lift 1 s).
4. Signature moment: one move made from the product's own shape, colour or
   use, answering the visitor at once (C the dive into the chosen stone; W
   the case-shaped mask; Ro opening the lipstick; G steering the submarine;
   Do painting the print onto the world with the pointer).
5. Journey: at least 5 distinct places or chapters, each with its own light
   or ground (W hall and six rooms; C chooser and stone pages; M five city
   worlds; Do cove to elephant hall; Ro open, cards, shades, gallery).
6. Act to find: the visitor reaches a product or place by choosing, turning,
   driving, opening or painting (C stones; W push and dots; M drag between
   worlds; Do finger trail; Ro scroll opens and closes the case). Owner
   (Gucci): driving a figure through a world; a submarine was seen.
7. Spatial scene: at least one full screen scene with one warm or directed
   light where the product is turned, opened or revealed (W 360 watch; C
   reveal under the pointer; Do sandal 360; Ro open case). Owner (Dior):
   golden-hour light and a turned bottle; no bottle was seen.
8. Change: does the brand's own shape or colour carry the step between
    places, never a spinner and never a loader that holds content?
9. Fixed furniture: name, controls and progress stay in one place on every
   scene (W six dots; C chapters, sound, menu; Ro one white buy pill).
10. Buttons and cursor: at least 3 controls have a state of their own and a
    hover or press answers within 0.4 s with something that belongs to the
    object (C colour halo 0.2 to 0.4 s; W ring grows, X fills black 0.25 s).
11. Colour: at least 2 whole grounds drawn from the products, one for each
    chapter or product, no stray accent (W six; C four or more; M one per
    city; Do three at a time; Ro near-white and deep red).
12. Type: two families at most, one distinct for names, the scene headline
    at least 40 px high at 1920 wide.
13. Words: a scene screen holds a name and one short line; longer text sits
    behind a choice or further down (C one sentence a screen; W two lines).
14. Pictures made for this client of three kinds: the hero, the making
    (hands, sketch, workshop or the collection's print) and a close macro
    (W, C; Ro atelier films and lip close-ups; Do mood boards to print).
15. Sound: offered behind a visible switch that shows off, heard only after
    a press on a control that names sound, and any narration has its words
    as text.
16. Phone: the same scenes recomposed for a tall screen, touch for every
    pointer action (C stones in a column; W larger watch; Do finger trail;
    Ro lipstick fills the upright screen).
17. Speed: main content within 2.5 s (1 s is the aim), smooth scrolling on
    an ordinary laptop and phone, and what is heavy is optimised as far as
    it goes.
18. Sells: from the product's scene a price or "on request", a shop page, a
    boutique or a named person is within 3 actions (W cards and ambassador
    button; Do and Ro "shop"; C fails this and is below the bar here).

## Principles for a scene (never a scene to copy)

- Start from one true property of the thing: shape, stone, cloth, print or
  mechanism. Make the loader or the change out of it.
- For a few hero pieces: one room per piece, lit alone, the maker present as
  a quiet silhouette or hands.
- For a collection by material: let the visitor choose it and make its
  colour the next world.
- Keep the camera calm: a small pointer lean and one timed move per step.

## How it still sells

Offer, proof and a way to see or buy are reachable without the scene. Words
are real text that stays readable without film or sound. A product page ends
with related pieces and a named person or a booking.

## Typical weak versions

- A product grid with a stock video on top and no making.
- A gold gradient, serif headline and glass card standing in for design.
- A spinner, a fade between pages, the same page for every piece.
- Autoplaying music with no switch.
- Beautiful pictures with no price, boutique or contact.

## How to build it

A recipe says how a studied site did it. Where it draws a picture, object or
scene in code (lines, rings, discs, particle shapes), that is their choice,
not ours: ours come from a real model, a picture model or the client, and
code only moves and lights them (5bd). Lettering may be code, at top craft.

- Rooms (W): a low-poly room per chapter with baked light maps and a few
  detailed models under 7 MB, lighter phone set; push starts a timed camera
  and fade. Read from the files loaded, not the code.
- Choose and dive (C): top-down renders with coloured glow layers, a ragged
  noise mask for halos, a timed zoom into a blurred macro. Whether the gem
  refraction is live or rendered is not known.
- Open the product (Ro): a model with the cap as its own part, a studio
  environment map, scroll mapped to camera height and cap position. The maker
  calls it real-time 3D; the rest is our reading.
- Paint the print (Do): a trail mask from pointer positions that mixes the
  print into white materials, camera on a path. Our reading from films.
- Submarine game (G): low-poly scene, chase camera, ring sections repeated.
- Guides: [materials][mat], [lighting][light], [hero scene][hero],
  [transmission and dispersion][glass], [transitions][trans],
  [product shots][cgi].

## What a small UAE client can have

- Kept: one product per scene, its colour as the next ground, the loader
  from the brand's shape, the fixed furniture, one sound switch.
- Made smaller: three rooms or three products as stills or short rendered
  turns with soft parallax instead of modelled rooms; under 8 MB; price or
  "book a visit" one tap away. [judgment]
- Never dropped to a plain grid. A true model of a client's bottle or watch
  comes from their file or a shoot; it is never invented from one photograph.

## Also

A floor that most tidy shops pass, so it is not the bar:

- Body text at least 16 px, readable over whatever is behind it.
- A not-found page in the house's look that links home.
- A consent box with a clear no that does not cover the product for long.
- Contact and legal pages reachable from the menu.

[mat]: ../../../blender/three-d-materials.md
[light]: ../../../blender/three-d-lighting-camera.md
[hero]: ../../../blender/website-product-hero-scene.md
[glass]: ../../../web-library/open-3d-threejs.md
[trans]: ../../../web-library/open-3d-transitions.md
[cgi]: ../../../media-generation/cgi-product-shots.md
