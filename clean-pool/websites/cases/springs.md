# Springs
## 1. What it is
https://springs.estate/ is the sales site of a tower of premium flats beside
a park, for buyers who return several times before deciding. The studio was
Vide Infra. At the end the visitor sends a request for one flat, or saves or
shares it. NOT SEEN LIVE: the site bars automated visitors. This stands on
the studio's six short films and case stills, so timings show how a thing
moves, not how fast the live site runs.
## 2. Why it is the standard
One idea, water and renewal, runs from the name to the way pages change.
- Pictures change by being swept or rippled, never by a blank screen.
- One serif, one green and cream palette, on photos, maps and floor plans.
- One huge word to a screen, with a small line beside it.
## 3. The pictures
In the store, listed in `pictures.json`: `springs-1-visit.webp`,
`springs-2-motion.webp`, `springs-3-phone.webp`. Films are numbered 1 to 6;
times are seconds in that film. Stills show 0.0 s.
| No. | Source, second | Look at |
|-------|---------------------|---------------------------------------|
| 1-2 | film 1, 0.2 and 4 | split arrival, then the home grid |
| 3 | film 2, 2 | portrait and the word "Wellness" |
| 4-5 | film 3, 0.4 and 8.8 | render with "Design", then cream page |
| 6-7 | film 4, 0.8 and 2.8 | blossom title, then the flats picture |
| 8 | film 5, 3.6 | entrance render after the water change |
| 9 | film 6, 5.6 | the map with travel times |
| 10-12 | stills | floor finder, filtered list, one flat |
| 13-20 | film 1, 0.1 to 3.2 | change: the two half wipes |
| 21-28 | film 5, 0.8 to 3 | change: water bands |
| 29-36 | film 4, 1.5 to 5.4 | change: hard edge wipes |
| 37-40 | phone stills | titles, filters, plan, gallery, news |
## 4. What happens, second by second
Arrival (film 1; no loading count is shown):
- 0 s: two photos side by side, forest path and water, the name across.
- 0.1 to 1.4 s: the right half is wiped downward by a wet leaf, the left
  half upward by a woman's eye.
- 1.65 to 3 s: a second opposite pair uncovers the home screen.
- 2.2 to 2.6 s: "Splendor of Renewal" rises line by line from hiding.
Chapters, scrolling:
1. Home: tilted photo tiles drift down and left without stopping.
2. Wellness: a face with closed eyes before blurred leaves that stir.
3. Design: a cream field rises over the tower; two renders travel in
   opposite directions past one sentence; body text writes line by line.
4. Residences: blossom, then flats, townhouses and penthouses full screen.
5. Concept: a sentence over leaves turns through water into the entrance.
6. Map: it zooms out in steps as you scroll; then the finder, list, flat.
## 5. Speed of motion
Film timings from the studio's edit, checked against the films.
| What moves | Started by | How long | Start and stop | Figure |
|------------|------------|----------|----------------|--------|
| First half wipes | arrival | about 1.3 s | long slow end | timed |
| Second wipe pair | by itself | about 1.35 s | long slow end | timed |
| Headline rise | by itself | about 0.4 s | from a hidden line | study |
| Photo grid drift | by itself | 2/5 width in 7 s | even | study |
| Text lines | scroll | 0.35 s a line | rise from below | study |
| Water change | scroll or click | about 1.2 s | swells, calms | study |
| Edge wipe | by itself | 0.6 to 1.7 s | fast, then slow | study |
| Map zoom | scroll | about 1 s | pins fade 0.2/0.6 s | study |
| Pointer ripple | pointer | settles 0.5 s | follows pointer | study |
Frame rate, load time and hand-to-screen delay: not measured.
## 6. Effects, and how each is made
- **Opposite wipes.** Each half of the screen is covered by a new photo,
  one from above and one from below, with a long slow finish. Two pictures
  under two masks moving in opposite directions. We would use real photos.
- **Water change.** The old words fade and rise; upright wavy bands bend
  both pictures, strongest at about 1.8 s; the new one comes through and the
  waves die out. A wave pattern bends the image while one mixes into the
  next. We would make it with a prepared water plate or a three.js filter
  on two real pictures.
- **Ripple under the hand.** Dragging smears the leaves into small swirls
  behind the pointer; face and words stay sharp. Only the background layer
  is bent. We would make it with a three.js filter on that layer alone.
- **Sliding edge.** A hard vertical edge sweeps in from the right and lays
  bare a new room that does not move. A card names it and a line fills.
- **A map in the brand.** A flat drawn map of river, parks and roads in the
  site colours; the view steps out and pins fade in by travel time.
Not known: whether any scene is live 3D. The films cannot show it.
## 7. Light, material, colour, type, layout
- Light: warm low sun in renders, soft side light on faces, dark grounds.
- Material: glass, wood, stone, metal ribbon, wet leaves, water.
- Colour: cream #f4e4ca, dark green #152721, near black green #01120e to
  teal #005863 to leaf #235026. Screens alternate dark and cream.
- Type: light high-contrast serif for headlines, small grotesque for body,
  tiny spaced capitals in the header. On a 1000 px wide screen the big word
  is about 98 px high, three fifths of the width; capitals about 7 px.
- Layout: menu and "residences" left, emblem centre, contact and heart
  right over a hairline; a huge word against one side; a wide empty field.
## 8. Pointer, sound, phone, load
- Pointer: the plain arrow; drag ripples the leaves. Hovers not seen.
- Sound: unknown; the films carry no sound track.
- Phone (sheet 3): one column, header with name, "residences", phone icon
  and menu; large serif titles; filters then plan cards. No phone motion.
- Load: unknown.
## 9. Take this, go further, not ours
Take this:
- Take one idea from the name or place and let colour, pictures, pointer and
  change obey it: the visitor remembers one feeling, not ten pages.
- Change two halves in opposite directions: the eye always has a picture.
- Give two ways into the stock, looking at floors or filtering facts: lookers
  and list-makers each find their way.
- Give every flat its own page with plan, price, PDF, heart and share: a
  family can decide together.
- Draw the map in your own colours and reveal the near places first: the
  reader feels the neighbourhood before the distances.
Go further: keep header and card text large enough to read on a phone, and
show the time a flat was last marked as free.
Not ours:
- Header capitals about 7 px high (B11).
- Outline pill buttons as controls (B4).
- An opening of about three seconds before the headline is there (B27).
- Mood lines such as "Splendor of Renewal" instead of plain facts (B33).
