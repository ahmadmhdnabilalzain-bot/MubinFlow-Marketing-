# Large format and objects

Verified: 2026-12-11

## When to use

One artwork that must live at very different sizes and on things, not
only paper: a roadside bulletin, a facade, a vehicle, an aircraft tail,
a uniform, a boarding pass. Print numbers for paper are in `print.md`;
outdoor media and permits are in the out-of-home pack. Outdoor adverts
are advice only (4vi); an outdoor size is drawn inside an identity order.

## The method: size by sight, then check by sum

1. Write the first-sight distance and the speed. Time to read is
   distance / speed. 180 m at 100 km/h (27.8 m/s) is 6.5 s. A bulletin
   viewer has about four to five seconds in practice, so the copy is
   seven words or fewer [S110].
2. Letter height from distance. Sign-industry rule of thumb: 1 inch of
   letter height per 30 feet of legibility distance [S114]. In metric,
   25.4 mm per 9.144 m is 2.78 mm of cap height per metre. This
   is for billboards (about 3 mm); shop, site and vehicle signs take
   25 mm per 3 m.
   - 150 m: 150 x 2.78 = 417 mm.
   - 180 m: 180 x 2.78 = 500 mm, so capitals of about 50 cm.
   - Arabic has finer joins and dots: add 20 per cent, so 600 mm
     (about 60 cm) on the Arabic line [judgment].
   Mixed case reads easier than capitals; capitals need about 15 per
   cent more height [judgment]. The rule is a start, not a table from
   the media owner: ask the media owner for its own legibility
   specification and the production template.
3. Fit the sum to the panel. A 14 x 48 ft bulletin is about 4.27 x
   14.63 m. Two lines (Arabic 0.6 m, English 0.5 m) with a 0.3 m gap
   take 1.4 m, about a third of the height. If it does not fit, cut
   words, never letter height.
4. Contrast: 4.5:1 is the floor for any text; aim 7:1 on a bulletin.
   High contrast helps outdoor recall [S110]. Check the real print
   colours, since a light background in sun loses contrast.
5. One idea, one picture, the brand name once. Doubling the logo
   removes the room for the idea.
6. Look at it small: shrink the art to a thumbnail the way a viewer at
   distance sees it. If the idea is not clear at 1/20 scale, redraw.

## Resolution and vector

Large format uses effective ppi by viewing distance (`print.md`). Type,
logo and flat shapes stay vector so they scale from a 54 mm card to a
7 m fin. Photographs are raster: decide the largest size they are
shown, work out ppi, and rebuild or regenerate the picture at that
size rather than upscale.

## A painted object (tail fin, vehicle, shopfront)

- The paint shop wants vector artwork at a stated scale (for example
  1:10 of a 7.2 m fin is 720 mm), a flat shape for every colour, and a
  spot-colour list: one line per colour with name, the paint system's
  own reference as the paint shop gives it, and where used.
- A screen hex is not a paint. Never give "#C8A27A" as the colour to
  paint. Ask for a physical colour sample (a painted drawdown) viewed in
  daylight and under the hangar light, and the paint shop's sign-off
  on that sample, released by the client's authorised user.
- Curved surfaces stretch artwork: ask for the shop's template with
  panel lines, rivets and doors, and keep type off seams and curves.
- Regulated markings are never designed or claimed. On an aircraft the
  registration marks, the national flag and any required markings
  belong to the operator and the engineer under the authority's rules.
  Mark them as reserved zones on the artwork with the words
  "reserved: operator and engineer", keep art clear of them, and ask
  for their size and position in writing. Do not draw them.

### The painted-object hand-off sheet

One page to the paint shop, from the client's authorised user:

| Item | Entry |
|---|---|
| Object and surface | tail fin, side, left and right, with template |
| Artwork | vector, scale stated (1:10 of 7.2 m is 720 mm) |
| Colours | one row each: name, paint reference, where used |
| Reserved zones | marks "reserved: operator and engineer", size from them |
| Sample | drawdown viewed in daylight and hangar light, signed |
| Release | the client's authorised user, before any paint |

Method: one row per colour, one zone per regulated mark, and the sample
signed before the first coat. Done when no row says "to be confirmed"
without a name against it.

## A hero picture made by an image tool

If a generated picture has a defect (a sixth finger, garbled letters in
the sky), repair or regenerate it (`playbooks/ai-images.md`); never
ship it and never ask the tool to write Arabic. Real text is live text
in the brand faces.

## A small card and a story from the same art

- Boarding-pass header 85 x 54 mm: 3 mm bleed (91 x 60 mm), 5 mm safe
  (live 75 x 44 mm). Arabic at 8 pt or more and Latin at 6.5 pt or
  more at print size, tested with the real strings.
- Story 1080 x 1920 at the network's best upload size. Safe zones from
  `platform-specs` and `packages/delivery-profiles`: top 14 per cent
  (269 px), bottom 35 per cent (672 px), sides 6 per cent (65 px), live
  area about 950 x 979 px. Text floor 40 px on the 1080 canvas, which
  is 13 px at 360 px wide. Look at it at 360 px.

## Worked example (Sahra Air, invented)

Fin 6 m high, roadside panel 12 x 36 ft (3.66 x 10.97 m), first sight
150 m at 80 km/h. Time: 150 / 22.2 = 6.8 s. Cap height: 150 x 2.78 =
417 mm; Arabic 417 x 1.2 = 500 mm. Two lines (0.5 m and 0.42 m, gap
0.25 m) take 1.17 m, a third of 3.66 m. Copy: five words in each
language. Fin: vector at 1:10, three colours listed, drawdown sample
asked, registration and flag zones left empty and labelled.

## Traps and decision rules

- The 1 inch per 30 feet rule comes from a university extension guide
  [S114]; the outdoor-media source gives no letter-height table at
  all, only seven words and four to five seconds [S110]. Treat 2.78
  mm per metre as a floor for a still reader, never a spec; the media
  owner's own table replaces it the day it arrives.
- Decision rule: if the sum does not fit the panel, cut words first,
  then drop a line, then shorten the Arabic by rewording with the
  copywriter; shrinking the letter below the floor is last and needs
  the client told in writing.
- Trap: checking contrast on a screen. Backlit and sunlit panels shift
  it; a pale tint behind white type fails at noon.
- Trap: two logos or two taglines to please two stakeholders. One idea
  per panel; the second goes on the next site.
- Trap: a picture that needs the viewer to read a small caption. Move
  it into the headline or drop it.

## Choosing

- Roadside bulletin or facade: size by distance and speed, seven
  words, floor figure then the media owner's table. Misfit: a
  pedestrian shelter read at 2 m, which allows more words.
- Pedestrian poster or shelter: size from 2 to 3 m; the headline stays
  at 7 words at most. Misfit: a driver's view.
- Painted object: vector at scale, spot list, signed drawdown. Misfit:
  a printed wrap, which is a film job (see sign arithmetic in the
  business-kit pack and "One brand colour for vinyl" in print basics).
- Story or card from the same art: rebuild the layout, do not shrink
  the billboard. Misfit: shrinking, which drops the text under the
  floor.
