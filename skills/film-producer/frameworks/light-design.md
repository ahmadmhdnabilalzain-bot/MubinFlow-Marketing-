# Light design

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

Read to set the key-to-fill ratio, colour temperature, contrast and
mood of a scene, to plan the light of a filmed shot, and to word light
for a video model. Lens and movement:
[camera-and-lens-language.md](camera-and-lens-language.md). Format and
exposure: [format-and-look.md](format-and-look.md).

Citations [S-p1-5] to [S-p1-8] are listed at the end. Judgement is
marked [judgment].

## Light is chosen from the emotion, then the source

1. Name the emotion of the scene in two words (warm, safe; cold,
   alone; proud, expensive).
2. Pick quality, direction, ratio and colour from the tables below.
3. Name the motivated source in the frame (a window, a lamp, the sun,
   a screen). Light with no source in the world looks flat or fake.
   Done when each scene row has a source, a ratio and a colour.

## Quality, direction, ratio

- Hard light (small source, sun, a bare lamp): crisp shadows; texture,
  tension, heat. Soft light (large source, diffused, overcast): gentle
  shadows; skin, food, trust. A source is soft relative to the subject:
  the closer and larger, the softer. [judgment]
- Direction: front is flat and safe; side (45 to 90 degrees) shows
  shape and texture; back or rim separates a subject from the
  background; top is harsh on faces; under is menace. [judgment]
- Ratio is key to fill. Each stop is a doubling of light. Ratio 2:1
  is one stop (soft, open); 4:1 is two stops; 8:1 is three; 16:1 is
  four. [S-p1-5] Ratio is measured on the face, at the same spot, key
  plus fill against fill alone. [S-p1-5]
  - 2:1: commercial beauty, food, hospitality, a friendly brand.
  - 3:1 to 4:1: a drama, dialogue, a serious or premium tone.
  - 8:1: dramatic, noir leaning, a luxury close-up with one side of
    the face in shadow.
  - 16:1 and over: silhouette or extreme chiaroscuro; one featured
    effect, not a style for a whole film.

## Colour temperature

Measured in kelvin. Film stocks and cameras are balanced to a single
temperature; mixing sources of different temperature shifts colour.
[S-p1-6]

