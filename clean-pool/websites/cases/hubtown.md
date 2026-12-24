# Hubtown
## 1. What it is
https://hubtown.co.in/ is the company site of a property developer of
homes, offices and industry. It speaks to buyers, investors, partners and
job seekers. The visitor is meant to explore the projects, or write by the
form or by chat.
Seen live on 23 December 2026; written from our own recordings of it.
## 2. Why it is the standard
One idea: one blue light in a night landscape stands for the company, and
everything on the site is that light: cube, rivers, lit valley, city map.
- One colour family from first screen to the error page.
- Changes are made by the world (square tiles, the camera), not by fades.
- A thin fixed frame keeps every screen in the same place to read.
## 3. The pictures
In the store, listed in `pictures.json`: `hubtown-1-visit.webp`,
`hubtown-2-motion.webp`, `hubtown-3-phone.webp`. Each picture shows its
number and the second of the recording it came from.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1-2 | desktop, 16 and 84 | dotted loader; cube over water |
| 3-5 | desktop, 164 to 212 | light river; two streams; three cubes |
| 6-7 | desktop, 240 and 276 | dark ridge; the lit valley of towns |
| 8-10 | desktop, 360 to 544 | menu panel; map; project panel |
| 11-12 | desktop, 672 and 836 | about page; not-found page |
| 13-18 | second take, 10 to 12.4 | change: tiles open, letters decode |
| 19-24 | second take, 48.5 to 51.5 | change: cube breaks into tiles |
| 25-30 | second take, 184 to 185.3 | change: menu panel opens |
| 31-38 | phone, 4 to 112 | same story in a tall crop |
## 4. What happens, second by second
Arrival on desktop, from a dark navy screen:
- A row of small squares lights in turn under "loading content".
- About 10 s in our second take: the scene opens in square tiles.
- To 11.3 s: the headline letters arrive scrambled and settle.
Then water moves and the cube waits until the visitor scrolls:
1. The camera closes on the cube; its face shows a studded pattern.
2. Text fades, tiles swap the cube for a canyon with a river of light.
3. Two streams of light: the network of partners.
4. Three cubes on a lit plain: what others only imagine.
5. A dark ridge, then a valley full of small lit blocks, the legacy.
6. The menu slides in as a pale panel; "projects" opens the map.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Tiles open the scene | load ends | 1.0 s | tile by tile | timed |
| Headline decodes | scene opens | 1.2 s | letters random | timed |
| Text leaves | scroll | 0.6 s | even fade | timed |
| Tile swap of scenes | scroll | 0.8 s | blocks | timed |
| Menu: dim, then widen | click | 0.25, 0.3 s | quick | timed |
| Menu close | click | 0.3 s | quick | study |
| Menu word to map | click | about 2 s | camera flies | study |
| List row wipe | pointer | 0.2 s | quick | study |
| Button hover | pointer | 0.5 s | soft | study |
"Study" means timed in our earlier study and not re-timed here. The
scroll moves the story in locked steps; exact curves were not measured.
## 6. Effects, and how each is made
How they are built is read from the pictures and the study's file list;
the code was not read.
- **Night valley in real time.** Ridges, water and a glowing cube, seen at
  about 60 frames a second. Modelled terrain in three.js, one fixed path
  per step, fog and bloom.
- **Rivers of light.** Fine bright threads flow along the canyon floor and
  between towns. Additive ribbons with a moving texture.
- **Tile transition.** The picture breaks into squares that switch to the
  next scene in no fixed order. A shader mask over two scenes.
- **Letters that decode.** Headline and menu words appear as wrong letters
  and gaps, then lock in. Page text swapped on a timer.
- **Lit city map.** Glowing roads and project blocks on black, with a
  compass and filters. A second 3D scene built from map lines.
- **Cut-corner panels.** Menu, buttons and project cards share one clipped
  corner. CSS clip-path.
## 7. Light, material, colour, type, layout
- Light: the only light source is the blue glow; all else is shade.
- Material: smooth matte ground, glass-like cube, mirrored water.
- Colour (study): sky #051223, mid #113b6e, cube #1ec1fe to #1075fc,
  land #0b0b17, panels #d6e1ff, loader #010b17.
- Type: wide bold grotesque capitals, about 38 px on two lines; menu about
  60 px; labels monospaced about 13 px, widely spaced; body thin sans
  about 16 px (study, estimates).
- Layout: frame inset about 40 px; step names on the left; headline, short
  text and one button low in the centre.
## 8. Pointer, sound, phone, load
- Pointer: a small label asks to "click to enable audio".
- Sound: off until chosen; a loop of about 56 s (study).
- Phone (sheet 3): text left and larger, "next" button at the foot, since
  swipes did not move the story; about 5 s with no words at a change.
- Load (study): 23.3 MB on both; 95 requests desktop, 86 phone; about
  18 MB of scene files; first scene about 64 s cold, 8 to 12 s later.
## 9. Take this, go further, not ours
Take this:
- Give the whole brand one light and let it be every object.
- End the story on a map of real work, so mood turns into a list to open.
- Keep one frame and one place for headline and text on every step, with
  the button under it where there is one.
- Make even the error page part of the world.
Go further: put a real project name and place into each step, so the
landscape is proof as well as mood.
Not ours:
- A long wait behind a loader before anything can be read (B27).
- Scroll held and replaced by locked steps (B26).
- Thin grey small text on a dark scene (B11).
- A first scene that took about 64 s cold (study) (B31).
