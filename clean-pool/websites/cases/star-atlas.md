# Star Atlas
## 1. What it is
https://staratlas.com/ and https://experience.staratlas.com/ are the two
sites of a space strategy game: a film-backed landing page, and a scroll
flight in 3D called the Experience. They speak to players. The visitor is
meant to press "Play now" or leave a mail address.
Seen live on 23 December 2026; written from our own recordings of it.
## 2. Why it is the standard
One idea: in a loud genre, a quiet flight on warm paper where planets, ships
and stations are drawn with coloured dots.
- One material, dots, for planets, ships and stations.
- The way in is a passage: through a white light, out onto paper.
- A chapter rail and a distance counter make the journey felt.
The landing page is the weaker half and is not the model.
## 3. The pictures
In the store, listed in `pictures.json`: `star-atlas-1-visit.webp`,
`star-atlas-2-motion.webp`, `star-atlas-3-phone.webp`. Each picture shows
its number and the second of the recording it came from.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1-2 | landing take, 16 and 84 | film, sign-up card, figures |
| 3-10 | flight take, 72 to 284 | gate, title, scenes, menu |
| 11-12 | inner take, 20 and 135 | gallery and game page |
| 13-18 | flight take, 88 to 93 | change: light into paper, title |
| 19-24 | flight take, 113 to 120 | change: words blur, planet |
| 25-30 | flight take, 229 to 232 | change: station grows nearer |
| 31-38 | phone 3, 9, 15, 30, 22, 5, 11, 18 | loader, gate, chapter 1, landing |
## 4. What happens, second by second
Flight take, after the click on the entry disc:
1. 0 to 0.3 s: the text and video card fade.
2. 2 to 3 s: the light swells to white.
3. 3 to 4 s: it shrinks to a dot into the paper.
4. 4 to 6 s: the first title sharpens out of blur, rings around it.
Then, on scroll:
5. The title blurs away and a planet of dots rises in the same place.
6. A short caption sits low left of each scene.
7. Three characters wait with a question about which side to join.
8. A station builds from flecks and passes the camera.
9. The menu is a dark sky with five pages placed like orbit points.
The end holds on "Play now", a gallery link and a trailer (study).
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Entry to title | click | 6 s | swell, shrink | timed |
| Title sharpens | arrival | 1.5 s | letter groups | timed |
| Planet appears | scroll | about 3 s | follows hand | timed |
| Station nears | scroll | about 3 s | follows hand | timed |
| Scene words | scroll | 1.4 s | rise and fade | study |
| Menu disc | click | 0.5 s | rush, settle | study |
| Money figures | in view | 2.4 s | counts up | study |
| Landing film cuts | page | 1 to 3 s | hard cuts | study |
"Study" means timed in our earlier study and not re-timed here.
## 6. Effects, and how each is made
How they are built is read from the pictures and the study's file list; the
code was not read.
- **Dot bodies.** Thousands of two-colour points, warm on one side and cool
  on the other. Point clouds drawn from compressed meshes.
- **Depth.** Near dots blur and streak, far ones are tiny and sharp.
- **Blur titles.** Words arrive and leave soft. Animated blur and opacity on
  groups of letters.
- **Entry light.** Radial streaks round a white core with a pink rim. A full
  screen shader or film.
- **Dotted rings.** Thin circles turning behind each chapter head.
- **Characters.** Lit cut-outs with a soft floor shadow.
- **Rail.** Numbered diamonds whose line lengthens with progress.
## 7. Light, material, colour, type, layout
- Light: none on the bodies; colour does the shading.
- Material: paper with fine grain; dots.
- Colour (study): paper #e5dcd4, charcoal type, orange marks; entry
  cornflower blue; menu plum to navy; landing near-black teal with cyan.
- Type: light rounded sans in the flight; wide display and monospace on the
  landing page.
- Layout: centre line or low left, one small block at a time, wide margins.
## 8. Pointer, sound, phone, load
- Pointer: system hand and arrow; the enter words trail the pointer.
- Sound: in the Experience, starts on the entry click; a small bar mark
  switches it (study). Landing page silent.
- Phone (sheet 3): same gate and first chapter, rail kept, no counter; the
  landing sign-up card fills most of the screen.
- Load (study): Experience 8.4 MB, about 4 s to the gate (about 14 s on a
  cold phone load); landing 72.5 MB; 60 frames a second.
## 9. Take this, go further, not ours
Take this:
- Pick one drawing material and make every object from it.
- Go quiet and light where the whole field goes dark and loud.
- Show progress as distance and named chapters that can be jumped to.
- End the journey on the offer.
Go further: keep every scroll stretch busy, and keep captions dark enough to
read on the paper.
Not ours:
- A loader and a click gate before anything is read (B27).
- Pale grey body text on paper (B11).
- Long stretches of bare rings with nothing to see (B7).
- A sign-up card and cookie card over the first view (B32).
- Sound that starts before a sound control is named (B30).
- The scroll replaced by the page's own (B26).
- A pale loader of about 14 s on a cold phone load (study) (B31).
