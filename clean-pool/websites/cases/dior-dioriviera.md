# Dioriviera, Dior's summer collection world

## 1. What it is
https://immersive-g.com/projects/dioriviera-1 is the maker's case page for a
fashion house's summer collection, built as a 3D world for its shoppers. The
visitor walks through sunny rooms, paints the collection's print onto them,
finds products on plinths and goes to the shop.
From films only: the site was never visited (the house refuses robots). The
films are the maker's edit, so timings show how a thing moves, not how fast
the live site runs. Nothing was hovered or pressed by us.

## 2. Why it is the standard
One idea: the collection's blue print is the thing the visitor paints with.
- Where the pointer or finger passes, the print appears on floors and on
  white animals.
- Each product stands alone, lit like a set, with sky and water round it.
- Three strong colours at a time: orange, blue, white.

## 3. The pictures
In the store, listed in `pictures.json`: `dior-dioriviera-1-visit.webp`,
`dior-dioriviera-2-motion.webp`, `dior-dioriviera-3-print.webp`,
`dior-dioriviera-4-phone.webp`. Each shows its number and the second of its
film (the maker's clips, each counted from its own start).
| No. | Film, second | Look at |
|-----|--------------|---------|
| 1 | walk 1.2 | beach: rocks, sea, a tiger in print, the name |
| 2-4 | walk and garden, 3 to 4.5 | orange garden, giraffe, the bag |
| 5 | walk 6.6 | white stair, print on the treads, a rainbow |
| 6, 10 | walk 8.3, 9.5 | a sandal on stones, turned by drag |
| 7-9 | rooms 7.6, 2, 8 | water hall with a fan, relief, elephant |
| 11-15 | walk 0 to 1.6 | change: the name rises, then a button |
| 16-22 | walk 2 to 5 | change: garden, then closing on the bag |
| 23-28 | elephant 5 to 9.9 | change: the print spreads on the elephant |
| 29-34 | giraffe 0.3 to 4.4 | change: the print climbs the giraffe |
| 35-40 | phone films, 0.5 to 4 | upright worlds, a "Discover" ring |

## 4. What happens, second by second
From the walk film (10 s), which jumps between places:
- 0 to 0.4 s: the name rises out of a hidden line over the beach.
- 1.5 to 1.7 s: a small outlined button fades in under it.
- 2 s: the orange garden; a print trail already lies on the white path.
- 4 s: the camera has closed in on a white bag plinth; the name and
  "Discover" appear at 4.5 to 5 s.
- 5.5 s: a white spiral stair with a rainbow, then water and rocks.
- 7.5 s: a sandal on a stone stack; "drag for 360 view" hovers beside it.
Other films show a water hall with a fan, a relief wall of carved animals
and an elephant in a white hall. The maker says the last room reveals the
monogram; no film shows it.

## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Name rising | arrival | 0.4 s | left letters first | film |
| Button fade | arrival | about 0.2 s | soft | film |
| Closing on a product | scroll | 0.8 to 1.2 s | eases in | film |
| Sandal turn | drag | half turn 1.2 s | follows hand | film |
| Fan quarter turn | scroll | about 3 s | even | film |
| Room to room | scroll | cross-fade 0.7 s | even | film |
| Print on giraffe | pointer | about 1.5 s | body, then neck | film |
| Print on elephant | pointer | about 4 s | head to back | film |
| Old print on floor | by itself | fades in 2 s | soft | study |
| Product panel | arrival | 0.6 s in, 0.4 s out | fade | study |
"Film" means read from the maker's films; "study" not re-timed here. Live
speed and easing were not measured.

## 6. Effects, and how each is made
Read from the maker's films and backstage films (mood board, floor plans,
grey block models, camera paths drawn as curves).
- **A guided camera.** One camera on a drawn path through plain rooms; the
  visitor scrolls along it. Block the rooms in grey first, then add leaves.
  Real 3D with three.js and a camera path driven by scroll.
- **Painted print.** Where the pointer goes, the toile print shows on white
  surfaces. A mask drawn from pointer positions mixes the print picture into
  the white material of floor, animals and stairs.
- **Coral gardens.** Thousands of flat cut leaves in one orange, against a
  blue sky. Instanced flat leaf shapes with soft baked shade.
- **Water halls.** Clear water shows stones beneath and mirrors the white
  walls; ripples also crawl on the ceiling. A water surface with a
  reflection and a rippled caustic picture.
- **Product on a plinth.** The true product, with its print, rests on stone or
  a white block with name, material, colour dots and "Discover". A 3D scan
  or model of the real product, turnable on drag.

## 7. Light, material, colour, type, layout
- Light: high hard sun, long soft shadows, haze in the white halls, a dark
  soft vignette at the edges.
- Material: rough grey rock, matte white animals and walls, clear water.
- Colour: sky blue, sand, saturated orange against white and toile blue; an
  evening sea in pink on the phone.
- Type: a tall condensed white sans for the name (about half of the width)
  and product titles; tiny light sans for links; serif house logo. Sizes are
  page pixels at 1920 wide: name capitals 188 px (17% of the height),
  product title 33 px (3.1%), small lines 12 px (1.1%).
- Layout: full bleed scene; product name, line, size, colour dots and link
  bottom left; logo top left or centre; two links top right.

## 8. Pointer, sound, phone, load
- Pointer: a thin ring with "scroll to explore"; it grows to "Discover" over
  a product; a "drag for 360 view" ring by the sandal; white discs.
- Sound: a sound mark sits bottom right; the films are silent.
- Phone (sheet 4): the same worlds upright with a wider camera; a finger
  paints the path; a large "Discover" ring under a product.
- Load and frame rate: not measured (the site was not opened).

## 9. Take this, go further, not ours
Take this:
- Build the world from the brand's own pattern and colour: nothing else
  looks like it.
- Let the visitor paint with the pattern: their hand makes the brand, so
  they stay to see it spread.
- Give each product its own stone or plinth, one line and one link.
- Leave big empty sky and water round small goods: they look precious.
- One calm camera that leads: no one gets lost.
Go further: show price and size on each plinth, so the shop link is not the
first place a shopper learns them.
Not ours:
- A scroll taken from the visitor: locked and slowed while the camera
  moves (B26). A camera that follows the native scroll is wanted.
- A sound switch on every screen with nothing told about what it plays
  (B30, unclear on film).
- Tiny light text on bright sky that would be hard to read (B11).
