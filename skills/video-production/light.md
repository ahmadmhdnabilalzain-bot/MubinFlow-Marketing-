# Cinematography: light

Read when writing or judging the light of a shot: the time of day, the
window and the lamp named in a generation prompt, and the light in a
file the client supplies. The agent writes the light plan into the
prompt. Framing is in [framing-composition.md](framing-composition.md).

Verified: 2026-12-06

Craft here is judgement, tagged [judgment]; the lighting-ratio
definition comes from a photography training article [S34].

## The four properties of light, in plain terms

1. **Quality: hard or soft.** Hard light comes from a small source
   (the midday sun, a bare bulb, a phone torch) and gives sharp
   shadows and bright highlights. Soft light comes from a large
   source (a window with a sheer curtain, an overcast sky, a bounced
   wall) and gives gentle shadows. A large soft source gives muted
   highlights and gradual tone changes [S34]. A source is "large"
   relative to the subject, so move it closer to make it softer.
   Default for
   skin, food and most products: soft. Default for metal, cut glass
   and textured stone: a hard edge on a soft base, so they sparkle.
   [judgment]
2. **Direction.** Front (flat, safe, hides texture), side (shape and
   texture, drama), back (a glowing edge, depth; needs fill or the
   face goes dark), top (hard under eyes; avoid for faces). For a
   face, put the main light 30 to 45 degrees to one side and slightly
   above the eyes. [judgment]
3. **Ratio.** Key to fill ratio compares the brightness of the main
   light to the fill that lifts the shadows. 1:2 means the key is
   twice the fill, moderate contrast; 1:4 is very contrasty [S34].
   For a friendly brand video use about 1:2; for a serious or luxury
   look use 1:4 or more. [judgment]
4. **Colour.** Warm light (a bulb, sunset) is about 3,000 K; daylight
   about 5,500 K; open shade and overcast cooler. [judgment] The
   rule: one colour per frame. Never mix a warm lamp with a cool
   window on a face (see mixed light).

## Three-point light and the small-business version

Three-point: key (the main light), fill (opens the shadow side, a
bounce or a weaker lamp opposite the key), back or hair light
(separates the head from the background). [judgment]

Small-business versions to describe in a prompt, each with a done-when:

1. **A window and a reflector.** The subject faces the window at 45
   degrees, a sheer curtain softens direct sun, a white board lifts the
   dark side. Done when the shadow side of the face still shows an eye.
2. **A window and one lamp.** The window is the key; one daylight lamp
   behind the subject at the side is the hair light. Done when there is
   only one colour of light on the face.
3. **One lamp, bounced.** A daylight LED panel aimed at a white wall or
   ceiling, not at the person. Done when the shadows have no hard edge.
4. **One lamp and a reflector, in a room with no window** (a shop after
   hours, a clinic): lamp 45 degrees to the side and above, board on the
   other side.

Rules: no overhead room light on a face; no phone torch on a face; no
light that is not part of the plan. [judgment]

## Exposure for the skin tones of the region

The people on screen range from very fair to very deep, often in the
same shot. [judgment]

- Set exposure for the skin of the main subject, not for the room: the
  prompt asks for skin at a natural mid-tone. Done when the face is
  neither a bright patch nor a dark mask.
- Deep skin tones need more light on the face, not a brighter
  background; ask for a reflector on the shadow side, not a
  background so bright that it clips.
- White clothing (kandura, white shirt) clips first: if the face is
  right and the clothing is a flat white with no folds, ask for
  folds in the cloth and light on the face, or lower the highlights in
  the edit; glare off white cloth in midday sun is the usual cause, so
  set the scene in shade. [judgment] Black clothing
  (abaya, black suit) loses all detail: add a rim light or a lighter
  background.
- Lighter and darker skin in one frame: expose for the darker face,
  protect the lighter one with a flag or a step back from the key,
  and use a white card for the darker. Do not light both equally by
  one lamp placed centrally; place the key nearer the darker face.
  [judgment]
- Keep the light on the face the same across cuts. A person who is
  warm in shot one and green in shot two needs a colour correction in
  the edit, or a regenerated shot.
- Gold, cream and tan wall colours reflect and tint skin; frame
  against a neutral wall or move the subject a metre away.
- The colour pass is in the edit: the `video-editing` pack. Say in
  the notes if a shot is warm on purpose.

## Mixed light

Sources with different colours in one frame (a window, a warm lamp,
cool LED strips, a phone screen) give a face with two colours.

- Detect: look at the shadow side of the face in a generated still, or read
  the watching note for a film; if one side
  is orange and the other blue, there are two colours. [judgment]
- Fix in order: name one source colour in the prompt and regenerate;
  for a client's file, correct it in the edit or ask for another file.
- Leave a deliberate warm practical in the background (a lamp in the
  shot) if the face is lit by one colour. Warm accents in a cool room
  say "evening, cosy"; use for cafes and hospitality.
- Mixed light in an ad is not fixed in the edit alone: regenerate, or ask the
  client for another file.

## Reflective products and glass

Reflective products show whatever is in front of them.

- Light with a large soft source and use black or white cards to
  control what the product reflects. A large white sheet in front
  gives a clean white sheen; a black card gives a dark edge that
  defines the shape. [judgment]
