# Messenger
## 1. What it is
https://messenger.abeto.co/ is a small 3D town on a tiny planet, played in
the browser and shared with other visitors: a show piece by the studio
Abeto (gaming, sport and entertainment), for players and designers. At the
end the visitor has walked the town and seen five errands to do; there is
no offer, form or contact.
Seen live on 23 December 2026; written from our own recordings of it.
## 2. Why it is the standard
One idea: a hand-drawn town you can walk round, with a job to do in it.
- One drawing rule covers people, houses, letters and buttons.
- A planet small enough to cross, with other people walking in it.
- A girl with a reason to move: five deliveries, each with a count.
## 3. The pictures
In the store, listed in `pictures.json`: `messenger-abeto-1-visit.webp`,
`messenger-abeto-2-motion.webp`, `messenger-abeto-3-phone.webp`. Each
picture shows its number and the second of its recording.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1-2 | desktop, 9 and 29 | title planet; envelope while loading |
| 3-4 | 34 and 39 | the street behind her; speech box, low camera |
| 5-6 | 58 and 63 | side buttons, road curving with the planet |
| 7-9 | 76, 86 and 97 | hill, shed, painted patches, another player |
| 10 | 109 | outfit arrows, camera gone through a wall |
| 11-12 | 116 and 119 | errand list; camera closes in on its own |
| 13-18 | 3.2 to 7.8 | change: white sheet off, planet and letters |
| 19-24 | 25.1 to 27.5 | change: Begin tumbles, dive, white wipe |
| 25-30 | 32.8 to 36 | change: wipe onto the street, camera turns |
| 31-36 | phone, 0 to 34 | title, loading, street, speech, stick, close |
## 4. What happens, second by second
Desktop main walk:
- 0 to 1.7 s: white. 1.7 to 4 s: a tiny wobbling envelope, "loading".
- 4 to 8 s: a slanted teal sheet slides up, the planet grows, nine letter
  blocks tumble in, "Begin" pops up. The planet turns and waits for ever.
- 25 s: Begin pressed: the button tumbles, the camera dives, a white sheet
  wipes up and the envelope returns for 6 s.
- 33 to 36 s: the sheet slides off a street; the camera pushes in behind the
  girl, then circles to face her. Three short lines of speech.
- 53 s on: town. She walks or runs where you click or drag; you turn the
  camera, change her clothes, send a small gesture, or open the list.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Envelope wobble | loading | 0.6 s a loop | looping | timed |
| Planet grows | page load | about 2 s | still growing | timed |
| Letters tumble in | page load | 1 s | one by one | timed |
| Begin button lands | page load | 0.7 s | a bounce | timed |
| Button tumbles | a press | 0.8 s | falls away | timed |
| Slanted sheet | arrival, press | 0.5 to 1.3 s | eased | timed |
| Camera circles her | by itself | 1.2 s | smooth | timed |
| Speech box regrows | next line | 0.8 s | folds, opens | timed |
| Speech text types | a line | 35 to 40 a sec | even | timed |
| Camera follows her | walking | lags 0.5 s | soft | timed |
| Checklist card grows | a press | 0.45 s | grows, writes | timed |
| Outfit camera swing | a press | 1 s | half circle | timed |
Exact easing curves were not measured.
## 6. Effects, and how each is made
- **Toon planet.** A round island town with inked edges and two flat tones.
  Build it from small street pieces wrapped on a sphere, give every material
  a two-step light, add an outline pass and one hard sun for crisp shadows.
  Real 3D models in three.js; the walking surface follows the sphere.
- **Painted surfaces.** Patchy grass and worn walls in a second flat colour,
  sky in brush-like streaks. Painted textures on the models and a slowly
  moving sky picture.
- **Slanted sheet change.** One flat plane, straight edge at about eight
  degrees, slides across to hide loading and uncover the next view. A
  full-screen layer with eased movement, used the same way every time.
- **Character and follow camera.** A rigged girl with walk and run cycles,
  camera behind and above that lags and curves with the planet, plus scripted
  swings for speech and outfit. A rigged model and camera code.
- **Living town.** Other players, birds and clouds move by; a kneeling man
  works at a boat. Animated models, and a small server that sends positions.
- **Speech box.** A paper card that folds and regrows, a blue name tag, text
  typed letter by letter. Web elements over the canvas.
Objects are real models, never shapes drawn by code.
## 7. Light, material, colour, type, layout
- Light: one hard sun, sharp shadows that move with the walker; no glow,
  fog or blur.
- Material: matte, flat colour with a broken pen outline.
- Colour: sky #65c0bd, cream letters #ecf0e1, road #6e8e8d, walls #8c8875
  and #aabeb0, one yellow for Begin, one red bag, one blue for tags.
- Type: the title is 3D maze-like blocks, each about a seventh of the screen
  high; all other words are thin hand-lettered capitals. Speech capitals
  are about 20 px at 1920 wide, under 2 percent of the height (measured).
- Layout: the world fills the screen; four paper squares at the right edge,
  speech box at the foot.
## 8. Pointer, sound, phone, load
- Pointer: system arrow and hand; clicking or dragging the ground walks.
- Sound: a quiet tune, open air, birds, typing ticks and footsteps after
  Begin; the music button mutes all (read from levels, not heard).
- Phone (sheet 3): the same world tall; a finger held down shows a white
  dot that works as a stick. Picture 33 has a tear from the recording.
- Load: title ready at 8 s (phone 5.5 s), town about 9 s after Begin; 109
  requests, 5.9 MB, about 60 frames a second.
## 9. Take this, go further, not ours
Take this:
- Give the visitor a count of jobs left: people go back to finish it.
- Draw the buttons in the same hand as the world: nothing feels bolted on.
- Use one change effect everywhere: it soon reads as the brand.
- Keep the whole town small in file size: smooth movement keeps people.
Go further: let a delivery lead to a real offer with a plain button.
Not ours:
- A gate and two waits before the visitor can play (B27).
- Sound that begins without a press on a sound control (B30).
- Speech text of about 12 px (B11).
- A camera that passes into walls and into the character.
