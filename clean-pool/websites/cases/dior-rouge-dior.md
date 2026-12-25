# Rouge Dior, the lipstick relaunch page

## 1. What it is
https://makemepulse.com/case-study/christian-dior-parfums-rouge-dior is the
maker's case page for a beauty house's one long product page that relaunches
a lipstick. Shoppers watch it open, meet the faces that wear it, see the
shades and press "shop now".
From films only: the house refuses robots, so nothing was opened there. The
films are the maker's edit (on a red field, not the page's own), so timings
show how a thing moves, not how fast the live page runs.

## 2. Why it is the standard
One idea: opening the product is the first event, and it is yours.
- The visitor's scroll lifts the cap; the red bullet appears.
- In the product section the lipstick stays in the middle as films circle.
- One red carries product, films, type and ground.

## 3. The pictures
In the store, listed in `pictures.json`: `dior-rouge-dior-1-visit.webp`,
`dior-rouge-dior-2-motion.webp`, `dior-rouge-dior-3-gallery.webp`,
`dior-rouge-dior-4-phone.webp`. Each shows its number and the second of its
film.
| No. | Film, second | Look at |
|-----|--------------|---------|
| 1-2 | product 0.1, 1.7 | name in red, the closed black case |
| 3-4 | product 2.7, 3.6 | cap lifting; the open red lipstick |
| 5-6 | product 6, 9 | films circling it, "shop now" |
| 7-8 | shades 1.5, 6 | "68 shades", a row of lipsticks in many shades |
| 9-10 | campaign 2.5, 18.5 | the live film: a face, the case in hand |
| 11-16 | product 2.2 to 3.3 | change: the cap comes off |
| 17-22 | product 7.4 to 8.4 | change: the ring of films turns one card |
| 23-28 | product 16.7 to 19.1 | change: back, films leave, cap drops on |
| 29-34 | gallery 0.1 to 8.4 | red cloud, then portraits drifting up |
| 35-40 | phone 0.2 to 10.8 | shade number, case close-ups, red cloud |

## 4. What happens, second by second
Desktop product film (22 s):
- 0 s: near-white, the name in red, "scroll down" and the top of the case.
- Scroll: the camera travels down the black case to the metal monogram.
- 2.3 to 3.3 s: the cap lifts off, slow then quick; the bullet shows.
- 4.6 to 6 s: five film cards rise and ring the lipstick; "shop now" shows.
- One turn of the ring at a time; the front card holds and names a person
  and a place.
- Scroll back: cards spin away, the cap drops on, the name returns.
Then (gallery, shade films): a red cloud rolls from the right over white;
"Live in Rouge Dior" stands on it; a video card and portraits rise at
different sizes and speeds; a row of shades slides left.

## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Name fades | scroll | gone by 0.9 s | soft | film |
| Cap lifts | scroll | about 1 s | slow, then quick | timed |
| Card ring, one turn | scroll | about 0.9 s | eases into place | timed |
| Front card holds | by itself | 2 to 5 s | still | film |
| Card name label | arrival | 0.3 to 0.6 s | fade | study |
| Ring back and leave | scroll back | about 0.8 s | quick | timed |
| Cap drops on | scroll back | about 0.5 s | soft end | timed |
| Red cloud | scroll | about 1 s | rolls evenly | film |
| "68 shades" in / out | scroll | 0.7 s / 0.2 s | fade | timed |
"Timed" read off our sheets; "film" or "study" from the maker's films. How
far the live page eases after the hand stops was not measured.

## 6. Effects, and how each is made
Read from the films; the maker calls it real-time 3D.
- **The open-me product.** A true model of the case, cap and bullet with the
  name pressed in; the cap is a separate part. Scroll moves the camera up and
  down and lifts the cap. A real product file in three.js with studio
  reflections.
- **Gloss black and chrome.** Long vertical highlights on the case, hard
  black and white bands on the tube. A studio reflection picture, not lamps.
- **Card ring.** Flat film cards placed on a circle round the product, turned
  one step at a time in perspective. Video on planes in the same 3D space.
- **Red cloud wipe.** Real red smoke grows from the corner until it fills the
  screen, and white words appear on it. A smoke film used as a mask between
  two grounds.
- **Shade row.** The same model repeated in many colours, slid by scroll.
- **Faces.** Live-action films in an atelier, a museum hall and a hotel room,
  all red, white and cream. Filmed, or made pictures, never drawn by code.

## 7. Light, material, colour, type, layout
- Light: soft studio light, faint diagonal window shadows, no floor.
- Material: gloss black, chrome, matte or satin bullet.
- Colour: near-white #f8f8f8 for the product; deep red #990118 for the
  gallery; black for the shade headline. Two grounds only.
- Type: high-contrast serif in spaced capitals; spaced sans for "68 shades";
  product notes tiny. Sizes are page
  pixels at 1920 wide, scaled from the film's 1166 px window: name capitals
  81 px (6.5% of the height, 44% of the width), small text 15 px.
- Layout: product dead centre, three quarters of the window high or more and
  running off its foot; headline above; one white pill "shop now" fixed
  bottom centre.

## 8. Pointer, sound, phone, load
- Pointer: a thin ring "play the film" drifts over the video card.
- Sound: page films silent; the campaign film has dense sound (not heard).
- Phone (sheet 4): the lipstick fills the upright screen under its shade
  number; notes "signature case" and "cannage motif" come over dark fades;
  the pill sits at the foot, though not on those two note screens.
- Load and frame rate: not measured (the site was not opened).

## 9. Take this, go further, not ours
Take this:
- Make opening the product the first scroll: the visitor does it, so it
  feels like theirs.
- Hold the product centred and bring people round it, so it never gets lost.
- Show every variant as the same model in a row: choice at one glance.
- One action, fixed from the moment the films rise.
- One ground colour change marks "now the people": the page reads as two
  acts.
Go further: let the visitor pick a shade and see the same lipstick turn that
colour, with price, before "shop now".
Not ours:
- A scroll taken from the visitor while the camera and cap move (B26).
  The same scene following the native scroll is wanted.
- Product notes too small to read on a film (B11).
- A pill button as page furniture; ours uses depth and big type (B4).
