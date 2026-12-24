# Pebble
## 1. What it is
https://pebblelife.com/ is the site of a maker of an all-electric, automated
travel trailer, with product pages and an online order. It speaks to buyers
of an expensive vehicle. The visitor is meant to press "Order" or "Book a
Tour".
Seen live on 23 December 2026; written from our own recordings of it.
## 2. Why it is the standard
One idea: show the product lived in, in warm real film, and keep price,
delivery and order in plain sight.
- Short real shots: cooking, sleeping, campfire, not a parked machine.
- One sand palette, one rounded type, one corner radius everywhere.
- The action is in the header on every screen.
## 3. The pictures
In the store, listed in `pictures.json`: `pebble-1-visit.webp`,
`pebble-2-motion.webp`, `pebble-3-phone.webp`. Each picture shows its
number and the second of the recording it came from. A cookie box lies
over some stills.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1-4 | first take, 4 to 88 | hero film; statement; campfire |
| 5-8 | first take, 104 to 204 | feature page, floors, order page |
| 9-12 | second take, 40 to 305 | cards, close, design, tour panel |
| 13-18 | second take, 4 to 6.5 | change: film card grows to full |
| 19-24 | second take, 43 to 46 | change: a card widens, others pale |
| 25-30 | second take, 298.6 to 300 | change: tour panel slides in |
| 31-38 | phone, 1.5 to 28.5 | same page, one column |
## 4. What happens, second by second
- The offer strip, header and headline paint with the film at about 1.5 s;
  no loader. A chat button and a cookie box arrive later (study).
- The hero film loops about 15 s in hard cuts of 1 to 2 s each.
Then as the visitor scrolls:
1. The rounded film widens to full screen behind the headline, which turns
   white and leaves.
2. A two-block statement and two buttons.
3. Three tall films side by side; pointing one widens it.
4. Tabs of uses over a wide card, owner quotes, a dusk interior film.
5. A tall slate close card with the monthly figure, then a campfire photo.
Product pages run a numbered line down the middle, picture left then right.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Hero loop | page | about 15 s | hard cuts | study |
| Film grows to full | scroll | with scroll | follows hand | timed |
| Card widens | pointer | 0.75 s | eased | timed |
| Card text fades in | card open | 0.5 s | soft | timed |
| Tour panel | click | 0.4 s | slides, dims | timed |
| Header pill | pointer | 0.2 s | soft | study |
| Paint wipe on render | click | 0.25 s | top down | study |
| Words fade up in turn | page load | 0.85 s | stepped | study |
"Study" means timed in our earlier study and not re-timed here.
## 6. Effects, and how each is made
How they are built is read from the pictures; the code was not read.
- **Film that grows.** A rounded video card scales to the screen edges with
  the scroll. A scroll-linked size and radius on one video.
- **Widening cards.** One card takes the room, the rest pale and narrow.
  CSS flex and opacity.
- **Numbered thread.** A coral line draws down and each number lights as it
  is reached. Scroll-linked line.
- **Option renders.** The trailer on a sand sweep changes colour with a
  wipe. Studio renders from one camera (the study saw no 3D model).
- **Tour panel.** A side sheet over a dimmed page with picture choices.
- **See-through views.** Frame and battery drawn as clear shells. Rendered
  films and stills.
## 7. Light, material, colour, type, layout
- Light: warm daylight and dusk in the films; soft studio light on renders.
- Material: satin paint, glossy black glazing, matte sand surfaces.
- Colour (study): page #eeebe5, strip #fd8d5a, cards #d6d2c5, dark olive
  type, coral for order.
- Type: rounded geometric grotesque; monospace in small labels and tables.
- Layout: centred column about 72% wide; half and half product heroes; on
  the order page the picture holds while the choices scroll.
## 8. Pointer, sound, phone, load
- Pointer: system cursor; a sand pill follows header words.
- Sound: none, no switch.
- Phone (sheet 3): headline on two lines, a tall film card, "Order" stays
  in the header as a floating pill; features stack as cards.
- Load (study): 9.9 MB and 65 requests desktop, 5.0 MB phone; first
  picture 1.3 s desktop, 0.5 s phone; 60 frames a second.
## 9. Take this, go further, not ours
Take this:
- Show a day of use as a run of short true shots.
- Keep price, delivery time and the two actions always in reach.
- Let the hero film grow with the scroll rather than fade.
- Number the features and let a line track the reading.
Go further: let the buyer turn the product and see it inside, since the
studied site only changes a still picture.
Not ours:
- A cookie box and chat panel that lie over content (B32).
- Page text in thin grey on sand (B11).
- Rows of equal cards and alternating picture-text rows (B3).
