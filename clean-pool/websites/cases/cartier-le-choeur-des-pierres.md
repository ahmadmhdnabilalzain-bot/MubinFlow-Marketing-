# Cartier, Le Choeur des Pierres

## 1. What it is
https://www.cartier.com/en-fr/lechoeurdespierres is a jewellery house's page
for one high-jewellery collection in two chapters, for clients and press.
The visitor chooses a stone, meets its necklace and reads how it was made.
No price or buy button stands inside it; the shop menu is the way to buy.
Seen live on 23 December 2026; written from our own recordings of it.

## 2. Why it is the standard
One idea: the stone is the menu, and its colour becomes the whole next world.
- One daylight falls on stones and paper alike, so they look like real things.
- The change from stone to necklace never cuts: the camera goes inside it.
- The design drawing under the jewel shows how it was made.

## 3. The pictures
In the store, listed in `pictures.json`:
`cartier-le-choeur-des-pierres-1-visit.webp`,
`cartier-le-choeur-des-pierres-2-motion.webp`,
`cartier-le-choeur-des-pierres-3-phone.webp`. Each shows its number and the
second of its recording.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1 | walk, 60 | three stones on white paper, window shadows, title |
| 2 | walk, 76.5 | inside the ruby: soft bright facets in its colour |
| 3-4 | walk, 80, 88 | necklace on water light; drawing patches spread |
| 5-7 | walk, 124 to 144 | one sentence, colour flooding up, a second one |
| 8-10 | walk, 170 to 252 | necklace from above, drawing tile, macro stone |
| 11-12 | walk, 292, 324 | the same pattern in sapphire blue |
| 13-18 | walk, 75.2 to 79.7 | change: chooser, into the stone, out |
| 19-24 | walk, 81 to 88 | change: white patches eat the photo |
| 25-30 | walk, 130 to 140 | change: red cloud rises and takes the screen |
| 31-36 | phone, 2 to 70 | loader, chooser, stones, necklace, drawing |

## 4. What happens, second by second
- A cookie box and a country box cover a dimmed chooser; behind them the
  stones and title are already drawn.
- Phone first load: 1.6 to 3.3 s, a coloured stone shape with a counter and
  "Click anywhere to enable sound"; the stones stand by 7 s.
- Chooser: three stones (five in chapter I) on pale paper, soft shadows
  drifting. A ring follows the pointer, beside it "Choose a stone".
- Click: titles fade, the camera rushes into the stone, about a second
  among its facets, then the necklace comes out of the colour with its name.
- Necklace screen: the pointer carries a white disc that shows the gouache
  design drawing under the jewel. It waits until the visitor scrolls.
- Scroll: one sentence; the colour cloud; a second sentence; photos; sister
  pieces; hands.
- End: the last photo slides away and the chooser rises from below.

## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Stone halo | pointer | 0.2 to 0.4 s | grows, then fades | timed |
| Titles leave | click | about 0.45 s | soft fade | timed |
| Dive to necklace | click | about 2.5 s; name 4 s | rush, then soft | timed |
| Drawing patches | scroll | about 4 s here | follows the hand | timed |
| Colour flood | scroll | about 10 s here | follows the hand | timed |
| Necklace X to chooser | click | 0.5 s out, 0.5 s in | even | timed |
| Chapter I to II | click | about 1.9 s | out and in, diagonal | timed |
| Scroll settling | hand stops | about 1 s | eases to rest | study |
The two scroll rows depend on how fast the visitor scrolls. "Study" means
timed in our earlier study; easing curves were not measured.

## 6. Effects, and how each is made
How they are built is read from the pictures; the code was not read.
- **Stones on paper.** Glossy domes with a hard white highlight and a pool of
  their own colour on the paper. Photographs or renders of real stones on a
  paper ground; a drifting window-shadow layer over the paper screens.
- **Ink halo.** A ragged stain of the stone's colour blooms on hover. A noise
  mask grows from the stone's centre in the stone's sampled colour.
- **Into the stone.** Camera pushes in, the picture turns into huge soft
  facets, then dissolves to the necklace. A macro film or render of the
  stone's inside, crossfaded by a timed move, not scroll.
- **Drawing reveal.** Ragged white blots spread over the photograph and show
  the drawing exactly underneath. Two registered pictures (photo, gouache)
  and a noise mask tied to scroll; a round soft mask on the pointer.
- **Colour flood.** A soft cloud edge climbs from the foot until the screen
  is one deep colour, and the next words appear inside it. A shader on a
  real cloud film, tinted to the stone.
- **Water light.** Slow caustic light ripples over the coloured grounds, as
  a looping film or shader under the necklace cut-out.

## 7. Light, material, colour, type, layout
- Light: one soft daylight from upper left; soft bands as through a window.
- Material: wet-gloss stone, matte paper, metal and pave diamonds sharp.
- Colour: paper #ededed with #dadada shade; green #163920 to #88b294; ruby
  deep red; sapphire mid to navy blue; white words on colour.
- Type: tall condensed high-contrast serif, "Le" and "des" italic, a wide
  spaced sans in capitals for names and buttons. Sizes are page
  pixels at 1920 wide: title capitals 92 px (8.5% of the height), buttons
  11 px (1.0%).
  Sentences sharpen word by word as scrolled, about 2 s at a quick scroll.
- Layout: stones on the upper middle line, title at the foot, chapter
  buttons right, "Menu" top left, logo top centre; wide empty paper.

## 8. Pointer, sound, phone, load
- Pointer: thin ring that trails with a label; over a stone "Discover" and a
  name; on a necklace a white disc that shows the drawing; X top right.
- Sound: a "Sound" switch bottom right; a click anywhere starts it. It was
  measured on the tracks, not heard.
- Phone (sheet 3): stones stack in one column; a tap shows the halo, a second
  dives. Same pages, text in one column; a flick scrolls.
- Load (study, data-centre line): first picture 0.45 s, 123 requests, about
  19.9 MB; 60 frames a second at rest, the dive about 37.

## 9. Take this, go further, not ours
Take this:
- Let the product be the button: a visitor chooses by wanting it.
- Carry one colour from the choice through the whole story: no cut, so no
  one gets lost.
- Show the sketch under the finished piece: proof of craft that they uncover
  themselves.
- One sentence to a screen: each gets read.
- After the chosen piece, offer its sisters on the same page.
Go further: put "book a viewing" on each necklace page, so wanting a piece
does not send the visitor hunting through a shop menu.
Not ours:
- A loader that asks for a click before sound and makes the visitor wait
  (B27).
- Sound that starts on a click anywhere, not on a sound control (B30).
- A scroll that is eased and settles late after the hand stops (B26).
- Small thin captions on colour that are hard to read (B11).
