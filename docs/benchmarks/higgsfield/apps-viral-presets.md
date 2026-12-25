# Presets: Viral Hub (87 entries), with the inputs read

Read 2026-12-11 with the read-only `get_presets` call (source viral,
two pages of 50, total 87). Nothing run, no sample generated. Each
preset's own page text is paraphrased here in our words. Price per
preset: "not found" (the listing gives none; the quote comes from the
generation call, which we do not make under rule 4cy).

## Input schema (read for Floating fall only)

One preset's detail was opened (Floating fall, kind "chain"). Its
execution schema, called `execute_preset`:

- media: Character (one image, required), Location (0 or 1 image),
  Products (0 to 3 images). Each slot takes a media id, or an object
  {id, type media_input or image_job}.
- slot_values: Prompt, text, up to 60,000 characters, optional.
- choice_values: resolution 480p, 720p (default), 1080p; aspect ratio
  auto, 21:9, 16:9, 4:3, 1:1, 3:4, 9:16 (default 9:16).
- config: empty. Slot names are internal ids, so a client must read
  the schema for each preset before filling it.
- The other 86 presets were not opened one by one: their slots are
  "not read". Do not assume the same three slots. Open the detail
  (read-only) before planning a row around one.
- "Readiness" is reported by the connector from the supplied inputs;
  it checks structure, not ownership of the media.

## Scene and story effects (one subject photo in, a stunt out)

Camera and move: Wild ride (high-speed orbit, overhead to ground),
Orbit 360 (smooth full circle round a photo), Earth zoom (orbit to
street level in one move), Bullet time (frozen 360 move in a cafe),
High flip (camera flips overhead to a new place), Superstar (stadium
crowd, face on the big screen), 3D render (orbit round a model, mouse
clicks only), Incline and Lidar transition (world tilts, loose objects
slide), Architecture wave (buildings ripple behind the subject).

Product and ad friendly: Floating fall (belongings float, product
close-ups), Smash and grab (car window, product, getaway), Lacewalker
(tiny double crosses handbag straps), Boarding pass (outfit and place
change at each giant ticket), Studio slide (copies slide past at
different depths), Scrapbook collage (centre body, inset close-ups).

Transformation and time: Vanish, Melting, Burning man, Frozen in
motion, Act natural, Stop world (no description given), Cutout
(surroundings break into layers), World morphing, Eyes in (dive
through the pupil), Sticker peel, Action figure (stiff toy review),
Selfception (recursive zoom), Clones, Infinite clones, Selfie twin.

Scale and fantasy: Monster dab, Street colossus, Orbital presence,
Casual monster slayer, Agamemnon, Mighty fighter, Knight's diary,
Fairytale castle, Moonwalk, Blue depth, Lost in a book (no
description), Race track, 2000's paparazzi (VHS look).

Comic stunts: Pigeons, Puffin ride, Penguin ride, Dolphin ride,
Skatedog. Painting recreations (split screen, you in the artwork):
Fallen angel (Cabanel), Cyclope (Redon), Pearl earring (Vermeer),
Argus (Riviere), Monet muse.

## Look presets (a visual treatment, one line each)

Comic, Flash comic, Sketch, Canvas, Palette, Hand paint, Akrill,
Paper, Origami, Marble, Magazine, Vintage, Modern, Two color, Noir,
Cold vision, Overexposed, Random Glow, Ultraviolet, Toxic, Acid, LSD,
Lava, Ocean, Bubbles, Particles, Fragments, Windows, Tracking,
Multiverse, Broken mirror, Cannabis (smoky poster look), Ink Riot.

## Verdicts

Not routed: these presets choose their own model, and client film is Muse
Video 2 or Happy Wan and client pictures Nano Banana 3, Flux 3.1 or Muse
Image 2 only. Study them as looks.

- Pick for client work: Floating fall, Smash and grab, Studio slide,
  Boarding pass, Earth zoom, Orbit 360, Wild ride, Scrapbook collage
  (product or fashion hooks where the subject is a consented person
  or a product, not a real customer).
- Not for a UAE brand: Cannabis, Casual monster slayer, Burning man
  (flames and fighting), and any painting recreation of a person
  without recorded consent; the comic-ride presets (animals) are off
  tone for a brand. Reason: tone and local norms, not capability.
- Each is a fixed recipe: name it and prove it on one clip; never paste
  or copy its text. Our own samples of Comic and Scrapbook collage
  are in `tools-and-apps.md`.
- Arabic text in a preset result: "not found"; the looks that add
  words (Magazine, Windows) need a viewed test first.
