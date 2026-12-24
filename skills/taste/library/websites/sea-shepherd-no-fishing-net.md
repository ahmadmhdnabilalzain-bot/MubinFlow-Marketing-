# Sea Shepherd, no-fishing.net

- Link: https://www.no-fishing.net/
- Kind: a one-page campaign: film, live 3D globe, donation scene
- Business and audience: an ocean conservation charity; donors
- Source: the owner's list, which names makemepulse. The studio's own
  case page (makemepulse.com/case-study/no-fishing-net) says it built
  the site
- Seen: 2026-12-23, RTX 4090 then RTX 5090: desktop 1920 CSS px wide,
  tablet, phone 390 wide
- Sector: climate, sustainability and non-profit

Times are from the recording's clock. Store folder
`sea-shepherd-no-fishing-net/`; files named here carry that prefix:
`-desktop.mp4` (A, first walk), `-phone.mp4`, `-return-desktop.mp4`
(B), `-return-phone.mp4` (P), `-return-tablet.mp4`, `-frames.tar`,
`-return-frames.tar`.

## 1. Page list

No page reloads: everything is one canvas with panels over it.

- Entry: globe, one sentence, one button.
- Intro film, with Skip.
- Impact view: globe, a counter, a ring slider.
- Fleet view: the same globe with named ships and cleared sea.
- Ship detail panel (one per ship) and a fleet list.
- "The project" panel (about, with a Play Film button, not pressed).
- Donation scene, then a drawer asking "France" or "Worldwide". We
  stopped there; the next step leaves the site.
- "Share": a blue "Copied to clipboard" bar wipes in at the bottom
  centre (white line, white block, blue, words) and fades after about
  2 s. On phone it is a button under "the project".
- No legal page is linked. A missing address answers 403, blank: no
  not-found page. We then reopened only the home page (it answers 200).

## 2. Arrival

B, seconds after navigation: flat charcoal to +1.5; globe fades up
+1.5 to 2.5; logo +2.0; address +2.7; headline (four centred lines)
+3.0 to 3.7. Under the address a small crossed emblem turns from an X
to lie flat (recording clock 4.9 to 5.3). Below the headline a thin
rule with a trident at its tip draws left to right (4.9 to 5.6) and
fades (5.9); then at +4.4 a short line opens into a white block (+4.6)
and blue wipes up through it (+4.9 to 5.1). The button arrives last.
No gate and no number. The browser reports first picture 0.7 s, so the
five seconds are choreography.

Their choice, not ours: a gate that must be passed before the page. Ours has no
entry gate.

Their choice, not ours: an opening or loader that makes the visitor wait. Ours
is short, skippable and holds nothing back (4jg).

## 3. Shot list

There is no scroll: the page is the height of the screen. Chapters are
reached by clicking.

**Entry (A 11 to 69, B 4 to 70).** A globe about 1.4 screen heights
across, cut off by the right and bottom edges, South East Asia facing.
It does not move at all: two frames 20 s apart are identical, and
pointer, drag and wheel change nothing. Text column on the left third.

**Film (A 69.7 to 84.2, 14.5 s).** Pre-made footage with a small white
Skip button. Four shots, cut hard:

1. 69.9 to 72.8: low over a dark sea under storm cloud; the camera
   moves forward; the sea lights up from the horizon.
2. 72.9 to 77.0: straight down on moving swell, foam like a web.
3. 77.1 to 80.5: back at wave height; a fishing net shows through the
   water and rises with it.
4. 80.6 to 84.1: straight down, net fills the frame, navy on black.

The order is the argument: the sea, then what is in the sea. It goes
to black, Skip fades (85.8 to 86.3).

**Impact view (A 86.3 on).** Ships appear first on black (86.7), the
globe lights around them (to 87.5) while growing from small to about
half the screen height; a rule draws left of it (87.3 to 87.9); the
number and the side note fade in (88.0 to 88.2); a dashed ring draws
round the globe (88.6 to 89.0); its handle grows from a dot (89.2 to
89.7). About 3.5 s, one thing at a time. The globe then turns by
itself, slowly.

