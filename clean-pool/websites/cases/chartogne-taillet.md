# Chartogne-Taillet, a champagne grower's site

## 1. What it is
https://chartogne-taillet.com/en is the site of a family champagne house.
Buyers, sommeliers and visitors walk an engraved village, open a map of vine
plots, pick one, and read its soil, wine and ageing. There are pages for the
wines, the history and contact.
Seen live: our own desktop and phone walks, recorded and read in stills.

## 2. Why it is the standard
One idea: the map of the growing land is the shop window.
- One engraving style carries village, plots, history and tiles.
- Colour is held back, then floods in when you choose a plot.
- Most changes use the same three moves: letters, tiles, dots.

## 3. The pictures
In the store, listed in `pictures.json`: `chartogne-taillet-1-visit.webp`,
`chartogne-taillet-2-motion.webp`, `chartogne-taillet-3-phone.webp`. Each
shows its number and the second of the walk.
| No. | Second | Look at |
|-----|--------|---------|
| 1-2 | desktop 12, 33 | age sentence; the engraved village |
| 3-5 | 44, 90, 104 | flat plot map; a plot engraved; then painted |
| 6-7 | 140, 228 | menu; a bottle with its grape and exposure |
| 8-9 | 268, 280 | history heading; old abbey engraving |
| 10-12 | 432, 444, 456 | soil title; bottle on soil; soil layers |
| 13-18 | 24 to 31.5 | change: letters fall, title, tiles, village |
| 19-24 | 93.5 to 98 | change: drawing fades, paint blooms in dots |
| 25-30 | phone 4 to 46 | gate, title, tiles, village, menu building |

## 4. What happens, second by second
- 0 to 4 s: a blank cream sheet; "Enter", the logo and an age sentence
  arrive over engraved blocks that keep shifting.
- 24 to 27 s: Enter. Letters drop out; "Parcelles de Chartogne Taillet"
  builds in four wide lines while a line fills below.
- 29.5 to 31.5 s: the words break into square tiles that become the village.
- 38 to 41 s: "Map" lifts the camera to straight down: a flat plot map.
- 87 to 90 s: pick a plot; its name builds, the view zooms into vine rows.
- 94 to 98 s: the engraving fades to paper, then dots of colour grow into a
  painted vineyard. Leaves shimmer and drift from then on.
- 138 s: menu, four words; 224 s: wines, one bottle at a time.
- 423 s: "Discover" blows the painting into dots and the plot's reading page
  opens; soil, wine and ageing follow on one long scroll.

## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Letters drop, title builds | Enter | about 3 s | random order | timed |
| Tiles make the village | by itself | about 1.5 s | blocks pop in | timed |
| Camera to straight down | Map | about 2.4 s | eases | timed |
| Drawing fades to paper | plot choice | about 2 s | soft | timed |
| Colour dots bloom | by itself | about 1.5 s | fast, settles | timed |
| Painting blows away | Discover | about 1.2 s | speeds up | timed |
| Menu assembles | menu word | about 1.1 s | letter by letter | timed |
| Bottle swaps | list press | about 1.2 s | out, then in | timed |
| Plot tour steps (tablet) | by itself | about 9 s | line fills | study |
"Timed" from our sheets; "study" from our study of the same walk. About 8 s
passes from Enter to a usable village.

## 6. Effects, and how each is made
- **Engraved world.** Fine ink lines on paper tint, seen from above with a
  camera that moves. Real models with a line-art treatment, or made engravings
  laid on 3D planes, in three.js.
- **Paint bloom.** Thousands of soft coloured discs grow where the drawing
  was. A particle set placed from a real painting of the vineyard.
- **Letter assembly.** Letters arrive in fragments in random order. Real
  letter shapes masked and revealed piece by piece.
- **Tile arrival.** The picture lands in square blocks. A mask over a
  finished image, in blocks.
- **Root drawing.** A vine root draws itself as you scroll past named soil
  layers. A line drawing revealed by scroll.
- **Bottle.** A photographed bottle with a soft shadow that rises into view.
  A real photograph on its own layer, raised into place.

## 7. Light, material, colour, type, layout
- Light: flat paper light, no hard shadows.
- Material: ink on cream paper; photographs only for soil, barrels, bottles.
- Colour: cream #f6ead2, ink near #1e1e1e, brick red #c65a5a for pointer and
  chapter titles; full colour only in the painted plot and photos.
- Type: one classical serif (Sabon) in wide-spaced capitals. Sizes are page
  pixels at 1920 wide: plot and page title capitals 54 px (5.0% of the
  height), menu words 56 px (5.1%), body about 17 px (1.5%).
- Layout: centred, very wide margins; "Menu" top left, "Map" top right; the
  plot names in one thin row at the foot.

## 8. Pointer, sound, phone, load
- Pointer: a dot trailed by a square that shrinks into what you pick: brick
  red, dark grey over plots and lists.
- Sound: a note control, but sound starts after "Enter", unasked, and is
  heard from 25 to 139 s and on the plot page, not on menu or wines.
- Phone: same pieces stacked upright; the red square sits top centre
  (stills 26-29); labels overlap text on reading pages (study).
- Load (study): full load 6.6 s on phone, 17 s on desktop in a software browser.

## 9. Take this, go further, not ours
Take this:
- Draw the client's real place in their own craft: people trust a map.
- Keep colour for the chosen moment: the change feels like a reward.
- Reuse three moves everywhere: the site feels like one object.
- Put facts with numbers beside each place (soil, depth, area): precision
  reads as honesty.
- Draw the hidden part (roots and layers) as you scroll: it shows care.
Go further: from a plot, show which bottle comes from it and where to get it
in one press.
Not ours:
- An age gate and an 8 s opening before the village (B27).
- Sound that starts without a press on a sound control (B30).
- Small body text on wide screens (B11).
- A cookie bar that covers the foot links (B32).
