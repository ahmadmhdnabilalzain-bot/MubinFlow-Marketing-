# Viral presets

Verified: 2026-12-11

Read this to choose or refuse a Viral Hub preset: a fixed stunt or look
applied to a subject photo. Source: Higgsfield's read-only connector,
`get_presets`, source viral, 87 entries over two pages, read 2026-12-11.
Nothing was run. Price per preset: not found (the quote comes from the
generation call; we make none while rule 4cy stands).

## What a preset is

A preset is a recipe that chooses its own model. It is not a model id
and a plan row cannot name it as one. Name the preset in the plan,
prove it on one clip, and never copy its text.

## The one schema read (Floating fall, kind chain)

- `media`: Character (one image, required), Location (0 or 1 image),
  Products (0 to 3 images). Each slot takes a media id or an object
  with `id` and `type` (media_input or image_job).
- `slot_values`: Prompt, text, up to 60,000 characters, optional.
- `choice_values`: resolution 480p, 720p (default), 1080p; aspect ratio
  auto, 21:9, 16:9, 4:3, 1:1, 3:4, 9:16 (default 9:16).
- `config`: empty. Slot names are internal ids.
- The other 86 presets were not opened. Their slots are not read: do
  not assume these three. Open the preset's detail (read-only) before
  planning a row around it.
- The connector's "readiness" checks structure, not who owns the media.

## What the 87 do (names as listed)

- Camera and move: Wild ride, Orbit 360, Earth zoom, Bullet time, High
  flip, Superstar, 3D render, Incline and Lidar transition,
  Architecture wave.
- Product and ad friendly: Floating fall, Smash and grab, Lacewalker,
  Boarding pass, Studio slide, Scrapbook collage.
- Transformation and time: Vanish, Melting, Burning man, Frozen in
  motion, Act natural, Stop world, Cutout, World morphing, Eyes in,
  Sticker peel, Action figure, Selfception, Clones, Infinite clones,
  Selfie twin.
- Scale and fantasy: Monster dab, Street colossus, Orbital presence,
  Casual monster slayer, Agamemnon, Mighty fighter, Knight's diary,
  Fairytale castle, Moonwalk, Blue depth, Lost in a book, Race track,
  2000's paparazzi.
- Comic stunts: Pigeons, Puffin ride, Penguin ride, Dolphin ride,
  Skatedog. Painting recreations: Fallen angel, Cyclope, Pearl
  earring, Argus, Monet muse.
- Looks (one visual treatment each): Comic, Flash comic, Sketch,
  Canvas, Palette, Hand paint, Akrill, Paper, Origami, Marble,
  Magazine, Vintage, Modern, Two color, Noir, Cold vision,
  Overexposed, Random Glow, Ultraviolet, Toxic, Acid, LSD, Lava,
  Ocean, Bubbles, Particles, Fragments, Windows, Tracking,
  Multiverse, Broken mirror, Cannabis, Ink Riot.

No description was given for Stop world and Lost in a book: do not
assume what they do.

## Choosing: use it for, avoid it for

- Use it for a product or fashion hook where the subject is a product
  or a consented person: Floating fall, Smash and grab, Studio slide,
  Boarding pass, Earth zoom, Orbit 360, Wild ride, Scrapbook collage.
- Avoid it for exact geometry, labels or small print: a preset
  rewrites the scene and has no label lock.
- Avoid it for a UAE brand: Cannabis, Casual monster slayer, Burning
  man (flames and fighting), the animal-ride comics (off tone). The
  reason is tone and local norms, not capability (judgment).

## Refuse

- A painting recreation of any person without recorded consent.
- A real customer's or stranger's face as the subject.
- Arabic text from a look that adds words (Magazine, Windows): not
  found. View a test first; lay real Arabic on afterwards.
- Pasting a preset's own text into a prompt or a client document.
