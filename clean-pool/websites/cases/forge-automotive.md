# Forge Automotive
## 1. What it is
https://forgeautomotive.co.uk/ is the site of a workshop that rebuilds
luxury cars to order, for owners who want one unlike any other. It ends at
"Start your project" and an enquiry form. Seen live on 23 December 2026;
written from our own recordings of it.
## 2. Why it is the standard
One idea: show the craft as close as jewellery, and let each picture open
out of the one before.
- Black ground and one dark red; the colour on screen comes from the cars.
- A tall serif, very large, with a great deal of empty space round it.
- Thread, metal and carbon first, then the whole car.
## 3. The pictures
In the store, listed in `pictures.json`: `forge-automotive-1-visit.webp`,
`forge-automotive-2-motion.webp`, `forge-automotive-3-phone.webp`. Each
picture shows its number and the second of its recording.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1 | home, 31 | the claim in serif on woven black |
| 2-3 | home, 57 and 65 | hands stitching, then principle 01 |
| 4-5 | home, 85 and 99 | the statement, photos covering photos |
| 6 | home, 126 | a red car seen from above, rising |
| 7 | home, 147 | the line-up of stock in smoke |
| 8 | menu, 212 | three huge words on dark red |
| 9-10 | builds, 266 and 309 | one car a screen, then its story |
| 11 | stock, 478 | price chip, name in italic |
| 12 | contact, 546 | a covered car and the way in |
| 13-18 | home, 67-70 | change: next photo opens in a square |
| 19-24 | stock, 411-414 | change: a beam of light wipes to next car |
| 25-30 | menu, 211-212 | change: the page shrinks into the menu |
| 31-36 | phone, 3-91 | gate, claim, craft, principle, car, menu |
## 4. What happens, second by second
- A gate on black: one line builds word by word out of blur, a hairline
  fills, then "Accept & enter" and "Reject & enter" with a cookie line at
  about 5 s: it is the consent step. The phone shows one "Enter".
- After the click the home words grow in, ending about 2.8 s later.
- Scroll: the claim drifts apart; a second claim builds; a photo of hands
  stitching grows from a small card to the full screen.
- Three principles: a square photo over its own blurred enlargement; the
  next photo opens from a small square in the middle.
- A statement fills letter by letter; six services, words left and photo
  right, each new photo rising over the last.
- "Ordinary": a red car seen from above passes between two black ones;
  "Ends Here". Then previous builds, stock, and "Refuse Ordinary".
- Menu: the page breaks into steps and shrinks; Builds, Stock, Contact.
- Builds and Stock: one full-screen car each, wiped by a flare of light.
- A build: facts, a paragraph, a film, daylight photos, "Next Build".
- Contact: a covered car, ways to reach, the makes, then a "Define Your
  Specification" form and a numbered process.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Gate sentence builds | load | about 3 s | out of blur | timed |
| Home words arrive | click | 2.8 s | small to full | study |
| Claim drifts apart | scroll | 0.7 s | blurs away | study |
| Photo card to full | scroll | about 6 s of hand | with hand | study |
| Next photo opens | scroll | about 2 s | from centre | timed |
| Letters fill | scroll | 1.6 s | left to right | study |
| Flare wipe, car to car | scroll | about 2 s here | with hand | timed |
| Menu opens | button | 0.8 s | steps, then words | timed |
| Menu word rolls | pointer | 0.35 s | letter by letter | study |
| Page from menu | tap | 0.7 s | grows from card | study |
| View build | click | 1.4 s | to black, fade up | study |
| Button edge lines | itself | every 2.2 s | run round | study |
| Scroll settling | scroll | about 0.5 s | short lag | estimate |
'Timed' is from our recordings; 'study' is from our earlier study and
not re-timed. Easing curves were not measured.
## 6. Effects, and how each is made
- **Photo opening in a photo**: a small square of the next picture appears in
  the middle and grows to the frame. Two photos and a CSS clip mask.
- **Flare wipe**: a flat white streak and a soft beam cross the screen and the
  next car is under them. A prepared light picture laid over two photos,
  moved by the scroll.
- **Page into menu**: the page is cut at its edges into steps and scales down
  to the middle while the words come out of blur. CSS clips and scale.
- **Top view passing**: a car photographed from above, cut out, sliding up
  between two others on tarmac. A real overhead photo or a model render.
- **Letters filling**: each letter turns from dim to white with one red one at
  the front. Plain text split into letters, tied to scroll.
- **Smoke line-up**: five cars on a wet floor in haze. One prepared picture or
  a render of real models; smoke from film, not code.
## 7. Light, material, colour, type, layout
- Light: low, from one side and above; hard highlights; wet floors.
- Material: gloss and satin paint, carbon weave, stitched leather.
- Colour: home ground #0c0c0c, menu dark red #290204, contact #410306,
  white type, one red-orange letter in a fill.
- Type: a tall tight serif, italic for car names; clean sans for body;
  spaced capitals for labels, about 1 percent of screen height.
- Measured on full-size frames of 2560 x 1440 (halve for 1280 x 720):
  headline capitals 115 px (8.0 percent), body 21 px (1.5 percent).
- Layout: claims centred in black; halves for words and photo; mark at the
  top centre, social icons left, "Navigate" right (phone: a call button
  left, icons in the menu); full-screen cars.
## 8. Pointer, sound, phone, load
- Pointer: system arrow; button letters roll, menu neighbours fade.
- Sound: none, and no sound switch.
- Phone (sheet 3): one column; claims break over three lines, principles
  stack, the top-view car fills the screen; the menu is the same.
- Load (study, container): first paint 1.0 s, load 1.4 s, 0.7 MB and 59
  requests at first load; 60 frames a second at rest.
## 9. Take this, go further, not ours
Take this:
- Detail before the whole: a close thread or badge says care without words.
- One quiet ground: the product is the only colour, so the eye goes to it.
- Open each picture out of the last: it reads as one story, not a list.
- Number real builds and show them again in daylight: it proves they exist.
- Put the next step on every chapter: a warm visitor need not search.
Go further: from a build, one button that starts a form already naming
that car and finish.
Not ours:
- A gate that must be clicked before anything shows (B27).
- Labels about 1 percent of screen height, hard to read (B11).
- Eased, lagging scroll (B26).
- Pure white type (B8).
