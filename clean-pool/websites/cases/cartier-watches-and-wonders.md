# Cartier at Watches and Wonders

## 1. What it is
https://www.cartier.com/en-fr/watchesandwonders is a jewellery and watch
house's campaign for the year's new watches, inside its shop, for buyers,
collectors and press. The visitor walks six rooms, opens a watch's story and
ends at a button that reaches a person. No price stands in the campaign.
Seen live on 23 December 2026; written from our own recordings of it.

## 2. Why it is the standard
One idea: each craft has its own room, and the watch floats in the middle.
- The layout never moves (name top, watch middle, one link foot) while
  each room has its own material and light.
- A change of room keeps the object on screen: it turns edge-on in black and
  comes out as the next watch.
- The watch is sharper and better lit than anything round it.

## 3. The pictures
In the store, listed in `pictures.json`:
`cartier-watches-and-wonders-1-visit.webp`,
`cartier-watches-and-wonders-2-motion.webp`,
`cartier-watches-and-wonders-3-phone.webp`. Each shows its number and the
second of its recording.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1 | walk, 3 | loader: a watch-case outline with a count |
| 2 | walk, 45 | hall: screens, light on the floor, title |
| 3-4 | walk, 73, 76.6 | steel watch and curved screen; gold one and rocks |
| 5-6 | walk, 83, 87 | cream dome with skeleton watch; spiral stair |
| 7-8 | walk, 93, 97 | cinema wall with hands at work; hanging photos |
| 9-11 | walk, 255 to 330 | the watch's own page, top to loose photos |
| 12 | walk, 357.3 | back: the room opens out of the watch |
| 13-18 | walk, 70.4 to 72.8 | change: hall to first room |
| 19-24 | walk, 74 to 76 | change: watch turns, black, next room |
| 25-30 | walk, 247 to 248.6 | change: room shrinks in a case-shaped mask |
| 31-36 | phone, 2 to 72 | loader, hall, rooms 1, 2, film, sound |

## 4. What happens, second by second
- 2 to 3.5 s: warm brown screen, a case outline counts and changes shape;
  two short lines of white capitals. A cookie box covers the hall.
- Hall: three lattice screens at the back, title "Watches & Wonders", a
  down arrow. The floor light ripples by itself.
- One push of the wheel: the camera swings, the title rides off, black, the
  first watch flies up from a dot. The first room shows about 1.8 s after
  the swing begins.
- Six rooms, one push each, looping: crafts, the jeweller's eye, movement,
  the manufacture, the film, the sound of craft.
- "Explore": the room closes down inside the watch's own shape to a white
  page: name, one paragraph, photographs, the watch to drag round, a film.
- Foot of that page: related watches, a full photo, a black button "Contact
  your ambassador" and "Continue the discovery".

## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Loader count and shape | page load | about 2 to 3 s | steady | study |
| Hall to first room | one push | about 1.8 s | swing, then cut dark | timed |
| Room to room | one push | 1.4 to 2 s | edge-on in black | timed |
| Room to watch page | "Explore" | mask 0.7 s; 1.9 s all | eases | timed |
| Back to room | the X | mask 0.6 s | opens outwards | timed |
| Last room to first | one push | 3.7 to 4 s | 1.3 s of black | study |
| Room names | arrival | 0.3 to 0.5 s | fade | study |
| Camera drift, watch turn | by itself | endless | very slow | study |
| Pointer lean | pointer | follows | small turn | study |
"Study" means timed in our earlier study and not re-timed here. Easing
curves were not measured.

## 6. Effects, and how each is made
How they are built is read from the pictures and file names, not the code.
- **The rooms.** Low, simple rooms with one warm light and long floor
  shadows, black all round. Real 3D with the light baked into pictures,
  shown in three.js with one fixed camera.
- **The floating watch.** Mirror steel or gold with sharp reflections, turns
  slowly; no hand holds it. A detailed 3D model of the real watch with a baked
  reflection picture, lighter for phones.
- **Silhouette people.** Near-black figures at desks with a thin warm edge.
  Flat or low-detail figures lit from behind; they do not move.
- **Change by turning.** The watch turns on its edge while the room fades to
  black, then the next one comes round. One timed move: rotation plus a
  fade of the set, swap the model while edge-on.
- **Shaped mask.** The new page appears through a hole cut in the watch's
  case outline that grows from the watch. An animated mask in three.js.
- **Sound room and film room.** Photographs hang in the air at different
  depths; a curved screen plays the brand film. Flat cards and a video on a
  curved plane in the same 3D room.

## 7. Light, material, colour, type, layout
- Light: one warm interior light in pale rooms, a low pool on the floor in
  dark ones; bloom behind screens, soft vignette.
- Material: brushed metal cylinders, rough pale rock, matte leather strap.
- Colour: hall walls #492f21 with #dad4cd glow; dark room #030303 with a
  #e6e6e3 screen; watch page #f4f4f4 with black text; words on rooms white.
- Type: tall serif capitals for room names, two centred lines; wide thin
  sans for "Explore"; light serif for text. Sizes are page pixels at
  1920 wide: room name capitals 45 px (4.2% of the height), "Explore" 11 px
  (1.0%).
- Layout: name top, watch middle, one link foot, six dots right, "Sound"
  top left. The sides hold only scene.

## 8. Pointer, sound, phone, load
- Pointer: the camera leans a little; in the sound room it turns widely; on
  the watch page a ring says "360" and the watch can be dragged.
- Sound: off until the visitor acts; a "Sound" word switches it. Stories
  also offer a written text. Measured on the track, not heard.
- Phone (sheet 3): the same six rooms tall; the watch 25 to 40% of the
  width; a flick moves one room. A white delivery bar eats the top.
- Load (study, data-centre line): first picture 0.44 s, 274 requests, about
  59 MB desktop and 38 MB phone; 60 frames a second.

## 9. Take this, go further, not ours
Take this:
- One product per room, floating and lit best: the eye has one place to go.
- Keep name, link and dots in one place so the visitor learns once and then
  only watches the world change.
- Make the loader and the change out of the brand's own shape: it is
  remembered without a logo.
- Show people as quiet shapes: craft is felt, nobody looks like stock.
- End a story with a person to contact, not a cart.
Go further: keep "Contact your ambassador" reachable from each room, not
only after a long scroll.
Not ours:
- A counted loader and grey-brown wait before the hall (B27).
- A wheel push that runs a timed change instead of scrolling (B26).
- A film button that opened no player on our visit (B32).
- A white room name that vanishes on a cream wall (B11).