**Fleet view (B 148 on).** Dragging the handle to the far end of the
ring turns the background a shade lighter, wiping across with the
drag; patches of clear, lighter water open round each ship in the net.
The counter shrinks into the top left, the ring goes, "Take action"
(bottom left) and "Browse fleet" (right) arrive. Wheel zooms the globe;
drag turns it. Ship names are set large beside each ship.

**Donation scene (B 298 on).** Close 3D view: one ship in a round
patch of clear water on a sea covered in net, seen from above at about
45 degrees. Gulls fly through. The net heaves slowly.

## 4. Models and scenes

- Five model files, all tiny: ship 15 KB, hotspots 6, globe 4, sea 4,
  ring 3 (about 32 KB together).
- Globe: land stands up from the sea as a low relief with sharp ridged
  coasts, far more than true scale. Three 2K maps (colour, normal,
  gloss), 2.7 MB each, carry the detail. The sea carries a net texture
  in fine pale lines.
- Ships: a few hundred faces by eye, camouflage paint, lettering on
  the hull, a black flag with the emblem.
- Gulls: flat white birds, flapping. Cleared water: a soft-edged
  blob, lighter than the net, with darker moving shadows inside.

## 5. Materials, light, effects

- Globe: matte, soft cool light from the upper left; upper limb pale
  blue, lower right falls to indigo. No glow round it.
- Grain over the charcoal and the globe views.
- Donation scene: one soft key from the front left; the ship casts a
  soft shadow down and right; the water is flat lit, no reflections.
- Fleet view: a pale ring halo swells inside one ship's clear patch
  every 5 s (B 153, 158, 163).
- Film: heavy blue grade; only the last two shots show net.
- Not seen: light shafts, bloom, depth of field, particles.

## 6. Colour and theme

Read off the frames:

| use | value |
| --- | --- |
| ground, entry and impact | #111111 to #131313 |
| ground, fleet view | #1f1d25 |
| netted sea on the globe | #262749 to #36376b |
| land | #577fac to #618bbd |
| cleared water, donation scene | #7f90fc |
| action blue | #4456d6 |
| panels | white with near-black type |

One rule runs through: blue gets lighter where the sea is cleaned.
Dark for the problem, white paper for reading. No light or dark switch.

## 7. Type

- Headlines, numbers, ship names and round buttons: a flared,
  calligraphic display serif with unusual joined shapes (the "f", "h",
  "k"). Family name: see Unseen.
- Labels and body: a geometric sans in the manner of Poppins.
- Sizes measured on letters, CSS px, approximate: headline 35 on a 35
  line, centred, four lines; counter number 64; counter label 13 in
  capitals; ship title in the panel 95; body 14 on a 24 line.
- Words enter by fading, whole block at once; numbers rise a few
  pixels as they fade in.

## 8. Layout

Entry: left third holds logo, address, emblem, headline and button on
one centred axis; the globe takes the rest and bleeds off two edges.
Impact: number, globe, instruction in thirds, much empty dark. Fleet:
globe centred, controls in corners. Ship panel: right half white; the
title runs from the text column across the photograph; facts, then two
text columns at the bottom with a wide empty middle.

## 9. Menu and moving about

- No desktop menu: logo, "the project", "share" stacked top left.
- "The project": a white half sheet from the left (0.6 s), then logo,
  large wordmark, photograph, copy, blue close disc, a black "Play
  Film" disc, a rule and a blue "Take action" box in turn (2.5 s in
  all). The globe stays live to the right. "Play Film" hovers as the
  other discs do.
- Panels close with a round cross, which turns black under the pointer;
  the contents fade and the sheet slides out to the right (about
  0.9 s). The donation scene has "Back".
- Browse fleet: the round button fills blue from the pointer; on the
  press, white cards (photograph right, name left) slide in one by one
  from the right, the middle one first (about 1.3 s), and scroll with
  the wheel in a loop. Nine ships seen. Left alone, the list fades out
  (0.5 s) and the button returns. The pointer becomes a blue disc with the
  emblem over the
  list. Hovering a card shifts it left about 30 px, widens it with
  region and two lines of text, and turns the globe to that ship while
  other names fade.
