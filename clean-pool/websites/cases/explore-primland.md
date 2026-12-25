# Explore Primland
## 1. What it is
https://explore.ownprimland.com/ is one full-screen 3D map of a mountain
resort, selling homes and homesites to wealthy second-home buyers. The
studio named for it is Outpost. At the end the visitor sends an inquiry from
an inquiry button on the map. Seen live on 23
December 2026; written from our own recordings of it.
## 2. Why it is the standard
One idea: the estate itself is the menu.
- You fly over real hills, forest and river before reading anything.
- Clouds part as you enter, so the first press feels like arriving.
- From the whole land to one house among single trees, the map never leaves.
## 3. The pictures
In the store, listed in `pictures.json`: `explore-primland-1-visit.webp`,
`explore-primland-2-motion.webp`, `explore-primland-3-phone.webp`. Each
picture shows its number and the second of its recording. A and B are two
desktop takes.
| No. | Recording, second | Look at |
|-------|--------------------|----------------------------------------|
| 1-2 | A 5 and 15 | leaf loader; welcome among clouds |
| 3-5 | B 10 to 125 | lesson; map with pins; autumn |
| 6 | A 189 | place list risen from the bar |
| 7 | B 137 | The Lodge panel, map still alive |
| 8 | A 229.5 | the green wipe between levels |
| 9-10 | A 234 and 256.5 | house level; one residence panel |
| 11-12 | A 279 and 337.5 | full photograph; house level again |
| 13-20 | B 6.5 to 9.2 | change: clouds part, lesson appears |
| 21-28 | B 112 to 114.4 | change: autumn grows from the middle |
| 29-36 | A 225.6 to 233.6 | change: wipe to the house level |
| 37-40 | phone, 6 to 45 | loader, welcome, swipe and pinch |
## 4. What happens, second by second
- A green screen, a cream leaf in a thin ring, a dot circling it, for about
  3 s on desktop; the map then fades up through cloud, with a privacy box.
- The headline rises letter by letter in about 1.5 s, with "Explore the
  map" and "Start without audio".
- Press: the words grow and fade, the camera dips, clouds slide apart.
- Lesson: a moving line hand shows "Drag to move", then "Scroll to zoom",
  one after the other.
- The map brightens; pins pop one by one; the place bar rises.
Then the visitor drives. A pin or a list name opens a panel at the right
and the camera eases to the place. Choosing the residences wipes the screen
green and opens the house level. A house panel holds a picture, text and
a gallery. "Inquire" stays on the welcome and the map;
an open panel covers it.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Green loader | page load | about 3 s | map fades up | timed |
| Headline letters | loader end | about 1.5 s | rise from below | timed |
| Clouds part | Explore | about 1.5 s | eased | timed |
| Season spread | square | about 1.5 s | grows from middle | timed |
| Camera flight | pin, list | about 0.8 s | eases to the place | timed |
| Panel slide | pin, close | about 0.4 s | from the right | timed |
| Level wipe | list choice | about 5 s | in left, out right | timed |
Lesson, pins, full photo, cloud drift and finger delay: not timed.
## 6. Effects, and how each is made
- **The living map.** A real height model of the estate with thousands of
  trees, roads, golf and a river, seen at a slant under one low sun. We would
  make it from the client's survey data and real tree models in three.js.
- **Cloud layers.** Soft cloud pictures hide the map edges, part on entry
  and drift; dark soft shadows cross the land. Made with flat cloud sprites
  over the 3D ground, moved slowly.
- **Season in a ragged circle.** An autumn patch opens near the middle and
  spreads until it covers the view; golf stays green. Two painted skins for
  the same ground, mixed by a growing rough mask.
- **Two levels of detail.** A green wipe with the leaf hides the swap from
  estate blocks to detailed houses with roofs, windows and cars.
- **Panel beside the live map.** A cream sheet takes about a third; the
  camera moves to keep the chosen house in the open part.
## 7. Light, material, colour, type, layout
- Light: one warm low sun; long soft shadows give the hills their shape; the
  corners are darkened.
- Material: matte tree crowns, pale roads, dark blue-green water.
- Colour: warm cream panels and buttons, forest green, pale sage; autumn
  turns the trees yellow and rust.
- Type: a serif in spaced capitals for the headline, a serif for panels, a
  geometric sans for labels.
- Layout: sound mark top left, logo centre, "Inquire" top right, compass low
  left, place bar low centre, season square low right. Panels take a third.
## 8. Pointer, sound, phone, load
- Pointer: system arrow and hand; drag pans with a glide; pins open chips.
- Sound: silent on the welcome; "Explore the map" starts a 20 s loop of birds
  and insects; the wave mark switches it. Judged from levels, not by ear.
- Phone (sheet 3): the same map upright; a swipe and pinch lesson; panels
  take the whole screen.
- Load (measured in the study, not seen in pictures): about 7 MB at first,
  28 MB after opening places; 60 frames a second.
## 9. Take this, go further, not ours
Take this:
- For land or a building plan, open on the whole place in 3D: buyers judge
  the setting first, the house second.
- Teach the gesture once with a moving hand, then step back: nobody reads
  instructions, everyone copies a hand.
- Let the camera answer every choice and keep the map in view beside the
  details: the buyer never feels lost.
- One button can show the land in another season: it lets them imagine a
  life there, not a single day.
- Keep "Inquire" on every state: the wish to ask is strongest while
  looking at one home.
Go further: show price and availability on each house pin, and end the phone
lesson by itself after a few seconds; name the chosen house in the form.
Not ours:
- A loader of about 3 seconds before anything can be done (B27).
- A privacy box over the first screen (B32).
- Sound that starts from "Explore the map", a button not naming sound (B30).
- A lesson that covers the map until the visitor drags (B32).
- Label text about 9 to 10 px in places (B11).
