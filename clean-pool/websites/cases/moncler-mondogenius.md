# Moncler Mondogenius, a fashion show you travel to

## 1. What it is
https://www.monks.com/case-studies/fashion-show-livestream-partners is the
maker's page for an outerwear house's 2021 online show: five city worlds, a
live stream with chat and poll, and a boarding pass for your phone. A global
audience drags from city to city, then watches the show.
From the maker's films only: the house refuses robots and nothing of theirs
was opened. It stands in for the Grenoble line, whose own site was not found.

## 2. Why it is the standard
One idea: watching a show is a journey, and you have a ticket.
- Each city has its own colour, light and lettering, yet one same frame.
- One slanted wipe carries you on, with never a blank screen.
- The travel words run from ticker to airport code to boarding pass.

## 3. The pictures
In the store, listed in `pictures.json`: `moncler-mondogenius-1-visit.webp`,
`moncler-mondogenius-2-motion.webp`, `moncler-mondogenius-3-phone.webp`.
Each shows its number and the second of its film.
| No. | Film, second | Look at |
|-----|--------------|---------|
| 1-2 | worlds 1, 4.5 | Milan balloon letters; New York arcade night |
| 3-4 | worlds 10, 15 | Seoul under a huge sun; Shanghai light strips |
| 5-6 | worlds 19.5, 25 | Tokyo in red; the moon and "Watch the show" |
| 7 | stream 0.6 | chat command "#JUMP" as a yellow bar |
| 8-9 | stream 0.3, 3.6 | poll of five cities; snow rider, falling emoji |
| 10-15 | worlds 1.6 to 2.5 | change: the city name swells, flies up |
| 16-21 | worlds 3.1 to 3.8 | change: slanted wipe brings the next city |
| 22-25 | phone 1 to 12 | pass: swipe a design, the name shows on the pass |

## 4. What happens, second by second
Worlds film (27.6 s):
- 0 to 1.6 s: Milan, pink, the name over a mirror lake; a ticker runs.
- 1.9 to 2.4 s: the name swells, lifts and leaves by the top.
- 3.2 to 3.8 s: a slanted edge sweeps New York in from the right.
- Then Seoul, Shanghai and Tokyo, each name in turn flying off.
- About 23.2 s: "Watch the show" appears, still in Tokyo; then the wipe to a
  moon and one lit yellow tower.
Stream films: the show plays in a frame; typing a tag in chat fills a bar and
drops emoji; a poll of five cities shows live shares.
Phone film (12.6 s): swipe pass designs, pick one, type a name; it appears on
the pass as you type.

## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Name swells, then leaves | the visit | about 0.6 s | slow, fast | timed |
| Slanted wipe | drag or time | about 0.6 s | quick, soft end | timed |
| "Watch the show" | last city | appears first | not measured | film |
| Ticker | by itself | endless | even | film |
| View sway | drag | with the hand | follows | film |
| Phone pass swipe | finger | about 0.3 s | snaps | study |
"Timed" from our sheets; "film" or "study" from the maker's films. Live load
and frame rate were not seen.

## 6. Effects, and how each is made
- **A world per city.** A stylised landmark scene in one colour, the camera
  low, swaying a little with the drag. Real low-detail models in three.js,
  one light mood each.
- **Name as object.** Fat glossy letters for Milan, pixel type for New York,
  neon tubes for Shanghai. Real extruded 3D letters or made pictures of them.
- **Name lift-off.** It puffs up before it goes, so the eye is warned. A
  short scale-and-rise curve.
- **Slanted wipe.** Next world is already drawn behind a tilted edge that
  travels across. A shader that mixes two rendered scenes along a line.
- **Mirror water and bloom.** The lake reflects the names; neon glows. A
  reflection pass and a soft glow pass.
- **Talk-back stream.** Chat words fill bars and drop emoji over the video. A
  page layer over a prepared or live film.

## 7. Light, material, colour, type, layout
- Light: one mood a city: dawn pink, night blue, red dusk, violet, plum.
- Material: glossy inflated letters, mirror water, flat shaded buildings.
- Colour: one ruling colour per world; acid yellow for links and buttons.
- Type: a new display face for each city; tiny spaced mono for ticker and
  labels; a tall condensed yellow call to action. Sizes are page pixels at
  1920 wide: call to action capitals 155 px (14% of the height), ticker
  23 px (2.1%), labels 13 px (1.2%).
- Layout: name dead centre; drag control and small square at the foot;
  ticker along the bottom; top left a destination code (JFK, ICN, PVG).

## 8. Pointer, sound, phone, load
- Pointer: an arrow with a small ring trailing it.
- Sound: the films are silent; the live sound is unknown.
- Phone: only the pass maker is shown, in Chinese, as a phone film.
- Load: not measured (the site was not opened).

## 9. Take this, go further, not ours
Take this:
- Give each chapter its own world and keep the controls still: people learn
  the move once and enjoy the change.
- Warn before something leaves: the swell makes the exit read as intended.
- Keep one story's words everywhere, from label to ticket.
- Let the audience's words change the screen: they stay to see theirs.
- Offer a named keepsake: people share what carries their name.
Go further: print the chosen city's look on the pass and show the item worn
there, with a press to see it.
Not ours:
- A worlds tour that shows no product until the stream (B18).
- Tiny grey labels and ticker text (B11).
- Neon violet glow (Shanghai) as a mood (B6).