- Phone: "=" top right opens "the project" with a foot bar ("Official
  site", "Share"). No footer or language switch.

## 10. Page changes

| change | what happens | seconds |
| --- | --- | --- |
| entry to film | button block fades, screen to black, sea up | 0.9 |
| film to globe | black, then ships, globe, words in turn | 3.5 |
| ship panel opens | white sheet slides in from the right | 1.1 |
| its contents | title, photo, facts, text, a rule | to 2.4 |
| fleet to donation | fade to black, fade to the 3D scene | 1.5 |
| donation controls | camera pulls back; title, Back, slider, button | 4 |
| Donate, drawer | white band rises, sea dims; two black discs | 1.3 |
| drawer closes | band slides down | 0.6 |
| Back to globe | to charcoal, globe up, round buttons pop in | 2.6 |

The globe stays behind every panel, dimmed and moved left, so the
visitor never loses the place.

## 11. Buttons, links, cursor

| element | at rest | hover | press or done |
| --- | --- | --- | --- |
| Take action, entry | blue box, white caps | white disc grows | |
| | | from the pointer to | box fades with |
| | | fill it, 0.35 s; | page, 0.55 s |
| | | words turn dark | |
| Take action, round | blue disc | grows, turns white | to donation |
| Donate | blue disc | grows, turns white, | drawer rises |
| | | word underlined | |
| drawer and Back crosses | blue or white disc | the other colour | closes |
| Skip | white box | | |
| ring handle | dot on the dashed ring | grows by itself to a | drag along the |
| | | disc with an arrow | ring |
| slider knob | white disc, trident | hand cursor | bubble with |
| | or two arrows | | the sum |
| fleet card | white card | shifts and widens | opens panel |

Cursor: system arrow; a hand on links; an open hand over the globe and
the slider. Text on the entry screen can be selected by dragging,
which looks like a fault.

## 12. Play

- Drag the handle along the ring: a dim panel follows from the left;
  let go early and the handle springs back (about 0.6 s); taken to the
  end it changes impact view to fleet view and the camera moves in
  (about 1.4 s).
- Drag the globe to turn it, wheel to zoom (fleet view).
- Click a ship or a card for its history.
- Donation slider with seven stops: 5, 10, 20, 50, 100, 500 dollars
  and "More". The clear patch grows with each stop, from about a
  quarter of the screen to most of it, more gulls arrive and the camera
  pulls back over about 1 s a stop. Dragging back shrinks it. Gulls
  cross close to the camera. This is the best idea on the
  site: the money buys clean sea, in front of the donor's eyes.

## 13. Pictures and film

One film (sea and net), 14.5 s. Real photographs only in panels: each
ship at sea in daylight, cropped tight, one per panel.

## 14. Sound

One sound bed, under the film only (A 68.1 to 84.1; B 77.8 to 93.8;
P 17.4 to 33.5). Globe, fleet, panels and donation scene are silent; no
sound switch was seen. Read from the drawn spectrum, not heard: broad,
low-heavy noise, as of weather or water.

Their choice, not ours: sound that begins without a press on a sound control.
Ours plays only when one is pressed.

## 15. Words

- Entry: one sentence of about twenty words: a threat, then what is
  lost if nothing is done. Then two words on the button.
- Impact: six figures, one at a time, each about 4.1 s (out 0.3 s,
  empty 0.3 s, in 0.2 s): euros of fish wasted; seabirds caught this
  year; weight of dead fish thrown back; dolphins killed this year;
  length of net set today; vaquitas left (19). Big to small: from
  money and millions down to nineteen animals.
- Side note: an instruction to swipe, naming what will be found.
- Donation: "your donation matters", one line of purpose.

## 16. How it sells

- The action is on the first screen and on every later view as a fixed
  round button; from the fleet view it is one click to the amounts.
- Proof: figures, then a named fleet with ages, sizes and past
  campaigns.
- Ask: choose an amount by dragging, press Donate, pick France or
  Worldwide, leave the site. No form is on the site itself.
- Weak: nothing says what a given sum pays for.

## 17. Phone

- Entry: globe in the top half, words and button below, still; the
  same order of arrival as desktop, about 6 s to the button.
- Film: the same four shots cropped tall; Skip low in the middle.
- Impact: number, globe, instruction stacked. The handle swaps its
  arrow for the trident while held; the lighter ground follows it.
- Fleet: counter top left, "=" top right, "Take action" and "Browse
  fleet" side by side at the foot. All six figures run here too.
- Panels: full-screen white sheets from the right (0.6 s), photograph
  on top, then logo or name, then text; they scroll. The project sheet
  has a blue foot bar: "Official site", "Share". No legal link and no
  language switch.
- Donation: title band on top, scene, slider, Donate disc. Holding the
  knob shrinks it to a trident disc with the sum in a bubble above.
  At 500 dollars the clear patch spans the screen and a gull flies
  close past. Only hover effects are lost.
- Tablet (1024 by 1366), from a 23 s recording: the entry arrives in
  the same order; the globe fills the screen, words centred and low.
  It then stands still.

## 18. Speed

- First picture 0.7 s desktop, 0.4 s phone; network quiet 1.0 s.
- 63 requests, 14.1 MB, of which 12.3 MB is fetched data.
- 60 frames a second on desktop, phone and tablet at rest (RTX 5090,
  the meter).
- Donation scene, counted on the recordings: 600 different frames in
  10 s on desktop (at three moments) and 480 in 8 s on phone (at two),
  so 60 a second. The same count on the still entry gives 22 in 600.

## 19. The owner's words

- "Underwater volumetric lighting": dark yes; no underwater view and no
  light shafts seen.
- "Cloth-physics mesh": by eye on the sheets the mesh is drawn on the
  water and rises and falls with it; no thread folds or drapes on its
  own, so no cloth behaviour shows.
- "Spatial audio": the globe, fleet and donation views are silent, so
  no sound follows any object. The one bed is the film's: stereo (the
  two channels differ), fixed to the film.

