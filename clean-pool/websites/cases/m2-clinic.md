# M2 Clinic
## 1. What it is
https://m2clinic.ru/en is the site of a new dentistry and aesthetic medicine
clinic in Moscow, for local patients; at the end the visitor should book an
appointment. Found through the maker's case page (Pellucid Studio, 2026).
Seen live on 23 December 2026; written from our own recordings of it.
## 2. Why it is the standard
One idea: the 3D tooth explains the treatment, it does not decorate.
- A light bar cuts the tooth open by itself and shows pulp and canals.
- Black ground, one warm gold accent on the one word that matters.
- Every change, from field to section, is made by the same line of light.
## 3. The pictures
In the store, listed in `pictures.json`: `m2-clinic-1-visit.webp`,
`m2-clinic-2-motion.webp`, `m2-clinic-3-phone.webp`. Each picture shows its
number and the second of its recording.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1-2 | walk, 4 and 40 | tooth cut open, then turning whole |
| 3-4 | walk, 60 and 68 | jaw (surgery tab); bite with braces |
| 5-6 | walk, 84 and 92 | the line brightens words, then aligners |
| 7 | walk, 104 | implant half filled by the line, price |
| 8 | walk, 114 | veneers, crowns, root canal with prices |
| 9 | walk, 128 | splint and extraction rows, with prices |
| 10 | walk, 162 | the huge wordmark footer |
| 11-16 | walk, 3 to 5.2 | the light bar cuts the tooth |
| 17-22 | walk, 57.4 to 59.6 | change of field: tooth to jaw |
| 23-28 | walk, 83 to 87.8 | scroll: line lights words, braces go |
| 29-34 | phone, 1.5 to 30 | hero, cut tooth, list with prices |
## 4. What happens, second by second
- About 0.4 s: a dark page; words and tooth fade up over a glow on the floor.
  No loader, no gate.
- The tooth turns very slowly. Every 6 s an upright bar of light crosses it
  (about 0.9 s); early on each pass switches whole and cut, later passes
  leave it whole.
Then:
1. Tabs for therapy, surgery, orthodontics, prosthodontics: the words fade,
   a flat light plate wipes the old model and uncovers the new one.
2. "Our approach": on scroll the model moves to the centre and grows; a thin
   line runs down, brightening two text blocks and turning one word of each
   gold, then changes the model (cut tooth, or braces to aligners).
3. A two-column list of ten services with "from" prices.
4. Ten service blocks: the object waits as a faint outline; the gold line
   fills it as it passes, stopping when the hand stops.
5. Founder, first-visit block on cream, lobby photo, then a huge wordmark
   rises in the footer.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Words and tooth | load | about 0.4 s | fade up | timed |
| Tooth turning | by itself | about 20 s, side to side | drift | estimated |
| Light bar, cut | every 6 s | about 0.9 s | sweeps across | timed |
| Field change | a tab | about 0.5 s | fade, wipe | timed |
| Model to centre | scroll | about 3 s here | follows hand | timed |
| Braces to clear | scroll | about 1.3 s | sweeps across | timed |
| Line lights words | scroll | follows hand | stops with it | study |
| Object fills | scroll | follows hand | stops with it | study |
| Ring cursor | pointer | not timed | swells | not measured |
No full turn of the tooth was seen, so seconds per turn cannot be given.
Scroll figures are from our own scrolling. Easing was not measured.
## 6. Effects, and how each is made
Their code was not read; this is read from the pictures.
- **The cut by light.** A bright upright bar passes and the tooth behind it
  is now sectioned. Make a whole and a cut model in one pose; a vertical
  clip plane moves across, a glowing strip riding it. Real 3D in three.js.
- **One lit object on black.** The tooth stands on a soft pool of light with
  a faint reflection, like a jewel. One warm key light from front left, a
  copper rim, a glossy floor.
- **Wipe by plate.** A flat light plate swaps tooth for jaw, so no model
  pops in. A rectangle of light covers the change.
- **A line that reads the page.** A thin gold line travels with the scroll,
  brightening text and filling objects. Tie its height to scroll position;
  clip each object along it.
- **Outline to solid.** Each service object starts as a pale wire drawing
  and becomes metal and enamel. Draw a second edge version of each real
  model and cross-clip with the line.
- **One gold word.** Each headline has one warm word; the rest is ivory.
## 7. Light, material, colour, type, layout
- Light: warm key from front left, copper rim, soft floor reflection.
- Material: satin ivory enamel, matte bone, metal implant, clear aligner.
- Colour: background #0c0c09, text #efecdd, gold #d3a173, cream sections
  #f1ecde.
- Type: a neutral sans, headline 96 px at 1920 on a 96 px line, lead 20.8 px,
  mono section marks, an italic serif footer wordmark.
- Layout: centred grid about 1350 px, words left, object right, hairline
  rows in lists, large empty dark areas.
## 8. Pointer, sound, phone, load
- Pointer: a small gold dot in a ring that swells to a disc on controls; a
  drag turns the tooth; a slider end jumps to whole or cut.
- Sound: none.
- Phone (sheet 3): tooth on top, slider and tabs under it, two full-width
  buttons; the cut runs the same way.
- Load: about 0.6 s to the tooth; 66 requests, 11.2 MB; 60 frames a second.
  A dark rectangle covered part of the tooth on one graphics card.
## 9. Take this, go further, not ours
Take this:
- Make the 3D object answer a patient's question ("what is inside?"): fear
  drops when the inside is seen.
- Show it by itself on a slow loop: nobody has to know to touch it.
- Use one device for every change: the page feels made as one.
- Show "from" prices beside each service, and the booking button in the
  first screen; the header leaves on scroll and pictures 5 to 10 show none.
Go further: make the text blocks larger and lighter, and turn the tooth to
face the visitor at the moment of each cut.
Not ours:
- A cookie bar over the first phone screen (B32).
- Small grey text on black (B11).
- A smooth-scroll library that the loaded scripts name (B26, B42).
