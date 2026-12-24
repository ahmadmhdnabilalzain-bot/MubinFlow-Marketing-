# Kriss.ai
## 1. What it is
https://kriss.ai/ is an AI chat assistant sold by the month to dental and
health practices. It speaks to clinic owners and staff. The visitor is
meant to book a demo, sign up, or try the chat in the corner.
Seen live on 23 December 2026; written from our own recordings of it.
## 2. Why it is the standard
One idea: each use of the product is a room in a toy clinic, and the
camera walks you through the building.
- One cut-away house, one soft art style, faceless figures at work.
- Each room has one tint, taken by its card, icons and the demo button.
- The product introduces itself as "I" and types its own words.
## 3. The pictures
In the store, listed in `pictures.json`: `kriss-ai-1-visit.webp`,
`kriss-ai-2-motion.webp`, `kriss-ai-3-phone.webp`. Each picture shows its
number and the second of the recording it came from.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1-2 | desktop, 4 and 12 | percentage; greeting and house |
| 3-6 | desktop, 32 to 72 | front desk, doctor, aftercare, office |
| 7-9 | desktop, 84 to 132 | consultation, servers, surgery |
| 10-12 | desktop, 276 to 308 | broken booking, footer, price |
| 13-18 | desktop, 6.3 to 9.3 | change: typed greeting, house rises |
| 19-24 | desktop, 48 to 50.5 | change: camera dives between rooms |
| 25-30 | desktop, 244 to 248 | change: feature panel types a chat |
| 31-38 | phone, 3 to 36 | greeting, house with markers, a room |
## 4. What happens, second by second
Desktop, times from the recording:
- Flat dusty pink sky; a large soft percentage counts to 100 at about 5.5 s.
- 6.5 to 7.25 s: "Hi, I'm Kriss." types itself with a caret.
- 7.5 to 8 s: the audience line and "Learn More" fade in; the last word
  then changes about every 2 s (study).
- 9.25 s: the house rises into the lower half, with clouds.
Then each scroll or swipe steps the camera to a new view:
1. The assistant's own words type over the house.
2. The whole house with round plus markers on the rooms.
3. Seven rooms, one card each: front desk, consultation, surgery, doctor's
   office, server room, administration, aftercare.
4. "Explore Features" opens a tall frosted panel that types a sample
   question and streams a long answer.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Percentage | page load | about 3 s | steady | study |
| Greeting types | loader ends | 0.75 s | per letter | timed |
| House rises | page load | 0.25 s after | eases in | timed |
| Dive between rooms | scroll | about 2.3 s | eased both ends | timed |
| Room card swaps | scroll | 0.25 s | cross fade | timed |
| Panel opens | click | 0.75 s | soft | timed |
| Question types | panel open | 1 s | per letter | timed |
| Bracket closes in | pointer | 0.4 s | soft | study |
"Study" means timed in our earlier study and not re-timed here.
## 6. Effects, and how each is made
How they are built is read from the pictures and the study's file list;
the code was not read.
- **Cut-away clinic.** Rounded matte solids, soft even light, gentle
  contact shadows. One 28 MB scene file, three.js camera.
- **Figures that live.** Faceless people type, sit and hold a phone.
  Short looped animations.
- **Camera dives.** Between rooms the view pulls out past the floors and
  drops into the next. Saved camera positions, eased paths.
- **Frosted cards.** The room shows blurred through the card and nav.
  CSS backdrop blur.
- **Typed words.** Greeting, messages and the sample chat appear letter by
  letter. A timer in the page.
- **Corner brackets.** Two white corners grow round the pointed control.
  CSS on every button.
## 7. Light, material, colour, type, layout
- Light: soft from the upper left, no hard edges, no reflections.
- Material: clay-like matte; glow only on lamps and screens.
- Colour (study): sky #cfc6c6 to #ccb9bd, front desk #bf96a6, garden
  #3f7157, administration floor #8a9bb3, footer #0f0f0f.
- Type: one rounded grotesque in sentence case; hero about 44 px, room
  title about 28 px, card text 14 px (study, at 1440 wide).
- Layout: card bottom left, house fills the rest, nav pill top right.
## 8. Pointer, sound, phone, load
- Pointer: system pointer; brackets answer on hover.
- Sound: none at all, in any recording (study).
- Phone (sheet 3): greeting on top, house below, markers to tap, a card at
  the foot with title, text and button; dots show the room.
- Load (study): 28.7 MB in 41 requests; 60 frames a second.
## 9. Take this, go further, not ours
Take this:
- Show each use of a service as a place in one building, with a way back.
- Give each place one colour and let the controls take it.
- Let an assistant product be tried from the first screen.
- Keep one detail on every control so the whole site feels made at once.
Go further: put one real example or client voice in each room, and make the
booking step work before anything else.
Not ours:
- A booking box that answers "not a valid link" (B32).
- A counting loader before the greeting (B27).
- A scroll that steps the camera instead of scrolling (B26).
- Small pale card text on a blurred picture (B11).
- "Learn More" and "elevate" and "amplify" wording (B34, B33).
