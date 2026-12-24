# Umami Land
## 1. What it is
A browser theme park about Japanese food, made for Google to show diners and
home cooks dishes they could look up and order. The maker was MediaMonks. It
was at umamiland.withgoogle.com, which now goes to google.com. At the end the
visitor searches a dish, finds a place nearby that serves it, or takes a
phone wallpaper. NOT SEEN LIVE: the site is offline. This stands on two short
desktop films and nine pictures, with no sound.
## 2. Why it is the standard
One idea: food is the landscape, and you walk about in it.
- Rice balls are houses, egg blocks are steps, a parfait is a swing ride.
- A rice-ball guide with a face tells you where you are and what to find.
- Every find is answered at once: counter, confetti, then a dish card.
## 3. The pictures
In the store, listed in `pictures.json`: `umami-land-1-visit.webp` and
`umami-land-2-motion.webp`. There is no phone sheet. Films are A and B; a
time is seconds in that film. Stills show 0.0 s.
| No. | Source, second | Look at |
|-------|--------------------|----------------------------------------|
| 1 | still | title screen with START |
| 2 | still | the guide sets the hunt, 0 of 3 |
| 3-4 | still; film A 1.5 | rice street, the guide from behind |
| 5-7 | film B 3.5 to 8 | search typed, found card, dish card |
| 8 | film A 4 | park map as a sheet of dish icons |
| 9-11 | film A 6.5 to 17.5 | leaf tunnel, sweet land, night street |
| 12 | still | gift shop of phone wallpapers |
| 13-20 | film A 1.6 to 4.6 | change: the map rises in a wave |
| 21-28 | film A 5.2 to 7.8 | change: tunnel, round window, new land |
| 29-36 | film B 4 to 7.4 | change: white shape becomes each card |
## 4. What happens, second by second
No film shows the load or the first press. From the stills: a title screen
with a sky of bowls, the logo and one START button. Then, on the films:
- A 0 s: the guide says welcome back before a tower of sushi.
- A 0.5 to 1 s: bubble and button shrink away; the view settles behind it.
- A 1.9 to 3.1 s: the compass press dims the screen; a pale wave rises with
  a padlock badge; small badges circle it and the map sheet shows.
- A 4 to 5.3 s: map cards slide from one land to the next.
- A 5.5 to 7 s: the sheet drops; a leaf tunnel with a yellow road flies
  past; a round window at its end opens into the new land.
- A 16.3 to 18.6 s: the night street of giant glowing dumplings.
Sweet Kingdom challenge (film B): the guide states the hunt; a tap on a
glowing spot types the dish name into a search bar (2.5 to 3.7 s); "You've
found it" with confetti (4.1 to 6 s); the dish card with "learn more" and
"near me" (7 s); a note asking you to come back (9.5 to 10.5 s); the view
then turns round the land (11 to 14 s).
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Guide bubble closes | OK press | about 0.6 s | shrinks | study |
| Map sheet rises | compass | about 1 s | wave swells | timed |
| Land to land ride | Go explore | about 1.3 s | window grows | study |
| Card shape change | taps | 0.5 to 1 s | stretches | study |
| Search name types | hotspot | about 1.2 s | letter by letter | study |
| Confetti | a find | several s | falls, turns | study |
| Sheet drops | Go explore | about 0.4 s | falls away | study |
Frame rate, load time and finger-to-screen delay: unknown, the site is gone.
## 6. Effects, and how each is made
- **Food as scenery.** Painted flat shapes of rice, egg and sweets stand in
  a full round view, with a few real 3D objects for what moves (the maker's
  account). We would make it with real 3D models and painted panoramas in
  three.js.
- **White shapes that stretch.** A white blob squashes, stretches and lands
  as the next card. Layers: dimmed world, shape, card. We would make it as
  prepared animation, never as a drawn scene object.
- **Leaf tunnel.** A ring of leaves and a yellow road rush past, then a
  circle at the far end grows until the new land fills the screen. We would
  make it with a three.js tunnel of real leaf models or prepared film.
- **The wave sheet.** A pale wave rises from the bottom edge, carries a lock
  badge and settles flat into the menu while the world dims behind it.
- **The guide.** A rice ball with seaweed, dot eyes and long arms, thin
  outline; it speaks in bubbles and stands in view. A real 3D character.
- **Mood by land.** Each land has one sky and ground colour; only the night
  street glows.
## 7. Light, material, colour, type, layout
- Light: flat, soft painted shading; distance fades into the sky colour.
- Material: paper grain on painted food; glossy glow only at night.
- Colour, by eye: rice street cream and pale blue; sweets candy pink under
  blue; night wine red with yellow lamps; controls one bright blue on white.
  Entry page lists #2779a7, #49c5b6, #ECD06F.
- Type: plain geometric sans, small: card titles about 2% of screen height,
  body about 1.3%. Thick cut-letter logo with a white edge.
- Layout: full window; brand and land top left, counter and chevron top
  right, sound bottom left, two round buttons bottom right.
## 8. Pointer, sound, phone, load
- Pointer: plain arrow, hand on controls; glowing magnifier spots to press.
- Sound: a speaker button sits bottom left. What it played is unknown.
- Phone: one upright title picture only, with the logo, START and a note.
  The maker says phones were supported. No phone walk was seen.
- Load: unknown. The maker built the still scenery as one sphere with moving
  objects on top so that it loaded fast.
## 9. Take this, go further, not ours
Take this:
- Turn a range of products into places to walk, one land per family: looking
  becomes a trip, and people remember where things were.
- Give a small hunt with a count of three: a visible target keeps them going.
- Let one friendly character say every instruction in one bubble: no manual.
- Answer each find with two plain actions, read more or get it near you: the
  interest turns into a visit while it is warm.
- Change cards with one soft shape: the eye is never lost.
Go further: show the hunt's clue on screen all the time, so a visitor who
pauses does not forget what to look for, with card text large enough to read.
Not ours:
- A START gate that must be pressed before the world appears (B27).
- Small card text, about 1.3% of screen height (B11).
- A speech bubble that must be closed on arrival in each land (B32).
- Three cards in a row after one find before the world returns.
