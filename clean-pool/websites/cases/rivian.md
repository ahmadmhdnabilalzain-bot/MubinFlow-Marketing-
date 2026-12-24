# Rivian
## 1. What it is
https://rivian.com/ is the site of an electric truck and SUV maker, for
buyers who want to choose and order one. It ends at "Design yours", "Book a
drive" or, for the new R2, "Reserve". Seen live on 23 December 2026;
written from our own recordings of it.
## 2. Why it is the standard
One idea: the car is the star, and the car pages lead to choosing it.
- The model name is huge and the car stands in front of the letters.
- Two scenes open by a growing shape; others cut or slide.
- Amber marks the main action in the header and on film, price beside it;
  on the car stage the two buttons are black and white.
## 3. The pictures
In the store, listed in `pictures.json`: `rivian-1-visit.webp`,
`rivian-2-motion.webp`, `rivian-3-phone.webp`. Each picture shows its
number and the second of its recording.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1 | teaser home, 12 | R2 letters either side of a film card |
| 2 | US home, 4 | hero film, offer, two buttons, slide dots |
| 3-4 | US home, 20 and 38 | R1S then R2 stage, name behind car |
| 5 | model page, 52 | cabin film with the huge name |
| 6 | model page, 84 | "Take the long way", route drawn on the road |
| 7 | R2 page, 97 | nested pill windows between "R" and "2" |
| 8 | technology, 148 | road film over flat colour shapes |
| 9 | technology, 180 | dusk photograph, a calm close |
| 10 | not found, 175 | an upright front lamp is the 0 of 404 |
| 11-16 | US home, 22-38 | change: stage slides sideways, R1S to R2 |
| 17-22 | model page, 74-83 | change: pill window grows to full screen |
| 23-28 | R2 page, 90-98 | change: window inside window, by itself |
| 29-34 | phone, 0-48 | hero, model film, lineup, cabin, menu |
## 4. What happens, second by second
- 0 to 1.5 s: header, then hero film and headline. No loader. A blurred
  still stands in for about 1 s (study).
- The hero is a slide show with dots. The wipe between slides is from our
  study; in our recordings one slide held about 23 s.
- Scroll: the hero leaves, "R1S" rises in black with the car in front.
- Scroll again: the stage moves SIDEWAYS, R1S out left, R2 in from the
  right, then R1T. It holds when the hand stops.
- Model page: white, then film with a huge name fading in letter by letter,
  cuts about one a second, then tall cards, then a lineup with a turning car.
- A pill-shaped window of hills grows to full screen as one scrolls; the
  words come one by one and a yellow route draws along the road.
- R2 page: a window opens between "R" and "2", and a new scene opens inside
  it about every 2 s without scrolling; then the lineup.
  "Design yours" opens a configurator: the car, with choices at the side.
- Technology: flat shapes drift at different speeds, a canyon film, a photo
  row that moves alone, a spoken request lit word by word, a sunset.
- End: newsletter, model names large, legal row.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Hero slide holds | page load | 20 s | still | study |
| Slide wipe | time | about 0.6 s | eases out | study |
| Camera sway on film | idle | 1.3 s a sway | in and out | study |
| Model stage sideways | scroll | with the hand | lags, settles | seen |
| Pill window grows | scroll | about 2.5 s of hand | corners stay | timed |
| Words and route line | scroll | about 1.5 s | one by one | timed |
| R2 windows | itself | about 2 s each | grows from centre | timed |
| R2 letters part | film | 0.6 s | to screen edges | timed |
| Car turns on lineup | tab | about 0.7 s | picture set | study |
| Name fades in | page load | 0.5 s | letter by letter | study |
| Menu panel | pointer | 0.2 s wait, 0.2 s | fades | study |
| Phone menu sheet | tap | about 0.2 s | drops | study |
'Timed' is from our recordings; 'study' is from our earlier study and
not re-timed. Easing curves were not measured.
## 6. Effects, and how each is made
- **Name behind the car**: a huge black word sits on a flat #f2f2f2
  ground and the car cut-out with a soft shadow
  stands over it. One render or photo of the real car, cut out.
- **Sideways model stage**: the three cars sit on one long strip that the
  scroll slides across, lagging a little. Three cut-outs and native scroll.
- **Growing window**: a mask shaped like a stadium grows from small to full
  screen over a film; the corners stay round until late. Real film, a CSS
  clip mask tied to scroll.
- **Window inside window**: a smaller stadium opens in the centre with the
  next film and grows to cover the last. Prepared film clips, a timer and a
  pause button.
- **Route on the road**: a yellow line draws along the real road with a pin at
  its end. One photo and a line drawn over it, matched to the road.
- **Turning car**: a set of pictures swapped as the tab or drag changes. Render
  each angle of the real model; no live 3D is needed.
## 7. Light, material, colour, type, layout
- Light: real daylight in film: low sun, overcast, dusk, one night garage.
- Material: real paint, seats, road; studio cut-outs with one soft shadow.
- Colour: white, off-white #f2f2f2, black type, stage grey, amber #fca904
  for main actions; terracotta on some pages.
- Type: one wide rounded grotesque. The huge name capitals are about 23
  percent of screen height (its foot is behind the car).
- Measured on full-size frames of 2560 x 1440 (halve for 1280 x 720):
  model headline capitals 31 px (2.2 percent), price line 15 px (1.0).
- Layout: full-width media, hero words about 2 percent in from the left,
  price low left, two pills low right, a floating white header with margin.
## 8. Pointer, sound, phone, load
- Pointer: system cursor; a grey pill behind a menu word, then its panel; a
  "Drag" bubble on the car and cabin; a Play disc that lags behind it.
- Sound: none on any recording and no sound switch.
- Phone (sheet 3): headline on top, film full screen with the giant name,
  price and two pills; lineup keeps the drag turn; the header becomes
  "R1S lineup / Design yours / menu". The chat button covers a figure.
- Load (study, container): first paint 0.3 s, load 1.8 s, 3.6 MB desktop
  and 4.4 MB phone (133 and 327 requests); 61 frames a second at rest.
## 9. Take this, go further, not ours
Take this:
- Name, price and two buttons on the first screen: a buyer acts at once.
- Give the main step its own colour: the eye learns where to press.
- Grow a window into a scene under the hand: the visitor feels they opened
  it, so they look longer.
- Draw a feature over a real photo: it explains better than a paragraph.
- Let the header change to the page: the next step is never far.
Go further: a model page that says why this car suits this family.
Not ours:
- A privacy card and a floating chat button over the first screen (B32).
- A blank wait of about 2 s on the R2 page (B31).
- Pure white page behind the car in places (B8).
