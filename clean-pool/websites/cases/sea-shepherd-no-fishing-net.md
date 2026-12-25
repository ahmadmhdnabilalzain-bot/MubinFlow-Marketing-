# Sea Shepherd, no-fishing.net
## 1. What it is
https://www.no-fishing.net/ is a one-page campaign against fishing nets for
an ocean conservation charity (climate and non-profit), built by the studio
makemepulse, for donors. At the end the visitor chooses a sum on a slider,
presses "Donate" and picks France or Worldwide.
Seen live on 23 December 2026; written from our own recordings of it.
## 2. Why it is the standard
One idea: the world is wrapped in net, and your money clears it.
- The problem is one picture: a globe whose seas are covered in mesh.
- Cleaned water is lighter, so progress is seen, not told.
- The giving slider changes the sea in front of the donor.
## 3. The pictures
In the store, listed in `pictures.json`:
`sea-shepherd-no-fishing-net-1-visit.webp`,
`sea-shepherd-no-fishing-net-2-motion.webp`,
`sea-shepherd-no-fishing-net-3-phone.webp`. Each picture shows its number
and the second of its recording.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1 | return, 8 | netted globe bleeding off, one sentence, button |
| 2-3 | first walk, 70.5 and 80 | film: storm sea, then net in water |
| 4 | return, 140 | globe, one huge figure, ring handle |
| 5 | return, 152 | ship names large beside cleared water |
| 6-7 | return, 200 and 234 | white panel sliding in; fleet cards |
| 8-9 | return, 300 and 332 | one ship on net; clear patch at a high sum |
| 10-11 | return, 400 and 433 | France or Worldwide; "the project" |
| 12-17 | first walk, 85.5 to 89.8 | change: black, ships, globe, words |
| 18-23 | return, 145.6 to 151.5 | change: drag the ring, sea lightens |
| 24-29 | return, 304 to 330 | change: the clear patch grows |
| 30-35 | phone, 10 to 160 | entry, film, figure, fleet, ship, slider |
## 4. What happens, second by second
Return visit, from navigation:
- 0 to 5 s: the globe fades up, then logo, address, headline and button, one
  at a time. It then stands still.
- "Take action": a 14.5 s film of four shots (dark sea, waves, net in the
  water, net from above), with "Skip".
- Impact view: black, ships, globe, figure, note and ring arrive in about
  3.5 s. Six figures follow each other, ending on 19 vaquitas.
- Drag the ring handle to the end: the ground turns lighter and patches of
  clean water open round each ship. Ship names, fleet cards, ship panels.
- "Take action": a close 3D sea with one ship. Slide 5 to 500 dollars and
  the clean patch grows, gulls arrive, the camera pulls back.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Entry words and button | page load | about 3 s | one by one | timed |
| Film | a press | 14.5 s | hard cuts | timed |
| Globe arrives | film ends | about 3.5 s | one thing a time | timed |
| Figure changes | waiting | 4.1 s each | out, gap, in | timed |
| Ring drag to fleet | a drag | about 1.4 s | follows the hand | timed |
| Ship panel slides | a press | 1.1 s, 2.4 full | from the right | timed |
| Clear patch grows | a slider stop | about 1 s | camera eases out | timed |
| Fleet cards slide in | a press | about 1.4 s | middle first | timed |
| Button fills from pointer | pointer | 0.35 s | grows outwards | study |
| Ring handle springs back | letting go | 0.6 s | soft | study |
"Study" means timed in our earlier study and not re-timed here. Exact
easing curves were not measured.
## 6. Effects, and how each is made
- **The netted globe.** A globe with land in low relief and a fine net drawn
  in pale lines over the sea. Make a globe model, raise the land, lay a
  seamless net picture on the water, light it softly from upper left. Real 3D
  model in three.js.
- **The sea made clean.** Soft-edged lighter patches open round each ship.
  Paint a mask on the water that blends to the clean colour; grow it with a
  drag or a slider, and darken the ground behind it for the dirty state.
- **The donation sea.** A tilted view of water covered in net, one model ship
  in a clear round, flat birds flapping past. Model ship and birds, move the
  water gently, tie patch size, bird number and camera distance to the sum.
- **Ring handle.** A dashed ring around the globe with a round knob; drag it
  and a lighter ground follows from the left. A circle path in the 3D scene
  and a pointer drag.
- **Opening film.** Four short shots of sea and net, cut hard, in order: the
  sea first, then what is in it. Prepared film, made or shot by us.
- **Panels that keep the place.** White sheets slide from the side while the
  globe stays behind, dimmed. Web layers over the canvas.
Objects are real models or film, never shapes drawn by code.
## 7. Light, material, colour, type, layout
- Light: soft and cool from the upper left, pale upper limb, indigo below; a
  grain over the dark views.
- Material: matte globe, camouflage ship paint, flat lit water.
- Colour: ground #111111 to #131313 (#1f1d25 when clean), sea #262749 to
  #36376b, land #577fac to #618bbd, clean water #7f90fc, action blue #4456d6.
- Type: a flared display serif for headlines, figures and names, a geometric
  sans for text. Headline 35 px, figure 64, body 14 on 24; ship name 95
  in its panel and about 55 on the globe.
- Layout: text on the left third, globe leaving by three edges; later
  number, globe and note in thirds with much dark space.
## 8. Pointer, sound, phone, load
- Pointer: a hand over globe and slider; the entry button fills from the
  pointer; round buttons grow and turn white.
- Sound: one bed under the film only, started by the press; no switch.
- Phone (sheet 3): globe on top, words below; full-screen white panels; the
  slider works the same. 60 frames a second.
- Load: first picture 0.7 s, 63 requests, 14.1 MB.
## 9. Take this, go further, not ours
Take this:
- Show the problem as one object: people grasp it before reading.
- Let the sum change the scene: a donor sees what the next step buys.
- Show figures one at a time and end on the smallest: it feels personal.
- Keep the place behind every panel: nobody gets lost.
Go further: print what each sum pays for beside the slider.
Not ours:
- Five seconds of staged arrival before the button (B27).
- Film sound that starts from a press not naming sound (B30).
- A still first screen where nothing moves (B25).