## 20. Why it feels expensive

1. One image says the cause: a world wrapped in net.
2. Things arrive one at a time, in an order, each in under a second.
3. The colour rule: clearing the sea makes it lighter.
4. The donation slider changes the world, not only a number.
5. A display face with character, used large, with much empty room.

A cheaper version: a photo banner, six numbers at once in boxes, and a
donation form with amount buttons.

## 21. For our agents

Principles:

- Find the one object that shows the problem. Put the action beside
  it on the first screen.
- Show figures one at a time, large, and end on the smallest.
- Let the visitor's choice change the scene: the price slider shows
  what each step buys. Fits donations, packages, areas to be served.
- Keep the scene behind panels so the place is never lost.
- Make the problem state dark and the solved state light.

A small client (a beach clean group): one object (their stretch of coast), one
number at a time, one button; a slider where each sum clears more sand. Depth
is their own footage or a sequence rendered from a model (5bb); we sell no
shoots.

Recipe: a relief globe with a tiling problem texture; soft masks to
clear it; small models (boat, birds); a slider mapped to mask size,
camera distance and birds; a short film; timed fades; a phone layout.
The client supplies sourced figures, own photographs and donation
routes. No scene here is to be copied.

## Second look

23 December 2026, by a second reader, from the stored recordings, ten
pictures a second: desktop 207 of 207 sheets, phone 53 of 53 sheets,
tablet 5 of 5 sheets (each count includes the sound picture).

Added or corrected: points 2, 9 to 12, 17, 18 and 19 (arrival, menu,
timings, "Share", "the project", the phone walk, donation frame rate)
and the studio credit.

A return visit was started and stopped before any page was drawn: the
site's robots address now answers 403, which our rule counts as a
refusal of automated visitors. The site is left alone.

Unseen: (each because of that refusal, unless said)

- Play Film in "the project": its button was hovered, never pressed.
- "Browse fleet" and the back button on the phone.
- The tablet beyond the entry.
- The name of the display type family (the label face looks like
  Poppins).
- What follows "France" or "Worldwide": another address, and it asks for
  money.
