# EverSwap
## 1. What it is
https://everswap.com/ is the launch page of a finance protocol where
people swap, lend and borrow crypto-money from shared pools. It speaks to
those who supply money, to borrowers and to traders. The visitor is meant
to press "Launch App", which today only answers "Coming soon".
Seen live on 23 December 2026; written from our own recordings of it.
## 2. Why it is the standard
One idea: a finance product told as one painted valley with a river, and
the camera flies through it.
- The camera never cuts: peak, dive, river from above, lake, forest.
- One shape, a diamond, is the loader, the wipe, the icons and the close.
- Very few words in a fine serif, each with much clear picture round it.
## 3. The pictures
In the store, listed in `pictures.json`: `everswap-1-visit.webp`,
`everswap-2-motion.webp`, `everswap-3-phone.webp`. Each picture shows its
number and the second of the recording it came from.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1-2 | desktop, 5.6 and 12 | diamond loader; peak and huge name |
| 3-4 | desktop, 52 and 64 | name tilts, bird; words building |
| 5-6 | desktop, 84 and 116 | "One Pool"; river seen from above |
| 7-9 | desktop, 128 to 192 | two audiences; violet "ReDeFined" |
| 10-11 | desktop, 224 and 245 | "Every Function"; closing diamond |
| 12-17 | desktop, 6.5 to 9.5 | change: diamond opens, name draws |
| 18-23 | desktop, 48 to 64 | change: dive past the peak, words form |
| 24-29 | desktop, 183.5 to 189 | change: diamond wipe to violet |
| 30-37 | phone, 0 to 84 | same story, taller crop |
## 4. What happens, second by second
Arrival on desktop, from the first dark green screen:
- 0 to 4 s: a diamond with the logo grows; a percent runs to 100.
- 4.5 to 5.1 s: the diamond becomes a window on a mountain, then fills
  the screen.
- 5.5 to 7.5 s: the name draws as an outline, then fills white.
- 6.4 to 7.5 s: top line, button and five small diamonds settle in.
Then the picture waits, mist drifting, until the visitor scrolls:
1. The camera flies at the peak; the name tilts and leaves; a bird passes.
2. A dive to the valley; "One Pool" builds from a thin upright bar.
3. The words fold back into a bar; the screen blurs to flat lilac.
4. A river seen from above; "Where liquidity Flows".
5. "Made for EVERyone": LPs, Borrowers, Traders, each a stop on the river.
6. A violet diamond grows from the centre: "ReDeFined" over moving water.
7. Forest and lake; "One Pool / Every Function" and "Launch App".
8. The scene shrinks into a diamond on dark green with two social links.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Loader percent | page load | 4 s; phone 1.1 s | steady | timed |
| Diamond opens | loader ends | 0.6 s | grows fast | timed |
| Name outline, then fill | page load | 2.1 s | letters random | timed |
| Name tilts and leaves | scroll | about 9 s | glides on | timed |
| "One Pool" assembles | scroll | about 7 s | letters morph | timed |
| Blur to lilac | scroll | 0.8 s | soft | timed |
| Diamond wipe to violet | scroll | 1.5 s; corners 5 s+ | eases out | timed |
| Jump by a diamond mark | click | about 4 s | flies, settles | study |
"Study" means timed in our earlier study and not re-timed here. The
camera glides for seconds after a push, so scroll lengths depend on the
hand. Exact easing curves were not measured.
## 6. Effects, and how each is made
How they are built is read from the pictures; the code was not read.
- **One painted world.** A sharp green mountain, terraces, rivers, trees
  and a lake, all in the same brush style, soft daylight from upper right,
  haze in layers. Real modelled terrain with painted textures in three.js,
  one camera path driven by scroll, instanced trees.
- **The white bird.** It flaps across as the camera dives past the summit.
  A small rigged model, or a prepared loop, on its own path.
- **The light streak.** A glowing white-blue line runs down the valley and
  along the river, carrying the eye. An additive ribbon along the path.
- **Letters that assemble.** A word starts as one thin bar, glyphs morph
  into shape out of order; on the way out they fold back into the bar.
  Real serif type in the page, animated letter by letter.
- **Diamond wipe.** A diamond outline opens from the centre onto the next
  scene, growing to the edges. A mask over two rendered scenes.
- **River from above.** A water surface that moves by itself between stops.
  A rendered or generated water plate under the painted banks.
## 7. Light, material, colour, type, layout
- Light: daylight upper right, warm ridges, blue shade; dark edge round
  every frame (vignette).
- Material: brush painting, not photography.
- Colour (study): loader and foot #213826, grass #93b254 to #4c623b,
  violet #381385 to #7448d0, flat lilac #8a82d4, pale lime buttons.
- Type: high-contrast display serif for names, plain sans for the rest.
  At 1920 wide the name's capitals are about 180 px and half the
  width; body 14 to 16 px (estimates).
- Layout: logo top left, button top right, chapter line top centre, five
  diamonds mid left; a great deal of pure picture.
## 8. Pointer, sound, phone, load
- Pointer: system cursor; no answer to moving it over the scene. Hover on
  "Launch App" rolls the label to "Coming soon".
- Sound: none, on any device.
- Phone (sheet 3): the name fills the width; five diamonds at the foot
  after the first scroll; same order, nothing dropped.
- Load (study): first picture 332 ms desktop; 61 requests, 7.3 MB desktop
  and 4.4 MB phone, mostly pictures; 60 frames a second.
## 9. Take this, go further, not ours
Take this:
- Find one natural picture that works as the product does (streams into
  one pool): a visitor understands it before reading.
- Keep the camera going with no cuts: each step feels like the next place.
- Use one shape for every join: it becomes the brand.
- Give each audience its own stop and one sentence: each feels addressed.
- Put the one action in the same corner all the way.
Go further: under each audience, show one real figure or a short how-it-
works line, so the mood is backed by something to check.
Not ours:
- A percentage loader that holds back the name for several seconds (B27).
- A scroll that keeps gliding and is not the visitor's own (B26).
- A main button that leads nowhere (B32).
- Small faint white body text over bright picture (B11).
