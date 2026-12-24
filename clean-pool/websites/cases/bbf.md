# BBF
## 1. What it is
https://bbf.com/ is the company and sales site of a developer that builds and
manages homes and commercial space in Cyprus and Greece. It is for buyers,
owners and job seekers. At the end the visitor sends an enquiry through the
contact page or takes a brochure from a project page. Seen live on 23
December 2026; written from our own recordings of it.
## 2. Why it is the standard
One idea: real buildings in real sunlight, on a quiet white page.
- Film of people living there fills the first screen before any claim.
- One mark, the colon from the logo, is the loader, page change and hover.
- Price, status and city sit on the project cards, not behind a form.
## 3. The pictures
In the store, listed in `pictures.json`: `bbf-1-visit.webp`,
`bbf-2-motion.webp`, `bbf-3-phone.webp`. Each picture shows its number and
the second of its recording.
| No. | Recording, second | Look at |
|-------|--------------------|----------------------------------------|
| 1-3 | desktop, 2 to 12 | loader word and dot, first film shots |
| 4-5 | desktop, 40 to 50 | film shrinks; years line; small photos |
| 6 | desktop, 68 | two project cards, names with colon |
| 7 | desktop, 92 | full-width sea pool, company line |
| 8-10 | desktop, 104 to 132 | about text, enquire, footer |
| 11 | desktop, 208 | project list: status and city on cards |
| 12 | desktop, 294 | project facts as four large figures |
| 13-20 | desktop, 1.8 to 5.4 | change: dots become colon, then button |
| 21-24 | desktop, 169 | change: menu panel slides in |
| 25-28 | desktop, 193.7 on | change: menu to the projects page |
| 29-36 | desktop, 553.8 on | change: card to a project page |
| 37-42 | phone, 3 to 66 | loader, film, cards, menu, project |
## 4. What happens, second by second
Arrival on desktop (the first dark frame is our recorder, not the site):
- 0.9 to 1.7 s: white page, "build." and a black dot that grows.
- 2.2 to 2.9 s: "better." and a second dot.
- 3.2 s: the film appears; the dots turn into a colon; "future." beside it.
- 3.8 to 4.6 s: the dots fly to the top and stretch into "contact us".
- By 5.3 s the button words are in and the tagline shows at the foot.
Chapters, scrolling down the home page:
1. Film: about 25 hard cuts in a 29 s loop; towers from below, pools from
   above, curtains, a boy on a bicycle, a couple above the sea.
2. The film shrinks upward, still playing; a colon and "19 years" fade in;
   small photos rise at different speeds.
3. Two columns of project cards; a grey block first, then the picture.
4. A full-width still of a pool meeting the sea, with the company line.
5. About text beside a tall facade; a crane; a room.
6. "step into exceptional living" and "enquire"; then the footer.
Changes between pages: everything fades to white, the colon appears alone,
then the new photo fades or slides up. A project card gives the short form
(about 1.7 s), a menu link the long form (about 2.5 s).
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Loader words, dots | page load | about 3.2 s | dots grow | study |
| Dots to button | page load | about 1.5 s | fly, stretch | study |
| Film cuts | by itself | 0.5 to 1.7 s | hard cuts | study |
| Card picture fade | scroll | 0.5 s | fades in | study |
| "19 years" line | scroll | 0.4 s | left to right | study |
| Menu panel, open | click | about 0.35 s | slides from right | study |
| Hover colon | pointer | 0.2 s | grows | study |
| Button arrow | pointer | 0.2 to 0.35 s | out, then in | study |
| Menu link to page | click | about 2.5 s | white, colon, fade | timed |
| Card to page | click | about 1.7 s | fade, then slide up | timed |
| List hero slide | by itself | every 10 s | 0.4 s wipe | study |
| Phone menu | tap | about 0.4 s | wipes from right | study |
Scroll parallax speeds and exact easing curves were not measured.
## 6. Effects, and how each is made
- **The film that steps aside.** The full screen film shrinks upward on
  scroll and keeps playing while white page arrives below. One muted video
  in a box whose height follows the scroll. We would make it with prepared
  film.
- **The colon that travels.** Two dots grow beside the loader words, turn
  upright, fly to the top and stretch into the button. It is one pair of
  round elements moved and scaled, not a new one swapped in. We would make
  it with a small script and the client's own logo mark.
- **White, mark, photo.** On a click the page fades to white, the mark
  shows alone for under a second, the next photo rises from below. Layers:
  old page, white sheet, mark, new hero. No 3D.
- **Depth from flat photos.** Small photos at different sizes move at
  different speeds past the headline. Each is a separate image shifted by
  its own share of the scroll. We would use the client's real photographs.
- **Cards that are alive.** A card with two dots swaps between a still and
  a short film of the same building, cross-faded in under a second.
Not seen: 3D models, particles, glow or grain.
## 7. Light, material, colour, type, layout
- Light: all of it is in the pictures: low warm sun, long shadows, clear
  blue sky, warm lamps at dusk. The film is shaded so white words read.
- Material: glass, white stone, timber, pool water, linen, all filmed.
- Colour: page #ffffff, black type; colour comes only from the pictures
  (sea #8eb0d5 sampled from picture 7). One light theme.
- Type: one rounded geometric sans, lower case, one weight. Headlines
  about 45 px, body 15 to 16 px in narrow columns (study, at 1920 wide).
- Layout: margins about 62 px; logo left, button centre, "menu" right;
  very large gaps, one idea to a screen; two cards across, three on lists.
## 8. Pointer, sound, phone, load
- Pointer: the system arrow and hand; hovers add the colon or swap arrows.
- Sound: none heard on the recording and no sound switch seen.
- Phone (sheet 3): the same order in one column, film full screen, one
  card to a row, menu as a full white screen with languages at the foot.
- Load (study): 1.0 MB in 45 requests on desktop, 1.3 MB on phone; about
  60 frames a second. First scene about 3 s after the page answers.
## 9. Take this, go further, not ours
Take this:
- Let real photography lead and keep the page almost empty: the visitor
  believes the building before reading a word about it.
- Turn one shape from the logo into every state: the brand is remembered
  without being shown large.
- Put status and starting price on the card: the buyer sorts out what fits
  alone and trusts the rest.
- Set key facts as four large figures: they are read at a glance.
- Keep "contact us" on top of every screen: the urge to ask lasts seconds.
Go further: take the price off sold-out project pages and let a visitor
filter by budget, so no one falls for a home that is gone.
Not ours:
- A loader that holds the page for about three seconds (B27).
- A smooth, eased scroll that replaces the native one (B26).
- Pure white page background (B8).
- Pale grey filter words and small thin footer text (B11).
