# ARTIS, from the Milky Way to a microbe
## 1. What it is
https://artis-two.vercel.app/ is an unofficial concept site by Onform for a
zoo, planetarium and microbe museum, for visitors and families; the visitor
should take the journey and then buy a ticket. Seen live on 23 December
2026; written from our own recordings of it.
## 2. Why it is the standard
One idea: one small light carries the whole story, changing form as it falls.
- A star becomes ice, a fireball, a drop of rain and then a living cell.
- Each scale has its own light and colour, from near black to pond green.
- Words sit low on the left and never cover the subject.
## 3. The pictures
In the store, listed in `pictures.json`: `artis-milky-way-1-visit.webp`,
`artis-milky-way-2-motion.webp`, `artis-milky-way-3-phone.webp`. Each shows
its number and the second of its recording.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1-2 | desktop, 10, 152 | first screen; the galaxy loading behind a count |
| 3-4 | desktop, 164, 196 | the galaxy; the lump of ice |
| 5-6 | desktop, 228, 252 | fireball over the planet; clear drop in cloud |
| 7-9 | desktop, 276 to 308 | the park inside the drop; pond; bubbles |
| 10-12 | desktop, 364 to 428 | the cell, the photo menu, the pull-back |
| 13-18 | desktop, 169.5 to 175.5 | change: the fall into one star |
| 19-24 | desktop, 243.5 to 246 | change: the glow cools to clear water |
| 25-30 | desktop, 390.2 to 392 | change: the menu columns arrive |
| 31-35 | phone, 4 to 73 | words lighting, start button, menu |
## 4. What happens, second by second
A gate first: a note that the site is a concept, then an introduction, each
lit word by word as a voice reads, and no scene until both are passed.
1. 38 s: "Start the journey" appears.
2. A count to 100 while the galaxy gathers behind it.
3. Galaxy; the camera dives at one marked star.
4. The star becomes a turning lump of ice.
5. Earth rises; the lump burns orange and white.
6. Cloud; the glow cools into a glass drop.
7. The drop falls over a city; the park shows inside it as in a lens.
8. Pond, splash, bubbles, then one green cell with its real photograph.
The same order holds under scrolling; each caption arrives after its scene.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| First scenes loading | a press | about 14 s | counts up | study |
| Fall into the star | scroll | about 5 s | gathers, settles | timed |
| Glow cools to water | scroll | about 1.5 s | soft | timed |
| Menu columns in | a press | about 1 s | staggered | timed |
| Menu columns out | a press | about 1 s | same way back | study |
| Caption words light | voice | with speech | one by one | study |
| Text change fade | a press | about 0.4 s | soft | study |
| Pull back from cell | scroll up | about 2 s | eases, holds | study |
"Study" means timed earlier and not re-timed here. Easing not measured.
## 6. Effects, and how each is made
Real-time 3D: two canvases, no model files seen.
- **Galaxy of dust.** Thousands of points in spiral arms with a warm core.
  Three.js particles over a made star picture.
- **Fall into a star.** Stars stretch into streaks, the point swells into ice.
  A camera flight in three.js with streaking particles.
- **Burning lump.** Orange glow, sparks trailing up, a blue rim on the planet.
  A real 3D rock and planet with bloom and sprite sparks.
- **Glass drop.** A clear ball bends the view behind it, one white highlight.
  A 3D sphere with a glass material over a made city picture.
- **Living cell.** A glowing ball of green beads, soft far spots. A real 3D
  model with bloom and depth blur.
- **Menu of five photographs.** Tall columns drop and rise at staggered times,
  one huge letter each. Page animation over photographs.
## 7. Light, material, colour, type, layout
- Light: it comes from the object itself or from one side.
- Material: ice, fire, water and soft cell, each with its own shine.
- Colour: space #060612, pale cloud, teal pond (about #2a7060), cell
  #122a2a, white text, pale yellow for menu and badge.
- Type: Figtree and Geist; story text about 34 px on 47 px at 1920 wide,
  loader digits about 230 px tall, small spaced capitals for chapter names.
- Layout: subject dead centre, caption lower left, controls in one row top
  right, chapter dots down the right edge with the current name.
## 8. Pointer, sound, phone, load
- Pointer: system pointer; a menu column widens under it.
- Sound: a voice and a bed per scene; it starts before any sound control is
  pressed. Volume and mute sit top right.
- Phone (sheet 3): one column, large words lighting, menu as five rows. The
  journey scenes are not in the kept phone film.
- Load: first picture about 0.6 s; 11 MB desktop, 3.1 MB phone.
## 9. Take this, go further, not ours
Take this:
- One object that changes form ties many scenes into one story.
- A real photograph beside the made cell keeps the invention honest.
- Name the chapter and show how far along: the visitor never feels lost.
- Spell the brand across the menu: the way round is also the name.
Go further: let the journey start at once with the galaxy already turning,
words arriving beside it and sound waiting for a press.
Not ours:
- A gate to pass before anything moves (B27).
- Sound that starts before a sound control is pressed (B30).
- Still text on black for over a minute if left alone (B25).
