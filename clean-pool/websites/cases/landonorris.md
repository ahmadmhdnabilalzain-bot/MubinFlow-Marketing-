# Lando Norris
## 1. What it is
https://landonorris.com/ is the personal brand site of a Formula 1 driver,
built by the studio OFF+BRAND (gaming, sport and entertainment). It is for
fans, sponsors and shoppers. At the end the visitor goes to the store, to
his socials or to a business enquiry.
Seen live on 23 December 2026; written from our own recordings of it.
## 2. Why it is the standard
One idea: the driver and his helmet are one thing, seen in one acid lime.
- His face is the page; a real 3D helmet shows through it under the pointer.
- Very big type and his own handwriting give a racing poster feel.
- Every screen changes its ground or layout, so the scroll never repeats.
## 3. The pictures
In the store, listed in `pictures.json`: `landonorris-1-visit.webp`,
`landonorris-2-motion.webp`, `landonorris-3-phone.webp`. Each picture
shows its number and the second of its recording.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1-2 | desktop, 3 and 6.3 | flat lime loader, one stroke of the mark |
| 3-4 | 45 and 73 | photo under signature; statement in two faces |
| 5-6 | 92 and 128 | photo wall on sage; on track, off track split |
| 7-8 | 163 and 195 | helmet grid; partners with giant handwriting |
| 9-10 | 230 and 258 | footer with helmet; menu with four photos |
| 11-12 | 298 and 345 | helmet floating in a headline; glowing circuit |
| 13-18 | 3 to 7.3 | change: loader, "4" window with face, page |
| 19-24 | 7.5 to 10.5 | change: helmet drains off the face in slices |
| 25-30 | 274.6 to 278.4 | change: menu, lime screen, new page |
| 31-36 | phone, 6 to 66 | loader, hero, message, wall, split, hero |
## 4. What happens, second by second
Desktop main walk:
- 0 to 7 s: navy, then flat lime with one stroke of the mark and two small
  words; at 7 s a window shaped like his "4" shows his face, then the page.
- 7 to 40 s: hero. A helmet sweeps over the face in wavy slices and drains
  away, again and again.
- 41 to 57 s: the hero card shrinks into an olive frame, a quote runs
  sideways and a lime signature draws itself as you scroll.
- 55 to 80 s: a statement; 76 to 121 s: a photo wall whose ground turns
  from olive to sage to off-white.
- 122 to 207 s: track split, helmet banner, helmet grid, store, partners,
  socials cards. 207 s: the footer rises with the helmet.
- From the menu: a new page arrives through a full lime screen.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Loader | page load | about 5 s | holds still | timed |
| Window to page | loader end | about 0.2 s | a cut | timed |
| Helmet slices off face | by itself | about 3 s a go | wavy edges | timed |
| Mask under pointer | pointer | 0.5 to 1.5 s | pieces fade out | study |
| Lime bar wipes on text | scroll | 0.3 to 0.8 s | quick, then stops | study |
| Menu sheet drops | a press | 0.5 s | curved edge | study |
| Menu names and photos | the sheet | 1 s to 1.45 s | unfold in order | study |
| Page change | a click | about 2.8 s | grow, hold, burst | study |
| Square button fill | pointer | 0.35 s | lime pours in | study |
| Pointer columns | pointer | 1.9 s to rest | fast, long tail | study |
| Signature draws | scroll | as far as you go | tied to scroll | timed |
| Social cards fan out | scroll | about 1 s | soft stop | study |
"Study" means timed in our earlier study and not re-timed here. Exact
easing curves were not measured.
## 6. Effects, and how each is made
- **The helmet under the face.** The face is a photograph; a gloss helmet
  lies behind it. Where the pointer goes, or on its own, a wavy liquid
  shape cuts the photo and the helmet shows. Shoot the face, model the
  helmet, light it with a studio map, render both in one canvas and drive
  the cut with a moving mask. A real 3D helmet in three.js.
- **Mirror visor and special shells.** Gloss paint, a mirror-black visor, a
  clear shell and a disco-ball version. One helmet model, several material
  sets, one bright studio light map. Real models.
- **Signature that draws itself.** A lime line writes across the photo as you
  scroll. Scan the real signature as a path and reveal it by scroll position.
  His own writing, not an invented line.
- **Glowing circuit.** A race track as a lime light tube seen at a tilt on
  black. Model the track outline as a ribbon, give it an emissive edge and a
  soft glow, let the camera drift. A real model in three.js.
- **The new page through lime.** The menu drops, a lime screen covers all,
  the mark appears, a window bursts open on the next page. Full-screen
  layers in the site's colour, timed in web code.
- **Text wipes.** A lime block slides across a line and leaves the words
  behind it. A small web animation per line.
Objects are real models or photographs, never shapes drawn by code.
## 7. Light, material, colour, type, layout
- Light: soft white studio on the face; hard gloss on helmets.
- Material: gloss paint, chrome visor, matte black cloth, clean paper.
- Colour: off-white #fbfbf8, lime #d1ff00, olive #272a1e, near black
  #111111; photos on the wall turn duotone until opened.
- Type: Mona Sans variable for the sans, Brier serif for chosen words in
  lime, tall condensed numbers. At 1920 wide (measured): statement
  capitals about 100 px, body about 22 px.
- Layout: name top left, store and menu top right; one centred subject per
  screen; grids only for helmets.
## 8. Pointer, sound, phone, load
- Pointer: opens the helmet mask and moves menu columns; a small system
  arrow otherwise.
- Sound: none at all.
- Phone (sheet 3): rebuilt tall: same face, "Tap to lock", plain menu list.
  One sideways recording shows only a "please rotate" screen. 60 frames a
  second.
- Load: ready in about 7 s (5 s of it loader); 59 requests, 5.3 MB desktop,
  6.9 MB phone.
## 9. Take this, go further, not ours
Take this:
- Put the thing the person is known for inside the portrait: curiosity makes
  visitors move the pointer.
- Keep one loud colour and use it only on the brand: people remember it.
- Change the ground colour as the story turns: it marks chapters without
  any label.
- Use the person's own hand: it reads as a real signature, not a logo.
Go further: let the helmet answer to the tilt of the phone.
Not ours:
- A loader that holds the face back for seconds (B27).
- Captions too small to read (B11).
- A privacy link that leads to nothing (B32).
