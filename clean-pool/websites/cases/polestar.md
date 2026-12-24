# Polestar
## 1. What it is
https://www.polestar.com/global/concept-cars/ and the design contest and
US sales pages of an electric car maker. It speaks to buyers of premium
cars and to car designers. At the end a buyer presses "Test drive" or
"Buy"; a designer reads the contest and follows the community.
Seen live on 23 December 2026; written from our own recordings of it.
## 2. Why it is the standard
One idea: the car is the only object, on a plain ground, with few words.
- One light per chapter: flat studio grey, or black with only the lamps.
- Very large type for the next step, small type for everything else.
- The design is shown from the inside: sketches, seats, screens.
## 3. The pictures
In the store, listed in `pictures.json`: `polestar-1-visit.webp`,
`polestar-2-motion.webp`, `polestar-3-phone.webp`. Each picture shows its
number and the second of its recording.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1 | sales, 2.0 | black car on pale grey, offer words, two buttons |
| 2 | contest, 32 | tilted wall of designers' posts, toy car pack |
| 3-5 | contest, 120-128 | three concept cars, each in its own studio |
| 6 | 2030, 50 | five tall detail strips over a side view |
| 7 | 2030, 65 | car on grit, doors and lids open |
| 8 | 2030, 80 | cabin, pale blue seats, yellow belts |
| 9 | 2030, 135 | pencil sketch and lamp drawing |
| 10 | sales, 240 | Polestar 5 head on, only the lamps lit |
| 11-16 | sales, 244-255 | change: white to black, tail line, bare body |
| 17-22 | 2030, 68-73 | change: grey steps take the page to black |
| 23-28 | 2030, 91-93 | cabin screen blanks, a speed counts up |
| 29-34 | phone, 0-112 | contest, winners, concept, details, dark part |
## 4. What happens, second by second
Sales home, from the start of the recording:
- 0 to 1 s: white header and offer words. No loader.
- 1.5 to 2 s: film of a black car on grey. It loops untouched, about 10 s:
  rear three-quarter closing in (3.8 s), headlamp and bonnet (2.5 s),
  tailgate with the red light bar rising (3 s). The cuts are hard.
- 1.1 to 3 s: a consent box dims the page to half; one can only answer.
- Below, the page scrolls normally: two model cards, three very large
  rows ("Book a test drive", "View offers", "Find a retailer"), charging.
Model and concept chapters, scrolled by hand:
1. Polestar 5: a black car on white, then a black ground where the tail
   appears with one red line, then the bare silver body on black.
2. Concept cars: three full-width stills. Only Formula 2030 has a button.
3. Formula 2030: black film frame, outside views, a dictionary line,
   detail strips, doors open, grey steps to a black chapter, cabin, screen,
   back to white, seats and materials, sketches.
The end: three cards, a sign-up line and the footer.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Hero film loop | page load | about 10 s a turn | hard cuts | timed |
| Consent box | page load | 0.3 s in, 0.4 s out | fade | timed |
| Menu panel | pointer | 0.4 s; dim 0.2 s | drops down | timed |
| Panel words and car | pointer | 0.2 to 0.3 s | cross-fade | timed |
| Phone menu sheet | tap | 0.4 s in, 0.3 s out | slides | timed |
| Large row words | pointer | 0.5 s | roll up, grey | timed |
| Plus rows | click | 0.3 to 0.4 s | text fades, pushes | timed |
| Slideshow | arrow | 0.4 to 0.5 s | pushes across | timed |
| 360 turn | handle drag | 0.5 s a step | stays where left | timed |
| Cabin screen | film, itself | blanks in 0.3 s | cut to white | timed |
| Speed figure | film, itself | 120 to 123 in 1.3 s | one a step | timed |
| Speed card grows | film, itself | about 0.8 s | grows from a bar | study |
| Tail lamp line draws | film, pressed | about 0.9 s | left to right | study |
| Grey steps, dark car | scroll | with the hand | no easing seen | seen |
"Study" means timed in our earlier study and not re-timed here. Easing
curves were not measured.
## 6. Effects, and how each is made
- Car by lamps alone: a black car on a black floor, rim light only, red
  tail line and faint reflection. Render the maker's real model in three.js
  or as one prepared picture; light the lamps as separate glowing parts.
- Grey steps to black: flat bands of falling grey that slide up as one
  scrolls, then a black chapter with white words. Four plain page blocks
  and the native scroll; no picture needed.
- Studio stills: one camera and soft floor shadow per car, each car given
  its own ground (peach, silver white, dark wall). Prepared renders of the
  real model, or made pictures checked against it.
- Detail strips: tall narrow close-ups of real parts side by side (screen,
  belt, seat). Cut from the same model render at a long lens.
- Living screen: a film of the cockpit where the curved display blanks to
  white and a speed counts up. Prepared film with the screen content laid
  on the real screen shape.
- Film cut to weather: short clips of the car on coast and volcanic road,
  one to two seconds each, sideways blur between some. Prepared film.
## 7. Light, material, colour, type, layout
- Light: flat, even studio on sales pages; hard rim light on black on the
  Polestar 5 chapter; cool dawn and dusk on road films.
- Material: high gloss paint, bare aluminium with hard highlights, matte
  pale blue upholstery.
- Colour: white ground, hero grey #e3e6e5, pale #f0f0f0; sand about
  #d2bd8e on contest pages; red only in lamps, yellow belts in the cabin,
  orange on arrows and chosen choices.
- Type: one tight grotesque, regular weight. At 1280 x 720, capitals: row
  words about 6 percent of screen height, headline 3, body 1.5, footnotes
  0.9 and hard to read.
- Layout: one strict left margin, huge empty grounds, small words beside a
  large car, thin rules under rows; contest pages use a label column left.
## 8. Pointer, sound, phone, load
- Pointer: system cursor; row words roll up; the menu dims the page; a
  round handle turns the car set of pictures. Nothing follows the pointer.
- Sound: silent until a film is pressed. There is no sound switch. Judged
  from the drawn sound picture, not by ear.
- Phone (sheet 3): one column, the same crops taller; the long headline
  "Collaboration" breaks inside the word; film has a pause ring.
- Load (study figures): concept cars first picture 0.37 s, 36 requests,
  1.4 MB; Formula 2030 first picture 0.70 s, 5.8 MB; 60 frames a second.
  No live 3D was found: the turns are films and rendered pictures.
## 9. Take this, go further, not ours
Take this:
- Put the next steps as very large rows: nobody hunts for what to do.
- Light a new product from the edges on black and show it in parts: what
  is hidden feels worth looking for.
- Open the product and show sketches and materials: people trust what they
  can see the making of.
- One typeface and three greys: the product carries all the colour.
Go further: let the visitor turn the dark car by hand, so the reveal is
theirs.
Not ours:
- A consent box that dims the whole first screen (B32).
- Small faint footnotes (B11).
- A white page with plain white #FFFFFF behind the car (B8).