- Tungsten and warm practicals: 3,200 K (film stock "tungsten
  balance" is 3,200 K); domestic bulbs 2,700 K; candle about 1,900 K.
- Daylight: 5,500 to 5,600 K for midday sun; open shade and overcast
  6,500 to 7,500 K, which is cool and blue. [S-p1-6]
- Sodium street light: 2,000 K, an orange cast that no filter fully
  removes.
- Dawn and dusk "golden hour" shifts from 3,500 to 5,000 K; it lasts
  about 30 minutes at the UAE's latitude (computed below), and the light
  is lower and quicker than at higher latitudes. [judgment]

Rule: one colour on the face. Warm or cool on the world around it is
a mood, but a warm lamp against a cool window on one face is a flaw.
Pick a balance, then gel or choose sources to match. [judgment]

Mood by temperature, when the brief does not say:
- Intimate, domestic, hospitality: 2,700 to 3,200 K key.
- Clean, modern, tech, health: 5,000 to 5,600 K key, a cool fill.
- Teal and orange: a warm key (3,200 K) on faces against cool
  surroundings (6,500 K and over); the default of big-screen
  advertising; it flatters skin and separates people from places.

## Exposure, contrast and the skin

- Expose for the main subject's skin; a mid-tone face sits near
  the middle of the waveform. For deeper skin tones add light on the
  face rather than raise the whole frame. [judgment]
- Dynamic range: modern cinema cameras hold about 14 stops;
  a phone about 10 to 12 and clips earlier. A window in shot in a dim
  room is 5 or more stops brighter than the face: add light inside or
  flag the window. [S-p1-5][judgment]
- Contrast of the look is set in the grade; the light sets the
  ratio. Shoot for the highlights, and lift shadows in the grade.

## Scene patterns (each a worked default)

- Interior day, a window: window as key, soft, 5,600 K; fill by a
  white card to keep 3:1; back light a warm lamp for depth.
- Interior night, a lamp: 2,700 K motivated practical, 4:1; a cool
  6,000 K moonlight through the window as a rim.
- Exterior day in the UAE: the sun at midday is top and hard; shoot
  from 6:00 to 9:00 or from 16:00 to 18:00, or use a 4 x 4 m
  diffusion over the subject. Open shade is the cheap fix. [judgment]
- Night exterior, city: practicals and reflections; a wet or watered
  ground doubles the light. A sprinkled road is cheap.
- Product on white (cyclorama): a large soft top key, two white
  cards for edge, a flag to carve the black reflection of metal. For
  glass, back light the edges, not the face. [judgment]
- Desert: low sun, long shadows, a strong rim on sand ridges;
  the sand bounces a warm fill into the shadow. Haze lifts shadows.

## Practical limits of generated light

- A model holds one clear light direction per shot. Two or three key
  directions drift, and the shadows disagree. Plan one source per shot.
- Ratios by number do not work; ratios by words do ("a single soft key
  from the left, deep shadows on the right, no fill").
- Colour temperature by number works weakly; colour by name works:
  "warm tungsten lamp light", "cold overcast daylight".
- Hard moving light (a torch sweep, a strobe) breaks continuity.
- The glow round a lamp ("bloom") and haze are free in a model and
  costly on set; use them for mood, not as a crutch.

## Words a video model obeys

The `generation-specialist` file `frameworks/film-prompt-anatomy.md`
sets where light sits in a prompt. Write:

- Source and direction: "soft window light from the left at 45
  degrees, a white wall bouncing a gentle fill".
- Ratio: "low contrast, even soft light" (2:1); "moderate contrast,
  shadow side one stop under" (3:1); "high contrast, one side of the
  face in deep shadow, no fill" (8:1).
- Colour: "warm tungsten key, cool blue shadows".
- Time and weather: "golden hour, low sun from behind, long shadows,
  light haze".
- Atmosphere: "a thin haze, visible shafts of light through the
  window".
- Lock it across shots: repeat the identical light sentence in every
  prompt of a scene, and reference an earlier frame of the scene
  (`references-and-consistency.md` in `generation-specialist`).

## When the standard move is wrong

- Teal and orange on a modest-dress or heritage brand: the cast can
  flatten fabrics and gold; use a natural, neutral grade.
- Low key for food: shadows kill appetite; keep 2:1 and a warm key.
- Back light for Arabic calligraphy on a wall: glare hides letters;
  graze the surface from 20 degrees so the relief reads.

## What to check first when the light is wrong

1. Two colours on a face: find the second source and gel or kill it.
2. Flat faces: key too frontal; move it 30 to 45 degrees.
3. Skin lost in shadow on a deep skin tone: more light on the face, not a
   brighter room.
4. In a model: shadows disagree; cut to one source and say so.

## The sun over Dubai, computed (run 2026-12-14)

Method: the NOAA general solar-position formulae [S12720] for 25.2 N,
55.27 E, UTC+4, run as a short script on one day a season. Sun height
is the angle above the horizon; the figures are to the nearest degree
and the minute, and are a plan, not a forecast. A site elsewhere in the
UAE shifts the times by minutes; the call sheet takes the day's own
sunrise and sunset from the authority.

Day: noon height, rise, set, height at 10:00 and 16:00, last-light
minutes (sun between 6 degrees and the horizon).

- 15 Jan: 44, 07:06, 17:49, 31, 21, 29 min.
- 20 Mar: 64, 06:25, 18:30, 46, 33, 27 min.
- 21 Jun: 88, 05:29, 19:11, 58, 40, 29 min.
- 22 Sep: 65, 06:07, 18:16, 50, 30, 26 min.
- 21 Dec: 41, 07:00, 17:33, 31, 17, 30 min.

Reading it:

- In June the sun is almost overhead at noon (88 degrees): faces get
  eye-socket shadow and a top-lit look. Shoot before 08:00 or after
  17:00, or flag with diffusion.
- A winter day is the kind one: 41 to 44 degrees at noon, and 10:00 is
  already 31 degrees, a workable side light from 09:30 to 15:00.
- The low warm light (6 degrees to the horizon) lasts about 26 to 30
  minutes, not an hour: plan one set-up and two takes, not a scene.
- A shadow's length is height divided by the tangent of the sun's
  height: at 31 degrees a 1.8 m person casts about 3 m; at 88 degrees,
  about 6 cm.
- Weather (dust, haze) and the call sheet's own times override this
  table; check the authority's sunrise and sunset for the shoot date.

## Traps

- Planning "golden hour" as an hour of light; it is half of that.
- Matching a morning shot to an afternoon one: sun height differs
  and the shadows disagree; shoot a scene in one window.
- Gelling a face for one colour and letting a window add a second.
- Exposing for a bright window and losing the face.

## Choosing

- **A soft window key at 3:1** fits dialogue, premium and service
  briefs. It does not fit food, which wants 2:1 and a warm key.
- **Hard side light at 8:1** fits a luxury close-up or a story of
  weight. It does not fit a friendly or family brand.
- **Winter midday sun** fits an outdoor scene with a fixed date in
  December to February. Summer midday does not fit a face: move the
  call or diffuse.
- **One source per shot in a model** fits every generated shot; two
  sources fit only a filmed or composite shot.

## Sources used in this file

- [S-p1-5] Light ratio and stops: the ASC manual's lighting chapter.
- [S-p1-6] Colour temperature of light sources and film balance:
  Kodak VISION3 technical data (5,500 K daylight, 3,200 K tungsten).
- [S-p1-7] Cinema camera dynamic range figures, ARRI data sheets.
- [S-p1-8] The formulae of optics, as in camera-and-lens-language.
