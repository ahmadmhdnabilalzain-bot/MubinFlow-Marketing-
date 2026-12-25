# Igloo Inc.
## 1. What it is
https://www.igloo.inc/ is the company site of a group that owns consumer
brands (Pudgy Penguins' toy penguins; OverpassIP, a licensing firm), for
partners, investors and followers. At the end the visitor follows the
company (LinkedIn, X, Medium) or opens a brand and leaves for its links.
Seen live on 23 December 2026; written from our own recordings of it.
## 2. Why it is the standard
One idea: the whole company is one frozen world of snow, ice and frost.
- No plain cuts: the camera drops through cloud or flies through a ring.
- Light comes from inside things, so the eye goes where the story is.
- One object and very few words on each screen, inside a wide margin.
## 3. The pictures
In the store, listed in `pictures.json`: `igloo-inc-1-visit.webp`,
`igloo-inc-2-motion.webp`, `igloo-inc-3-phone.webp`. Each picture shows
its number and the second of its recording.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1-3 | arrival, 2.6 to 6 | characters, dome in lines, snow spreading |
| 4 | arrival, 23.0 | the closed dome: dark, quiet, mountains behind |
| 5 | walk, 3.0 | blocks lifted apart, white light inside, markers |
| 6-7 | walk, 11.5 and 22 | each brand frozen in clear ice, four labels |
| 8 | walk, 32.0 | ice ring with the company's mark inside it |
| 9 | walk, 43.5 | a penguin built of beads, three contact names |
| 10 | click, 14.0 | a brand's page: dark, one column, four links |
| 11-16 | walk, 4.5 to 9.6 | change: igloo leaves in cloud, crystal |
| 17-22 | walk, 34.2 to 40.4 | change: through the ring into the room |
| 23-28 | walk, 52.1 to 57.6 | change: blocks fly back into the dome |
| 29-34 | phone, 3 to 209 | loader, dome, crystal, ring, room, page |
## 4. What happens, second by second
Arrival on desktop, counted from the first grey frame:
- 0 to 1.8 s: grey with a row of characters (about 5 s on the phone).
- 2 s: the dome in thin lines; 3 s: solid; 3.6 to 4.6 s: snow spreads.
- 5.5 s: blocks lift; 6 to 7 s: words settle out of random letters.
A push of the wheel starts a change that runs by itself; a short push
can hold half way and fall back. Then:
1. Igloo: it opens and closes on its own, over and over.
2. First crystal: the camera drops through cloud, the crystal rises.
3. Second crystal: the first leaves by the top, the next rises below.
4. Ring: curved ice pieces rise, lock into a ring, and it lights.
5. Contact: through the ring, a flash, beads seen from above, then the
   camera swings to eye level and three names appear.
6. End: the next push flies blocks back into a dome, and it loops.
A crystal click smears it, turns the page dark and writes two paragraphs
and links; "Close" brings the scene back.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Loader characters | page load | 1.8 s; phone 5 s | steady | timed |
| Dome, snow, words | page load | about 5 s | grows outwards | timed |
| Igloo opens, shuts | by itself | 6.7 s a turn | soft both ends | timed |
| Igloo to crystal | a push | 4.8 s, 2 s still | eases in | timed |
| Crystal to crystal | a push | about 2 s | out top, in below | timed |
| Crystal to ring | a push | about 2 s | pieces ease to lock | timed |
| Camera to the ring | by itself | about 5 s | very slow creep | timed |
| Ring to room | a push | about 5.5 s | quick, then eases | timed |
| Penguin turning | by itself | about 8.5 s | even | estimate |
| Blocks back to dome | a push | 5.5 s, 2 s held | rush, then settle | timed |
| Crystal to its page | a click | 0.8 s + 1.1 s | smear, then text | timed |
| Letters; Close | pointer | 0.3 to 0.7 s | scramble; shrink | study |
"Study" means timed in our earlier study and not re-timed here. Exact
easing curves were not measured.
## 6. Effects, and how each is made
How they are built is read from the pictures; their code was not read.
- **The dome that draws itself.** Thin lines appear, fill to solid, then
  snow spreads round them. Model the igloo block by block, show its edges
  first, then fade the surfaces in behind a mask that grows from the centre.
  Real models in three.js.
- **A brand frozen in ice.** A product sits inside a clear block that bends
  what is behind it. Model the block with rough faces, put the client's model
  inside, use a see-through material that bends light, with thin colour at
  the edges and white light from within. Real 3D models.
- **The fall through cloud.** The view drops and soft layers pass the camera
  until the next scene is there. Make cloud pictures or a short film, lay
  them at several depths and move the camera down through them.
- **The ring and the beads.** Curved ice pieces rise and lock into a ring,
  it lights, the view passes through, and a figure built of small beads turns.
  Model the pieces and the figure, move each piece to its place on a timed
  path, copy one bead many times over the figure's surface. Real models.
- **The dome rebuilt.** Blocks fly back together and the story loops. Keep
  the start position of every block and send each home with a rush that
  settles.
- **The smear and the scrambled words.** A push change splits the picture
  into colour fringes; a click also smears it into dark; labels settle out
  of random letters. A full-screen filter over the finished picture, and a
  small script that swaps letters for a moment before the true word.
Objects are real models or made pictures, never shapes drawn by code.
## 7. Light, material, colour, type, layout
- Light: cold, soft, overcast, brightest top right; no hard shadows.
  White light from seams and ring is the brightest thing.
- Material: matte snow and stone; clear wet ice with thin colour edges.
- Colour (sampled from pictures 5 and 10): sky #8e939d to #d4d7e0, near
  snow #6b707c, block face #484f5b, seam light #f1f7fc; the brand page
  runs #1b232c to #4b5461. White is the only accent.
- Type: monospaced, with a rounded wordmark about 195 x 40 px at 1920;
  text about 17 to 18 px (measured). No headline: the wordmark is the
  largest type. The grey "Copyright" line is faint.
- Layout: side margins about 128 px at 1920; logo top left, mission top
  right, hint and sound bottom left; the middle is left to the scene.
## 8. Pointer, sound, phone, load
- Pointer: blocks near it pull out; a mesh lights on a crystal and
  trails it; button letters scramble. System cursor only.
- Sound: off at first; a click on a crystal or arrow turns it on and it
  stays on. Not heard by a person.
- Phone (sheet 3): the same world upright, logo and mission on top; a
  crystal page is full width. A gentle swipe often springs back.
- Load (study figures, data-centre line): 92 requests, about 15 MB, of
  which 14.5 MB is data; 60 frames a second at rest.
## 9. Take this, go further, not ours
Take this:
- One material for every object and change: the brand is felt before it
  is read, and nothing looks borrowed.
- Hide each change inside something the world would do: the visitor
  never loses their place, so they keep going.
- Give each product one framed object, few facts, one action: an easy
  choice gets made.
- A slow loop on a still screen says the page is alive and invites touch.
- Answer every control at once, in one visual language: the visitor
  learns what can be pressed.
Go further: put a message form in the same ice frame, so a convinced
visitor can write without leaving.
Not ours:
- A grey wait before anything can be read (B27).
- A scroll that is taken over, so that a push may spring back (B26).
- Sound that begins without a press on a sound control (B30).
