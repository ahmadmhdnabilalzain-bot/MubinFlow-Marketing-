# Al Fanar
## 1. What it is
https://www.alfanarrestaurant.com/ is the site of an Emirati restaurant with
five branches in Dubai, Abu Dhabi and Al Ain, for families and visitors. At
the end the visitor should book a table or open a branch's menu. Seen live and
recorded on 24 December 2026, in English and in Arabic (/ar).
## 2. Why it is the standard
One idea: the meal is a way back into the UAE of the 1960s.
- A real door from a branch swings open under the scroll, and years count back.
- Old photographs, then the same kind of room today, in colour and lit.
- The menu, the branches and the booking are real and easy to use.
## 3. The pictures
In the store, listed in `pictures.json`: `al-fanar-1-visit.webp`,
`al-fanar-2-motion.webp`, `al-fanar-3-arabic.webp`, `al-fanar-4-phone.webp`,
`al-fanar-5-menu.webp`. Each picture shows its number and second.
| No. | Recording, second | Look at |
|-----|-------------------|---------|
| 1-3 | en, 2 to 12 | loader, greeting and headline, the name's story |
| 4-6 | en, 30 to 47 | the door part open; two dated photographs |
| 7-9 | en, 64 to 77 | courtyard lit; photo cards; guide listing |
| 10-12 | en, 82 to 107 | dishes, branches, booking panel |
| 13-18 | en, 24 to 37 | change: the door opens and the years fall |
| 19-24 | en, 59 to 66 | change: grey room, lamps light, colour |
| 25, 26 | pair, 7, 6 | opening: English, then Arabic (same below) |
| 27, 28 | pair, 20, 17 | the 1960s chapter |
| 29, 30 | pair, 28, 28 | the door |
| 31, 32 | pair, 72, 70 | photo cards, order reversed |
| 33, 34 | pair, 85, 85 | the two houses |
| 35, 36 | pair, 92, 91 | branches |
| 37, 38 | pair, 111, 108 | the last call |
| 39-44 | phone, 1.5 to 62 | hero, door, courtyard, a branch card |
| 45-47 | menu, 2 to 22 | branch switch, category line, dish cards |
| 48-50 | branches, 4 to 13 | filters, branch cards, open or closed |
## 4. What happens, second by second
1. A dark screen: the gold mark, a dotted line drawing under it (about 3 s).
2. A dish fills the screen. An Arabic greeting draws itself, the headline
   rises, two award seals pop in. Near second 8 the picture changes to a
   branch courtyard, labelled, with a pause button.
3. "Named for the lantern": short story, three photographs of real corners.
4. Cream page: the 1960s, told in four lines and three points.
5. A closed blue door and "2026". Scrolling opens it; the year runs back to
   1960; a souq photograph grows until it fills the screen.
6. Two more old places with their year of photography.
7. A grey courtyard; its lamps light; colour returns. "The lantern is still
   lit."
8. Old photographs as cards to drag, then a guide listing, dish cards, a
   ribbon of dish names in both scripts, two "houses", five branches with
   open or closed, catering prices, guest reviews, booking, a last call.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| Loader line | by itself | about 3 s | then cuts | recording |
| Headline rise | arrival | 1.1 s | fast, long soft end | page CSS |
| Line under a title | arrival | 1 s | same curve | page CSS |
| Block reveals | scroll | 0.9 s | same curve | page CSS |
| Door and years | scroll | about 1300 px | follows the hand | recording |
| Grey to colour | scroll | about 2 screens | follows | estimate |
| Link underline | pointer | 0.35 s | soft end | page CSS |
| Dish ribbon | by itself | 46 s a loop | even | page CSS |
| Button sheen | by itself | 8 s a loop | even | page CSS |
The soft curve is cubic-bezier(.2,.7,.2,1) throughout.
## 6. Effects, and how each is made
- **The door.** A held screen. Two door leaves, cut from a real photograph of
  the door, turn apart with the scroll over an old photograph behind.
- **Years falling.** A large number beside the door tied to the same scroll
  value, 2026 down to 1960. It tells the visitor what the door does.
- **The lamps come on.** One room in two grades: grey first, then warm light on
  the lamps, then full colour. Prepared pictures of one frame, faded in turn.
- **A film of places.** Old photographs follow each other full screen, each
  with its place and year in the corner.
- **Cards to drag.** Prints with white borders, slightly turned, in one row;
  the pointer shows a grabbing hand.
- **Menu as a tool.** One page per branch: search, a category line that stays
  and follows, cards with photograph, price and a plus that adds to a list.
## 7. Light, material, colour, type, layout
- Light: warm lamp light in rooms; dishes lit evenly, each on a similar plate
  on a plain dark or stone ground.
- Material: carved wood, palm roof, cloth, copper; all from photographs.
- Colour: near black #15110d, cream #f6f1e6, sand gold #cdbf80.
- Type: a Caslon face for headings (90 px on a 100 px line, then 54 and 28),
  Albert Sans for text (19 px on 31); small gold capitals, widely spaced.
- Layout: dark and cream chapters take turns; text column about 1,300 px wide
  on 1440; photographs often edge to edge.
### Arabic beside English (pictures 25-38)
- Mirrored: the whole page reads right to left; mark, menu, Book button, seals,
  text columns, card order, branch rows, footer columns.
- Not mirrored: photographs (rightly), numerals, and the large captions on the
  door and old photographs, which stay at the left.
- Written anew, in spoken Gulf Arabic, not word for word (no native check):
| English | Arabic |
|---------|--------|
| A journey into the heart of Emirati cuisine | طعم الإمارات على أصوله |
| Named for the lantern | ليش الفنر؟ |
| Step back into the UAE of the 1960s | يوم كانت الحياة على الخور |
| Find your nearest Al Fanar | وين ما كنتم، الفنر قريب |
| In our guests' own words | شو قالوا عن الفنر |
| Your table is waiting | البيت بيتكم، حيّاكم |
| Catering (menu word) | العزايم |
- Type: one Arabic face for headings and text, same sizes, taller lines
  (heading 90 on 112 against 100; 54 on 73 against 61); text 19 on 26. No
  letter spacing. The English page keeps its Arabic greeting as ornament.
## 8. Pointer, sound, phone, load
- Pointer: system pointer; grab hand on cards; zoom sign on gallery pictures.
- Sound: none; the one video is silent and loops.
- Phone (sheet 4): same order in one column; the year drops to a cream band
  under the door; a bar holds the language switch and Reserve.
- Load: first paint 1.6 s desktop, 0.6 s phone on our link; about 7 MB.
## 9. Take this, go further, not ours
Take this:
- Open with the place's own door, object or habit: it is nobody else's.
- Tie a number to the scroll: the reader knows what their hand is doing.
- Put the year on an old photograph: a date makes it evidence.
- Show open or closed, parking and phone on each branch: it saves the call.
- Write the second language again, in the way guests speak.
Go further: draw the branches on a map; today there are only direction links.
Mirror the captions in Arabic.
Not ours:
- A headline on a darkened photograph (C1).
- Seals and a box of counted numbers on the first screen (C4, C5).
- The same rise on nearly every block (C72).
- A dark loading screen before anything of the business is seen (C7).
