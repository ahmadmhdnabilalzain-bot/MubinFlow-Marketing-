# Framework: photography and image rules for documents

Verified: 2026-12-14

## When to use

Selecting, cropping, treating and placing pictures in catalogues,
reports, brochures and kits. Photography rights and likeness are in
[compliance](../../../compliance/SKILL.md); generated images in
[media-generation](../../../media-generation/SKILL.md).

## Rule: image chosen for a job, then checked

1. Each picture has one job: show a product, a place, a person at
   work, or proof. Done when the caption could be written without
   guessing.
2. Resolution: 300 ppi at final size for print is the usual target
   [judgment]; 150 ppi is a floor for large, far-viewed items.
   Run here: `doc-checks.mjs ppi 1600 1067 210 140` gave 194 ppi, below
   300 but above 150; `ppi 800 600 297 210` (a web image stretched to
   A4) gave 68. A "web" file never goes to print.
3. Crop to the story, not to the frame; keep the same crop family
   in a set (all head-and-shoulder, all wide).
4. Colour: one grade across a set. Convert once, at the printer's
   profile (see [colour and proofs](../f2/colour-and-proofs.md)).
5. Text over a picture: contrast 4.5:1 for body, 3:1 for large text
   [S7905], and 3:1 for icons and graphic parts [S7907], measured on the
   worst part of the picture, with a tint or
   a solid band when it fails.
6. Alt text for every image in a PDF or web version (see
   [digital accessibility](../../../compliance/digital-accessibility.md)).

## Starting points [judgment]

- Bleed images 3 mm past trim; keep faces and logos 5 mm inside trim.
- Gutter: keep faces off the fold on a bound spread.
- Gradient overlays: 40 to 60 per cent black from the bottom.
- Cut-outs for catalogue products on white or on a light neutral; one
  light direction; soft shadow the same on all.
- Local people: pictures of real staff, with consent; no stock people
  posed as staff. Dress and setting suit the audience.

## When to depart

- Client has no photography: we sell no shoot. Ask for the client's own
  pictures, or make one with Nano Banana 3, Flux 3.1 or Muse Image 2
  with disclosure, only for a setting or mood: never their real
  product, place or staff.
- Low-res archive picture the client insists on: print it small, in a
  tint panel, with the date and a note.

## Trap

Upscaling a small file in software: the ppi number rises, the detail
does not. Judge by pixels, not by the setting.

## Choosing

- Catalogue products: cut-outs, same light. Not lifestyle shots in a
  row: they differ in scale.
- Annual report: people and place, with captions. Not abstract stock.
- Real estate: client renders and site photos labelled as such. Not
  mixed without a label.
Each choice names why the nearest alternative fails here (4gx).

## Worked example (invented)

A Dubai clinic profile has a 2400 x 1600 px waiting-room picture to
span 200 mm: `ppi 2400 1600 200 133` gave about 305, fine. A staff photo
of 600 x 800 px at 60 x 80 mm gave 254: acceptable for a small card,
and noted in the job sheet.
