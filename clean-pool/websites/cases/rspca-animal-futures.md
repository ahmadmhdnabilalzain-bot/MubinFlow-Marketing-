# RSPCA Animal Futures
## 1. What it is
https://www.rspca.org.uk/webContent/animalfutures/ is a one-page game
about five possible futures for animals, for an animal charity (climate and
non-profit), made by Unseen Studio, for young people and the public. At the
end the visitor has healed a world, collected fact cards and can share.
Seen live on 23 December 2026; written from our own recordings of it.
## 2. Why it is the standard
One idea: each future is a small island you can turn over and repair.
- Comparing futures is one physical gesture: the island flips.
- Answering well makes the land visibly grow back.
- The whole screen takes the world's colour, so the mood is read at once.
## 3. The pictures
In the store, listed in `pictures.json`: `rspca-animal-futures-1-visit.webp`,
`rspca-animal-futures-2-motion.webp`,
`rspca-animal-futures-3-phone.webp`. Each picture shows its number and the
second of its recording.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1-2 | desktop, 2 and 24 | story on blue; title over painted clouds |
| 3 | 46 | three companion cards, models breaking out |
| 4-8 | 166 to 229 | five worlds, each with its own colour |
| 9 | 245 | world view: island left, story right, hotspots |
| 10-12 | return, 208 to 240 | quiz; "Well done!"; reward cards |
| 13-18 | desktop, 40.6 to 44.4 | change: title, clouds, dive to island |
| 19-24 | 211.4 to 213.7 | change: island rolls over to next world |
| 25-30 | return, 221.6 to 224.4 | change: dead land heals, trees grow |
| 31-36 | phone, 0 to 56 | story, card, lobby, world view, quiz |
## 4. What happens, second by second
Desktop main walk:
- 0 to about 23 s: flat blue, "It's 2050..." fading in line by line; the
  loader is a toothed badge that becomes "skip introduction". A cookie box
  sits over this first screen.
- 25 to 40 s: the title waits; clouds drift, small sparks float.
- 41 to 44 s: the camera tips into the clouds, then down on a city island
  seen past a fox, a cow and a dog. Three cards flip up; choose one.
- About 161 s: fly to the island; it flips into the first world. The lobby
  turns to the next world by itself about every 16 s.
- "Explore" slides the island left: three hotspots and a "hold to heal"
  disc. Holding it opens one question.
- A right answer: the animals peek in, the island heals, "Well done!", then
  three reward cards turn over.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Dive to the island | a press | about 3 s | eased | timed |
| Island flip | arrow or wait | 1.9 s in all | roll, rise | timed |
| Island heals | right answer | about 2 s | shrink, grow | timed |
| Lobby turns itself | waiting | every 16 s | steady | timed |
| Into world view | a press | about 2 s | slides left | timed |
| Settings card | a press | 0.4 s, 0.3 s | grows, folds | timed |
| Hold to heal (phone) | holding | about 1.5 s | disc fills all | timed |
| Answer card fill | holding | about 3 s | tilts, fills | timed |
| Arrow discs | pointer | 0.4 s | 6 percent up | study |
| Reward cards turn | a continue | about 1.5 s | one by one | timed |
"Study" means timed in our earlier study and not re-timed here. Exact
easing curves were not measured.
## 6. Effects, and how each is made
- **Island slabs.** Toy-like hexagon islands full of buildings, people and
  vehicles, one tall centre piece. Model each in low detail with flat matte
  colour, one soft light from upper left and a soft glow under the slab,
  seen from a fixed three-quarter camera. Real 3D models in three.js.
- **The flip.** Words fade, the island rolls on a horizontal axis; at edge-on
  the model is swapped for the next, the background colour fades across and
  the new name rises letter by letter. One rotation and one model swap.
- **The healing.** A small sun flares, green spreads over the sand, the dead
  tower shrinks into the ground and a green one grows up, trees and crop
  squares pop in. Two sets of parts on one island, scaled from the ground in
  order, with a ground colour that fades. Real models.
- **The dive.** The title lifts, the camera tips into cloud, then tilts down
  onto the world over the backs of three animals. Painted clouds and one
  camera move.
- **Companions on cards.** The same faceted heads poke out over the top of
  flip-up cards, and sit in the corner with a happiness bar and tips. The
  same model rendered in a card layer.
- **Masked letter reveals.** Titles rise from behind a line, one letter at a
  time. Web text and CSS.
Objects are real models, never shapes drawn by code.
## 7. Light, material, colour, type, layout
- Light: one soft key from upper left and a contact glow under the slab.
- Material: matte, faceted, flat colour; neon edges only in the tech world.
- Colour: title sky #0053e6 to #a2b4f2; worlds about #86b9bb, #2031aa,
  #975746, #3f5af3 and teal; buttons one strong blue with a darker lip;
  share and continue orange-red.
- Type: condensed heavy capitals; title about 130 and 160 px tall on two
  lines, world name about 100, body about 20, centred.
- Layout: island high in the middle, words under; corners hold logo, share,
  cards, settings, companion and counts. World view: island two thirds,
  text one third.
## 8. Pointer, sound, phone, load
- Pointer: arrow and hand; buttons rise a pixel or two, cards glow and lift.
  Drag does not turn the island.
- Sound: offered on the title; on our runs "enter without audio" still gave
  sound (read from levels, not heard).
- Phone (sheet 3): swipe one card; the hold is a real hold that fills the
  screen.
- Load: 14.9 MB, 139 requests on desktop, 10 MB on phone; 50 frames a second
  desktop, 56 phone size.
## 9. Take this, go further, not ours
Take this:
- Let the visitor repair something and watch it change: they remember what
  their choice did.
- Show each option as a small world: comparing takes one look.
- Give a companion and a plain score: a visitor keeps playing to fill it.
- Flip the ground colour with the world: the mood tells the story.
Go further: end with a direct action (give, sign up) as a big button, not a
small line of text.
Not ours:
- A cookie box over the first screen (B32).
- A story and loader that must be sat through or skipped (B27).
- Sound that plays although the visitor chose none (B30).
- A bare white "Not Found" page for a wrong address.
