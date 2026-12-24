# Benno's Light
## 1. What it is
https://bennos-light.org/ is one Holocaust survivor's testimony as an
interactive story in six chapters, made by the studio makemepulse for a
remembrance organisation (museums, culture, education). It is for people
learning this history. At the end the visitor has heard the chapters and
can open the pages and archive pictures behind each one.
Seen live on 23 December 2026; written from our own recordings of it.
## 2. Why it is the standard
One idea: the man speaks, and the documents of his life arrive beside him.
- He is cut out on a plain plum ground, so nothing competes with his face.
- Huge wide capitals on paper cards make each chapter feel like a record.
- Every change of screen is a sheet, a slit, a card or a cross-fade, never a
  jump.
## 3. The pictures
In the store, listed in `pictures.json`: `bennos-light-1-visit.webp`,
`bennos-light-2-motion.webp`, `bennos-light-3-phone.webp`. Each picture
shows its number and the second of its recording.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1 | visit, 4 | warning gate, plum button, cookie box |
| 2 | visit, 22 | title card over giant words, eyes photo |
| 3-4 | visit, 47 and 55 | cut-out man; childhood photo takes left side |
| 5 | visit, 71 | crowd film beside him, long caption |
| 6-7 | visit, 121 and 127 | chapter cards; loading marquee with per cent |
| 8 | visit, 139.5 | parchment: handwriting, film inset, school gate |
| 9-10 | visit, 146 and 156 | chapter text page; archive viewer 01/07 |
| 11-12 | return, 256 and 396 | 3D figures by candle light; camp yard |
| 13-18 | visit, 12.9 to 16 | change: press the gate, title rises |
| 19-24 | visit, 42.2 to 46.2 | change: title into chapter one |
| 25-30 | visit, 49 to 54 | change: photo arrives, man moves right |
| 31-36 | phone, 8 to 86 | gate, title, chapter, text page, index |
## 4. What happens, second by second
Desktop, counted on the recording (the first visit waited at the gate):
- 0 to 12.9 s: warning screen about noise and gunfire, one button, with a
  cookie box bottom left.
- 12.9 to 16.6 s: the text clips away, the button closes to a hairline,
  "The story of Benno Kern" rises from masks, then a paper card with eyes.
- 16 to 42 s: title rests; the card stack trembles until "Enter" is pressed.
- 42 to 46.5 s: a plum panel wipes up, a slit opens into the picture, he
  fades in and speaks. Captions change every 6 to 13 s.
- 49 to 116 s: photos and films take turns on the left, he stands right.
- 116 to 124 s: six chapter cards fly in. 125 to 131 s: huge "Loading".
- 131 s on: a parchment scene that pans sideways, then the chapter page with
  its text and an archive viewer. Later chapters use real-time 3D figures;
  chapter two asks the visitor to press and hold, and a candle blooms.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Gate text away | a press | about 0.6 s | lines clip upward | timed |
| Title words rise | after it | about 0.9 s | from masks, settles | timed |
| Press to settled title | a press | about 3.7 s | in steps | timed |
| Panel into chapter | a press | about 1.4 s | wipes up, covers | timed |
| Film opens and fades | by itself | about 2.6 s | slit grows, fade | timed |
| Man slides right | the story | 1.2 s | soft both ends | timed |
| Picture to picture | the story | about 1 s | ghost cross-fade | timed |
| Chapter cards fly in | the index | about 1 s | rush, then rest | timed |
| Loading step | a chapter | about 6 s | stalls part way | timed |
| Button fill; card lift | pointer | 0.1 to 0.3 s | from below | timed |
| Press and hold ring | the visitor | until full | fills evenly | not timed |
Exact easing curves were not measured.
## 6. Effects, and how each is made
- **The man cut out on plum.** You see him with no room behind him. Film him
  on a plain screen, remove the ground, export a clip with transparency, lay
  it over a flat colour, and move that layer sideways when a picture comes.
  We would use prepared film.
- **Archive beside the speaker.** A photo or film appears on the other side
  as he names it. Each item gets a time in the story; at that time the old
  one fades as the new one fades in, both visible for a moment, and the
  caption changes with it. Real archive films and scans with a web timeline.
- **Paper card titles.** A stack of cream sheets with huge dark capitals and
  a strip of a real photograph, each sheet turned a degree, the stack shaking
  softly. Type is set over made paper pictures, moved by small web code.
- **Words that rise from masks.** Each line sits in a clipped box and slides
  up into view, one after another. Web text and CSS, nothing drawn.
- **3D memories.** Stone-like figures in a dark room lit by one candle and a
  lamp: model the people and furniture, give them one pale matte material,
  place a warm light inside the flame, drift the camera slowly. Real models
  in three.js.
- **Press and hold.** A ring fills while the finger is down; at full, the
  candle flares and the scene answers. A timer drives the ring and the light
  in the 3D scene.
Objects are real models or real pictures, never shapes drawn by code.
## 7. Light, material, colour, type, layout
- Light: flat on the man; one warm candle glow in the 3D rooms.
- Material: rough paper, mottled parchment, matte stone figures.
- Colour: plum #4d273e and #482d3b, parchment #c9bfa7, cream #f2ead4,
  taupe #877768 to #938372, pale blue for hover.
- Type: a very wide heavy sans for titles and a small spaced geometric sans
  for text. At 1920 wide (measured): title capitals about 210 px, the
  background name's about 345, chapter page title 140; caption and text
  capitals about 12 px.
- Layout: a fixed top row (name, all chapters, running chapter title,
  chapter content), one large picture area, one caption line below.
## 8. Pointer, sound, phone, load
- Pointer: a small blue dot that swells into a labelled disc on what can be
  opened; cards lift as it passes.
- Sound: starts after the gate press (measured, not heard by a person).
- Phone (sheet 3): recomposed, not shrunk: photo above, man below, captions
  under him, menu at the left and "+" at the right.
- Load: first picture about 1.1 s on desktop and 0.4 s on the phone, first
  load 5.6 MB, 60 frames a second.
## 9. Take this, go further, not ours
Take this:
- Put the person on a plain ground: the eye has nowhere to go but the face.
- Show proof at the moment of the claim: the photo arrives as he says it.
- Make chapters into a stack of cards: the visitor sees how long it is.
- Ask for one small act (hold the candle): people remember what they did.
Go further: let the visitor read the words as large lines, sound off.
Not ours:
- A cookie box over the first screen (B32).
- A gate that must be pressed before the story starts (B27).
- Sound that begins without a sound control pressed (B30).
- Tiny spaced capitals for body text (B11).
- A six-second loading screen between chapters (B31).
