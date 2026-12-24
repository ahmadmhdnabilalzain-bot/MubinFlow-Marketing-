# Siena Film Foundation
## 1. What it is
The site of a film production and financing house, at siena.film. Sector:
entertainment. For film makers, funders, partners and viewers. At the end
the visitor writes or phones ("Let's talk"). Seen live on desktop and phone
on 23 December 2026; these pictures are from the recordings of that visit,
with the globe and contact page from two stills taken then.
## 2. Why it is the standard
One idea: the site is a reel of film, and cinema shapes every control.
- A shutter of bars opens the name; buttons are cut like cinema tickets.
- One film fills the screen at a time, on curved frames that roll.
- Proof (festival, year, stars, press lines) is printed on the picture.
## 3. The pictures
In the store, listed in `pictures.json`: `siena-film-1-visit.webp`,
`siena-film-2-motion.webp` and `siena-film-3-phone.webp`. A time is seconds
in the recording; stills show 0.0 s.
| No. | Second | Look at |
|-------|------------------|-------------------------------------------|
| 1-2 | 4.4, 12 | shutter bars; name and ticket "Enter" |
| 3-5 | 70.4 to 165.4 | one film per screen, press lines, hint |
| 6 | 178.6 | menu drops from the ticket card |
| 7-8 | 83, 114 | film page turns cream; trailer player |
| 9-10 | 187.2, 218.4 | Work: poster row, then poster mode |
| 11-12 | stills | globe of film stills; red contact page |
| 13-20 | 2.4 to 6 | change: the shutter arrival |
| 21-28 | 68 to 71.8 | change: press Enter, the reel spins in |
| 29-36 | 121.5 to 123.6 | change: title slices and mends |
| 37-42 | phone 0 to 24 | reel, slice, film page, trailer |
## 4. What happens, second by second
- 0 to 2.7 s: black, then flat cream.
- 2.7 to 4.9 s: about thirty black bars widen across the cream; the name
  forms inside them (13-18).
- 4.9 to 5.2 s: name on black; "Film foundation" and "Enter" fade in. It
  waits for a press, as long as the visitor likes.
- Press: logo fades (68 to 68.4), the reel of films spins down in blur
  (68.9 to 69.8) and settles; words and header card arrive by 70.6.
- A small hint card sits low for about 24 s, then slides away.
- The wheel rolls the reel; each frame settles in about 1 s, picture first,
  then title, then header card. Nine films, then round again.
- "Explore" opens the film page: the still, then cream with title on rules,
  trailer, credits, gallery, reviews, the next film.
- Work is a poster row or two rows of dim stills. About holds a turning
  globe of stills. Contact is one red screen.
## 5. Speed of motion
| What moves | Started by | How long | Start and stop | Figure |
|------------------|------------|--------------|------------------|--------|
| Shutter bars | load | about 2.2 s | widen, stop | study |
| Enter to reel | press | about 2.5 s | blur, settle | study |
| Reel to next | wheel | about 1 s | settles | study |
| Title slices | by itself | 2 s each 6 s | slide, mend | study |
| Menu panel | press | about 0.9 s | drops, rows rise | study |
| Menu close | press | about 0.5 s | back up | study |
| Poster mode | press | about 0.8 s | posters shrink | study |
| Page change | link | about 1.3 s | black, fade up | study |
| 404 digits | arrival | about 1 s | flap, stop | study |
| Button fill | hover | 0.3-0.4 s | label rolls | study |
Frame rate measured: 36 on the reel on the first visit, 60 on the last, 60
on phone.
## 6. Effects, and how each is made
- **Shutter arrival.** Thirty tall bars grow sideways until they join; the
  name is the gap that stays cream. We would make it as one short layer
  animation that never holds the page back.
- **Curved reel.** Each film frame is a flat picture or short film on a
  slightly bent plane with rounded corners; scroll moves the strip and it
  settles. We would make it in three.js with real footage as textures.
- **Sliced title.** The heading is cut into horizontal strips that slide
  apart and back, on a timer.
- **Ticket controls.** Buttons and header are cream cards with notched edges
  and a perforation line, the arrow in its own stub.
- **Stills globe.** Dozens of small film stills placed on a sphere that turns
  with scroll; instanced planes in three.js.
- **Split-flap 404.** Three cards roll digits and stop, under a "Director's
  note" line. Also a film-grain layer over the dark ground.
## 7. Light, material, colour, type, layout
- Light: the films' own warm, soft light; shade falls off each frame.
- Material: fine grain, matte; a slight barrel bend at the edges.
- Colour: near black #0a0a0a and cream words; film pages cream #f9f6ee with
  black; contact solid red #ff1000.
- Type: tall flared display for the name; wide heavy grotesque titles (about
  6% of screen height, About headline 9%); spaced small capitals; credits
  and laurels under 1%.
- Layout: facts pinned to the four corners; margin about 1%; ruled lines
  edge to edge behind headings.
## 8. Pointer, sound, phone, load
- Pointer: system arrow; a ring with "scroll" on Work and the reel.
- Sound: no music and no site switch; short sounds with some presses; the
  trailer has its own "Sound on" switch.
- Phone: tall crop, two press columns above, title and table low, solid
  "Explore"; square menu button (37-42).
- Load: first picture about 3 s, "Enter" about 5 s; 7.4 MB desktop, 12.6 MB
  phone, about 45 requests.
## 9. Take this, go further, not ours
Take this:
- Borrow one object from the client's trade and let it shape buttons, header
  and error page: the whole site feels made for them.
- Let one item fill the screen with one action: the eye has nowhere else.
- Print proof on the item itself: trust and product are seen together.
- Change the ground by job: dark to watch, cream to read, red to write.
- Make the error page part of the story.
Go further: open straight into the reel with no gate, and keep every label
large enough to read on a phone.
Not ours:
- A press-to-enter gate before anything shows (B27).
- Tiny credit and table text, and table rows that overlap the rules (B11).
- Sound on presses without a sound control (B30).
- An eased, snapping scroll that takes over the wheel (B26).