- Bottles and glass: light from behind and the side through a
  diffuser, so the edges glow; add a dark card on the sides to draw
  the outline.
- Watch the self-reflection: the camera person, the phone, a window
  appears in chrome, a screen or a shiny box. Regenerate at
  another angle, or cut around it.
- Metal and jewellery: a small bright source for sparkle plus a big
  soft source for the body; ask for an angle that shows no camera
  reflection.
- Dark glossy surfaces show dust and fingerprints; ask for clean ones.
- Screens (phones, laptops): ask for a low room light and a bright
  screen. Use the client's screen recording for the screen content; do
  not generate it.

## Night, interiors and the UAE's light

- Summer midday sun in the UAE is hard and high and burns skin
  tones and kit (in winter it stays under 45 degrees,
  light-numbers.md); in summer set outdoor scenes in the first and
  last two hours of daylight ([preproduction.md](preproduction.md)).
  Outside those hours, set them in shade (a building side, an arcade)
  with the sky as a giant softbox, and keep the subject out of dappled
  sun.
- Dust or haze, common in the UAE, diffuses light and flattens the
  sky; expect a pale sky and write a note for the edit (contrast and
  sky are the `video-editing` pack's colour files). Midday heat haze
  over tarmac or sand shimmers a long lens; keep shots short and
  wide, or set the scene early. [judgment]
- Golden hour suits the hero shot; name it in that shot's prompt.
- Glass buildings and white marble reflect hard light; the light in a
  mall or hotel lobby is mixed (daylight from the atrium plus warm
  spots). Set the scene near the atrium glass in the morning, with
  no warm spots.
- Interiors at night or in a villa: no ceiling downlights (they cast
  eye-socket shadows), lamps at head height, one colour only.
- Night exteriors: the city is bright; put a practical light on the
  face (a shop window, a lantern, a street light), expose for the face
  and ask for slow movement.
- LED screens, signs and lights can flicker on video: if the watching
  note reports rolling bars, regenerate the shot or ask the client for
  another file.

## What to ask a client for

A message the agent can send (for the client to release, LEDGER 4a):

1. "Please send the video or photo files you already hold of this
   subject, as original files."
2. "Where you have several, send those with the face or product clearly
   lit, with no bright window behind and one colour of light."

Done when a file shows the face with an eye visible on both sides, no
shadow bars and one colour of light (the watching note for a film);
otherwise generate the shot.

## Failure modes and what to check first

- Dark face, bright window: the subject is backlit; regenerate with
  the window to one side, or ask for another file.
- Face shiny: hard light or heat; ask for softer light and matt skin.
- Raccoon eyes: light is overhead; lower it to eye level.
- Orange face: tungsten bulbs; ask for daylight or correct the white
  balance.
- Green or blue cast under cheap LED or fluorescent: correct the white
  balance in the edit, or regenerate.
- Flicker bands: regenerate, or ask for another file.
- First check when footage looks bad: how many colours of light on
  the face, then where the main light sits.

## More tools a senior reaches for

- Motivated light: every light in the frame appears to come from
  something in it (a window, a lamp, a screen). Put the key where
  the story's source is; a face lit from the opposite side of the
  window looks wrong. [judgment]
- Negative fill: black cloth or card on the shadow side deepens the
  shadows for a moodier face or a richer product; the opposite of a
  reflector. [judgment]
- Polarised look: ask for no glare off glass, water and glossy
  packaging. [judgment]
- Ratio in stops: 1:2 is one stop (the key twice the fill), 1:4 is two
  stops [S34]; a third of a stop is a small change, a full stop is
  clearly visible.
- Practical lamps as design: a lamp, a pendant or a lit sign in the frame
  is both light and set dressing; keep it dim, warm and out of the
  face's light, and dim it below the key. [judgment]
- Backlight for steam, pour and dust: light from behind and slightly
  above the subject, against a dark background, makes steam, liquid and
  powder glow; add front fill to keep the face. [judgment]

## Worked mini-example (Sahaab Skin Clinic, a 25 second clinic tour)

A corridor and one treatment room, a doctor to camera; all wording
and claims signed off by Dr Reem
([quality-checklist.md](quality-checklist.md)). Plan: prompt a 10:00 scene
with the corridor window as key, ceiling downlights off, two daylight
lamps in the room bounced off a white wall, a white board opposite for
fill. The doctor wears a white coat: expose for the face and
keep folds in the coat. Ask for no camera reflection in the reception
glass. Done when a generated still shows both eyes lit, the coat with
visible folds, and one colour of light.

## Choosing

- Soft, flattering face light outdoors: the first 33 minutes after
  sunrise or before sunset, or open shade at midday; not full sun
  above 60 degrees.
- A summer midday scene: shade or a diffuser larger than the face,
  with a white reflector for fill; not bare sun with a hat brim as the
  only fix.
- A winter midday scene: the sun stays under 45 degrees, so the sun
  is a workable key; not an automatic reason to go indoors.
- A face that reads too dark: ask for the lamp closer and check a
  black-and-white copy of a generated still for contrast.
- Numbers: [light-numbers.md](light-numbers.md) (sun, ND, distance).
