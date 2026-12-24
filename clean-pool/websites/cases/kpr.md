# KPR
## 1. What it is
https://kprverse.com/ is the brand world of a set of 10,000 painted digital
characters, the Keepers, and their story. It speaks to collectors, fans,
partners and recruits. The visitor is meant to browse the characters and
buy on an outside market.
Seen live on 23 December 2026; written from our own recordings of it.
## 2. Why it is the standard
One idea: a painted world you scroll into, with one notched card shape
that is frame, wipe, panel and button.
- One art hand in every picture: hard rim light, warm and violet.
- White reading chapters rest the eye between full paintings.
- Holding the pointer on a painting opens a file view inside it.
## 3. The pictures
In the store, listed in `pictures.json`: `kpr-1-visit.webp`,
`kpr-2-motion.webp`, `kpr-3-phone.webp`. Each picture shows its number and
the second of the recording it came from.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1-2 | desktop, 8 and 32 | loader at 0%; giant mark over the face |
| 3-4 | desktop, 52 and 68 | three-word line; framed card grid |
| 5-7 | desktop, 88 to 120 | painted sky; "10K"; wheel of cards |
| 8-10 | desktop, 144 to 196 | the Keep; two factions; the world |
| 11-12 | desktop 236, inner 6 | footer mark; the blue protocol page |
| 13-18 | desktop, 30.8 to 33.5 | change: a sliver opens, mark breaks |
| 19-24 | desktop, 61 to 64 | change: hero shrinks into a card |
| 25-30 | later visit, 86.8 to 90 | change: hold opens the file view |
| 31-38 | phone, 0 to 112 | same world, stacked; hold view |
## 4. What happens, second by second
First visit on desktop, times from the recording:
- 2.4 to 24 s: white page, hairline bar stuck at 0%, a changing address.
- 24.8 to 27.4 s: "click to enable sound" appears; the bar runs to 99%.
- 30.5 to 32 s: a thin sliver turns into a tilted card with a face,
  which fills the screen under the huge letters KPR.
- 32.5 to 33.3 s: the letters break into slanted shards.
- 33.5 s: "Keep. Protect. Reimagine." lands in three stepped lines.
Then the story, one scroll:
1. The hero shrinks to a card and flies into a grid of three pictures.
2. A painted sky slides up; the reader is asked what they will do.
3. "10K" stands on its side by a portrait, a crystal and a close eye.
4. A curved row of portraits turns like a wheel.
5. The Keep, the factions and the world, each with one caption.
6. A white gap, then a black foot with KPR as wide as the screen.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Whole load to hero | page | about 31 s | stuck, then jumps | timed |
| Load, later visit | page | about 10 s | steady | study |
| Sliver to full face | load ends | 1.75 s | accelerates | timed |
| Mark breaks to shards | time | 0.75 s | quick | timed |
| Hero to grid card | scroll | about 2.5 s | eases in place | timed |
| Hold view opens | press held | 1.75 s | staggered | timed |
| Card wheel step | own clock | 0.3 s of 1.3 | step and rest | study |
| Sign-in panel draws | click | 0.5 s | quick | study |
"Study" means timed in our earlier study and not re-timed here.
## 6. Effects, and how each is made
How they are built is read from the pictures and the study's file list;
the code was not read.
- **Painted depth.** Paintings sit on simple 3D shapes; hair, face and
  ships shift as the camera moves. Low-shape glb models with painted
  textures, one camera driven by scroll.
- **Notched sheets.** Chapters slide over each other as tilted cards with
  a cut top edge. CSS clip-path or textured planes.
- **Letters that scramble and break.** Words settle from random letters;
  the big mark splits into slanted pieces. Sliced masks over type.
- **Card wheel.** Portraits on a curved row turn with time and scroll, the
  middle two largest. Planes placed on an arc.
- **Hold to look inside.** The painting dims, a sideways title slides in
  and small windows arrive with a turning figure and objects. A second
  scene layer on press, a tap as fallback.
- **Heads-up overlay.** Thin frame, crosses, tiny labels and a compass.
  Plain HTML and SVG.
## 7. Light, material, colour, type, layout
- Light: painted in: warm sunset, violet dusk, pink noon, strong rims.
- Material: brush paint, flat UI, no gloss.
- Colour (study): white #ffffff, hero ground #474163, sky #d7af8c, violet
  #968ae0, pink #edbdcb, footer black.
- Type: heavy wide capitals set very tight, plain sans body, monospaced
  labels; at 1920 wide hero capitals about 140 px tall, labels 8 to 9 px (study,
  estimates).
- Layout: menu mark top left, four section names top centre, Sign in top
  right, compass at mid left; full bleed or hairline grid.
## 8. Pointer, sound, phone, load
- Pointer: system pointer; a "click and hold" pill follows on paintings.
- Sound: a mark turns it on and off; the study heard none before the first
  press.
- Phone (sheet 3): the same chapters stacked, "tap and hold" works; a
  large white mark sits over the sky words for about 9 s. A 1024 wide
  tablet is refused with "resolution not supported" (study).
- Load (study): about 48 MB and 595 requests on desktop, 23 MB and 395 on
  phone; 55 and 60 frames a second.
## 9. Take this, go further, not ours
Take this:
- Pick one shape and use it for every frame, wipe, panel and button.
- Alternate a full picture chapter with a white reading chapter.
- Give one gesture that shows the inside of a thing, not only a link.
- End on the name at full width.
Go further: put the plain offer and price within reach of the first screen,
so the world leads somewhere.
Not ours:
- A loader that shows 0% for over 20 s (B27).
- Blank white screens between chapters (B7).
- Tiny 8 to 9 px labels (B11).
- Refusing a screen size.
- About 31 s to the first words on a first visit (B31).
