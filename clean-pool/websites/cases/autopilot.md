# Autopilot
## 1. What it is
https://launch.joinautopilot.com/ is the launch page of an
investing app. A "pilot" publishes trades and followers copy them. The page
is pitched to people who would run such a fund; at the end they press
"Launch a Fund" and give a phone number (study).
Seen live on 23 December 2026; written from our own recordings of it.
## 2. Why it is the standard
One idea: one man, one story, one way of changing the picture.
- The same person is portrait, hand with a phone, driver and hill sitter.
- Scene changes share a sweep of dots, so the page reads as one.
- The earning claim is an event: a white curve draws across the mountains.
## 3. The pictures
In the store, listed in `pictures.json`: `autopilot-1-visit.webp`,
`autopilot-2-motion.webp`, `autopilot-3-phone.webp`. Each picture shows
its number and the second of the recording it came from.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1 | desktop, 9.8 | loader: promise, wheel outline, percent |
| 2 | desktop, 15 | the man, glass stock cards round his head |
| 3-4 | desktop, 40 and 316 | steps one and two: hand, phone, chips |
| 5-6 | desktop, 52 and 57 | steps three: car, then the earning curve |
| 7 | desktop, 61 | the picture shrinks into a card |
| 8-11 | desktop, 76 to 112 | proof, videos, totals, names, questions |
| 12 | desktop, 121 | closing: man on a chair above a lake |
| 13-18 | desktop, 9.8 to 15 | change: loader to the portrait |
| 19-24 | desktop, 35 to 38 | change: dots, turn round, the phone |
| 25-30 | desktop, 55 to 57 | change: out through the windscreen |
| 31-38 | phone, 3 to 54 | loader, hero, three steps, card, proof |
## 4. What happens, second by second
Arrival on desktop, counted from the first black frame:
- 0 to 1.2 s: black with soft rings; the promise and name blur in.
- 1.2 to 3.2 s: a wheel icon draws its outline; a percent runs to 100.
- 3.6 to 4.4 s: a grey dot-screen portrait fades in.
- 4.8 s: a peach dot sweep brings colour; the big name rises from blur.
- 5.2 to 5.6 s: stock cards and the "Launch" pill are in place.
Then scrolling moves from scene to scene, each change playing itself:
1. The man turns; cards circle him; figures tick.
2. Dot sweep, camera swings behind him, cards fold into a phone.
3. "Pick your stocks." and "Users invest." with broker chips.
4. A car appears out of a dot matrix: about $100,000 a year, 800 subs.
5. Through the windscreen to the mountains: about $10,000,000, 50,000.
6. The picture shrinks to a rounded card: "Become a Pilot today".
7. A light page: a comparison, videos, three totals, investor names,
   five questions. Then the hill scene and the footer.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Loader ring, percent | page load | about 2 s | steady | timed |
| Black to ready | page load | 5.6 s | grows in | timed |
| Portrait to the phone | scroll | 2.8 s | plays itself | timed |
| Car to the mountains | scroll | 1.1 s | rush, settles | timed |
| Scene to rounded card | scroll | 1.1 s | soft | timed |
| Menu panel opens | pointer | about 0.5 s | soft | study |
| Page to inner page | click | 1.5 to 4.5 s | shrinks, dims | study |
| Card ring | by itself | not measured | even | - |
| Closing phone screens | by itself | 2.4 s each | steady | study |
"Study" means timed in our earlier study and not re-timed here. Exact
easing curves were not measured.
## 6. Effects, and how each is made
How they are built is read from the pictures and the study's notes.
- **Peach dot sweep.** A halftone screen of peach dots crosses the frame,
  turns the figure to a flat shape, then clears to the next scene. A
  screen-space shader over two prepared pictures of the same person.
- **Portrait with depth.** One man, warm rim light from the right on black.
  A studio photograph given a depth map, so the head shifts in space; the
  study found normal and depth textures. Separate phone versions.
- **Cards round the head.** Two tiers of frosted glass cards with real
  green and red charts orbit the portrait and pass behind and in front.
  Real 3D card meshes in three.js, textured with screen pictures, depth
  sorted against the photograph.
- **Fold into the phone.** The camera moves from face to shoulder; cards
  collapse into one phone held in a real hand. Prepared film or a frame
  run, scroll triggered, with a sweep to hide the joins.
- **The earning curve.** Out of the windscreen to a mountain road; a white
  line draws upward with a marker and figures count up; thin rain streaks.
  Film or made picture behind, line drawn by shader along a set path,
  text in the page.
- **Picture into card.** The full scene shrinks to a rounded card on the
  off-white page, keeping its picture: the dark story ends, proof begins.
## 7. Light, material, colour, type, layout
- Light: warm low rim light, black ground; cold daylight on the mountains.
- Material: frosted half-clear glass cards; film-look photography.
- Colour: near black rgb 13,13,13, white, market green and red, peach for
  the sweep; light pages rgb 252,252,252.
- Type (study): FKGrotesk, weight 400. At 1920 x 1080: name 160 px,
  headings 91 and 64 px, promise 37 px, body 18 px. Sentence case, tight.
- Layout: figure centred; promise top left, name bottom left; step words
  bottom left with a step pill 01 02 03; dash rail at the right.
## 8. Pointer, sound, phone, load
- Pointer: system cursor only; button letters roll, arrows change side.
- Sound: none; videos start muted with a mute button.
- Phone (sheet 3): promise on top, face, huge name at the foot; step words
  above and picture below; step pills at the bottom; same sweeps. A tablet
  held upright is told to rotate (study).
- Load (study): first picture 168 ms on desktop; 59 requests, 11.8 MB
  desktop and 4.9 MB phone; 57 to 60 frames a second.
## 9. Take this, go further, not ours
Take this:
- Keep one person through the whole story: the visitor follows a face.
- Invent one change and reuse it: the visitor learns it is the same world.
- Give one claim a moment the visitor scrolls into: it is remembered.
- Turn to a calm light page for proof: feeling first, then evidence.
- Keep one button, "Launch a Fund", on every screen after the loader.
Go further: show a real pilot's name and figures beside the claim, so the
earning number has a proof that can be checked.
Not ours:
- A loader of about five seconds that holds back the action; only the
  promise and name show (B27).
- A scroll that is eased and snapped, not the visitor's own (B26).
- Video cards showing [Name] and [Total AUM] placeholders (B15).
- Small faint grey text on dark and light pages (B11).
- A tablet held upright shown only "please rotate" (B13).
