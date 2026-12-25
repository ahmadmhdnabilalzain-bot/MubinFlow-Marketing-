# Anima (therapy practice)
## 1. What it is
https://anima.peachworlds.com/ is a one-page site for a talking-therapy
practice, built as a showcase template of a no-code 3D builder; the practice
and its words are invented. For adults looking for help; at the end the
visitor should press "Book session". Seen live on 23 December 2026; written
from our own recordings of it.
## 2. Why it is the standard
One idea: therapy is a walk through calm rooms, one room for each step.
- One dusty blue world of arches and a mirror floor, never a cut.
- One large object in each room stands for one idea: chair, key, stones.
- Warm light only where the eye should go; the rest is cool and even.
## 3. The pictures
In the store, listed in `pictures.json`: `anima-wellness-1-visit.webp`,
`anima-wellness-2-motion.webp`, `anima-wellness-3-phone.webp`. Each picture
shows its number and the second of its recording.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1 | walk, 1.5 | the wait: ring, wordmark, builder's mark |
| 2 | walk, 4.8 | first room: bust, mirror, arch, a key far off |
| 3-4 | walk, 24 and 40 | camera passes the arch; a chair appears |
| 5 | walk, 60 | rust chair before a round window with a tree |
| 6-7 | walk, 84 and 96 | the key: first behind words, then clear |
| 8 | walk, 132 | stones stacked on a rock, four glass cards |
| 9 | walk, 160 | chess pieces on tiles before a warm arch |
| 10 | hover take, 216 | the client quote, a warm arch |
| 11-16 | walk, 3.2 to 5.4 | arrival: loader, room, headline, button |
| 17-22 | walk, 27 to 52 | change: hero words leave, chair room comes |
| 23-28 | walk, 92 to 112 | the key turning, then the next room |
| 29-34 | phone, 8 to 148 | hero, chair, key, stones, shell, stairs |
## 4. What happens, second by second
On the desktop walk (ours began on a warm loader):
- 0 to about 3.6 s: navy screen, the wordmark in a hair-thin ring.
- 3.9 s: the room is there and the headline fades up.
- About 4.8 s: the paragraph; by 5.4 s "Book session".
Then the page scroll drives one camera along a fixed path; scrolling back
replays it. The camera eases behind the hand. In order:
1. Hero: bust and framed mirror, arch with a hanging key behind.
2. About: the leather chair and round window; camera stops facing them.
3. Method: a warm niche with a big black key that turns by itself.
4. Gains: river stones on a rock; small ones sink into one stack.
5. Who it helps: white pawn, black knight and rook on tiles.
6. Quote: an open shell with pearls on the phone (33); chess pieces and a
   warm arch on desktop (10).
7. Passage: pale stairs and columns, no words.
8. End (study): a dark door on still water, "Ready to begin?", one button.
"Read more" under the quote cross-fades back to the hero. "Book session"
leaves for a booking tool's front page; "About" and "Blog" do nothing
(study).
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Loader | page load | 3.6 s | steady | timed |
| Headline, text, button | load | about 1.5 s | fade and rise | timed |
| Camera along the path | scroll | settles in 1 s | eases behind | est. |
| Old words out | scroll | about 0.3 s | fade | timed |
| New words in | scroll | about 1 s | label first | timed |
| Key turning | by itself | 8 s a quarter | even | study |
| Stones into a stack | by itself | about 20 s | slow sink | study |
| Quote to hero | a press | about 0.5 s | cross-fade | study |
| Phone menu drop | a press | about 0.3 s | from the top | study |
Figures marked "study" were timed in the earlier study; exact easing was not
measured. The key: face-on at picture 23, nearly edge-on by picture 27.
## 6. Effects, and how each is made
Their code was not read; this is read from the pictures.
- **One path through rooms.** The visitor walks and never sees a cut. Model
  plain walls, arches, stairs and round windows as one set; key a camera
  path to the scroll. Real 3D models in three.js.
- **Mirror floor.** Every object appears twice and the room feels deep. A
  near-mirror dark floor under a low soft light; the reflection is a second
  render of the room. Three.js with real models.
- **One symbol per room.** A detailed chair, key or stack stands alone, lit
  as sculpture, while the walls stay plain. Real 3D models with rough
  plaster, stone and leather textures.
- **Warm niche.** A cream alcove behind the key is the only warm light, so
  the eye goes there. A soft area light inside the niche, cool light
  elsewhere.
- **Frosted cards.** Services sit on glass plates that blur the room behind,
  so the space stays. HTML layered over the canvas with a backdrop blur.
- **Words that hand over.** The old block fades out, the new one builds
  label, headline, text, cards. Plain HTML tied to scroll ranges.
## 7. Light, material, colour, type, layout
- Light: soft, even and cool, one warm accent; no hard shadows.
- Material: matte plaster, a glossy dark floor, satin bust, glossy chess.
- Colour: walls #565c78, floor #424f7d, words #f3f6fa; rust chair, cream
  niche, dark wood door. Darkened corners and faint grain.
- Type: a geometric sans with one word in italic serif ("journey", "Safe
  place"); headline about 71 px
  on an 80 px line, body about 21 px, at 1920 wide (measured on a still).
- Layout: words on one side or centred, object on the other, wide margins,
  fixed header, sound at bottom left and scroll hint at bottom right.
## 8. Pointer, sound, phone, load
- Pointer: system cursor; nothing turns under the hand, no drag.
- Sound: a soft loop starts on the first press anywhere; a button stops it.
  Not heard by a person.
- Phone (sheet 3): the rooms recomposed tall; cards one per row. In some
  chapters the object is cut off at the screen edge.
- Load: 141 requests, 8.5 MB, first picture 0.3 s, 60 frames a second; the
  loader is what the visitor feels, about 7 s cold (study).
## 9. Take this, go further, not ours
Take this:
- Give each step of a service one room and one object: a visitor remembers
  where each idea was.
- One palette and one material throughout: calm is felt before it is read.
- One warm accent only: the eye never has to search.
- End on a door: the last picture invites the next step.
Go further: keep every word off the object, and end with a short form or a
WhatsApp that answers, not a booking tool's front page.
Not ours:
- A loader that makes the visitor wait (B27).
- Sound that starts without a press on a sound control (B30).
- Small pale text over bright walls (B11).
- "Learn more" buttons (B34) and buttons that open nothing (B32).
- A quote and a practice that do not exist (B20).
