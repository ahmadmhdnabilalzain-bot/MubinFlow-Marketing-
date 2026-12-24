# Lightship
## 1. What it is
https://www.lightshiprv.com/ is the site of a maker of an electric travel
trailer, the AE.1, for buyers of premium trailers. It ends at "Inquire now"
beside the starting price, or "Make it yours". "Build your AE.1" lets
a buyer pick paint and interior, then review. Seen live on 23 December
2026; written from our own recordings of it.
## 2. Why it is the standard
One idea: one trailer, one stage, and each switch shows a real second state.
- On the model page the price and next step stay on screen.
- One tap lowers the roof for the road while the camera stays still.
- The same four-point star opens the site and changes the page.
## 3. The pictures
In the store, listed in `pictures.json`: `lightship-1-visit.webp`,
`lightship-2-motion.webp`, `lightship-3-phone.webp`. Each picture shows its
number and the second of its recording.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1 | page change, 360 | black four-point star on warm white |
| 2-3 | model page, 353-361 | film with price bar, then shrunk to a card |
| 4 | stage, 377 | trailer at rocks, tabs, switches, red dots |
| 5 | stage, 480 | feature panel on the right third, view blurred |
| 6-7 | stage, 560-576 | interior render, then plan from above |
| 8 | Experience page, 169 | truck and trailer from the air, two-way switch |
| 9-10 | Specs page, 30 and 81 | line drawing on black, then "Make it yours" |
| 11-16 | page change, 360-362 | change: the star opens the next page |
| 17-22 | stage, 505-509 | change: roof comes down for the road |
| 23-28 | stage, 521-549 | change: 360 view, scene turned by drag |
| 29-34 | phone, 0-33 | film, loader, words, stage, cards, close |
## 4. What happens, second by second
- Arrival: warm white, the star turns, holds about 0.7 s, grows to fill the
  screen, then an iris opens. About 1.8 s of blank before the picture.
- Home: a film with "Born for Adventure. / Built in America.", cutting
  every 2 to 4 s; the words slide apart.
- Other pages: Specs has a drawing that darkens to black and "Make it
  yours"; Experience opens on an aerial picture with Videos and Tours.
- Model page: "Venture Farther Than Ever Before" over film; the film shrinks
  to a rounded card as one scrolls, with the price bar and red button.
- The stage: the trailer at rocks in low sun, tabs for Exterior, Interior
  and Floor Plan, and Camp Mode or Road Mode, paint and 360 view below.
- A red dot opens one panel on the right; the scene behind it blurs.
- Camp to Road: the body moves down and the glass band darkens.
- 360 view: the scene tiles in and a drag turns trailer, rocks and sky.
- Interior and floor plan are renders swapped by the tabs.
- "Build your AE.1": paints and interiors in a side panel, then review.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Star grows to fill | load | 0.35 s | after 0.7 s hold | timed |
| Hero words part | load | 0.6 to 1 s | ease out | study |
| Film card to full | scroll | about 1 s | with the hand | study |
| Home film cuts | itself | 2 to 4 s | 20 s loop | study |
| Page change | link | about 1.6 s | star, then iris | timed |
| Camp to Road | tap | 0.8 s move, 1.8 s all | camera still | timed |
| First paint swap | tap | 1.4 to 3.5 s | one frame | study |
| Feature panel | dot | 0.35 s, close 0.3 s | slides in | study |
| 360 frame tiles | button | 0.5 s | from centre | study |
| Interior cross-fade | tab | 0.2 s | even | study |
| Menu sheet | button | 0.35 s, list 0.45 | wipes down | study |
| Canopy card turns | itself | about 10 s a round | steady | study |
| Spec drawing darkens | scroll | about 1.1 s | with the hand | study |
| Buttons on hover | pointer | 0.07 to 0.25 s | short | study |
| Model page words rise | load, phone | about 0.5 s | from a mask | timed |
'Timed' is from our recordings; 'study' is from our earlier study and
not re-timed. Easing curves were not measured.
## 6. Effects, and how each is made
- **Star page change**: a four-point star cut-out grows over the screen and the
  next page shows inside it. A CSS mask on a flat brand shape.
- **Two real states**: the trailer pictured roof up and roof down from one fixed
  camera, played as a short clip between them. Two renders and a film.
- **360 view**: a set of pre-rendered pictures of the whole scene, swapped as
  the pointer drags. Render each angle of the real model; no live 3D.
- **Paint change**: the same view rendered in each paint and loaded as needed.
  Renders of the real model, loaded before the visitor asks.
- **Hotspots**: red dots pinned to places on the render; each opens one panel
  with words and blurs the rest. Plain layout over one picture.
- **Film to card**: the hero film scales down into a rounded box under scroll.
  Real film and a CSS scale tied to the page scroll.
## 7. Light, material, colour, type, layout
- Light: real daylight in film and renders: low sun, meadow, rocks.
- Material: matt paint, black glass band, timber and fabric inside.
- Colour: white #ffffff, cream #f2eee8, loader #f6f6f6, black type, one
  red-orange near #f95c3f for actions and dots, pale grey for body text.
- Type: one grotesque.
- Measured sizes, in page pixels at 1920 wide:
  split hero headline capitals 58 px (5.3 percent of screen height),
  body capitals 18 px (1.7 percent).
- Layout: full-width rounded cards with a thin white margin, a floating
  thin header, the price bar pinned low; body lines about 60 characters.
## 8. Pointer, sound, phone, load
- Pointer: system cursor; "Drag to explore" on the 360 view.
- Sound: none, and no sound switch.
- Phone (sheet 3): film full screen, the price bar pinned once the page
  is scrolled; features become swipe cards; the stage keeps 360 view,
  Camp, Road and paint dots, and drops the tabs and dots on the picture.
  A tap greys the controls.
- Load (study, container): first paint 0.6 s, load 1.1 s, 16.9 MB desktop
  and 9.4 MB phone.
## 9. Take this, go further, not ours
Take this:
- Pin price and next step: a ready buyer never has to hunt.
- Show two real states with one switch and hold the camera: the eye sees
  exactly what changes.
- One hotspot opens one panel: the visitor asks, and only then is answered.
- Use one brand shape for arrival and page change: it is remembered.
- Load the other paints early: a choice that answers at once feels real.
Go further: show the built trailer in a real place beside its price, so
the buyer sees their own choice in use.
Not ours:
- A star loader that makes the visitor wait (B27).
- Pale grey body text (B11).
- Pure white page and cards (B8).
- A paint swap that takes seconds the first time (B31).
