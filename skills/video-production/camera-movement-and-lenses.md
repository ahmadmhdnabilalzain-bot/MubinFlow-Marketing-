# Cinematography: camera movement and lenses

Read when choosing how the camera moves, which lens or phone camera,
how far from the subject, which frame rate and shutter, and what a
phone cannot do. The agent writes the movement and settings into the
shot list; a person holds the camera. Framing:
[framing-composition.md](framing-composition.md). How to word a
movement for a generation model: the `media-generation` pack.

Verified: 2026-12-06. Moves and distances are judgement, [judgment];
phone and camera facts carry a source.

Marker: `viewer-or-check` on a check means only eyes on motion
or ears can judge it: the viewer's report (a model that watches and
listens to a finished file) confirms it when it is sure, otherwise a
measured check does. The agent never says it watched a clip.

## What each move says

Every move needs a reason in the story; if you cannot write the
reason in four words, lock the camera. [judgment]

- Locked (tripod, or the phone propped): calm, authority, proof.
  Default for talking heads, product heroes, before and after.
- Push in (towards the subject, or a slow zoom): focus, tension,
  "here is what matters". Slow: 2 to 4 seconds for a 10 per cent
  change. Use on a reveal or a line that matters.
- Pull out: release, context, the reveal of a place; ends a beat on
  the whole scene.
- Pan (turn on a fixed point): follow or link two points. A whip pan
  only as a transition; slow, or the viewer feels dizzy.
- Tilt (up or down): reveal height or scale. Start and end on a
  held frame.
- Track or dolly (travel sideways or with the subject): accompany,
  walk-and-talk, a tour. Smoothest on a gimbal or wheeled stand.
- Orbit (circle the subject): hero product, a status object. Needs
  steady speed; a full circle in 6 to 10 seconds. A turntable (turn
  the product, keep the camera locked) is cheaper and cleaner.
- Handheld: immediacy, honesty, energy; right for UGC style, events,
  a founder walking through a space. Wrong for luxury, medical and
  finance, where calm carries trust.
- Whip, crash zoom, shake: effects for comedy and trends; rarely
  right for a premium or regulated brand.

## Speed and motivation

- Start and end each move on a held frame of about half a second, so
  the editor can cut cleanly. [judgment]
- A move that is just noticed is usually right; one that draws
  attention to itself must be the point. [judgment]
- One move per shot; no push-in while panning.
- Motivated: something in the frame makes the move happen (a person
  walks, a hand reaches, a door opens).
- Short-form shots run 1.5 to 4 seconds; a move that needs 8 seconds
  is a long shot and must hold interest alone. [judgment]
- Whether a move feels smooth or motivated on the finished clip:
  `viewer-or-check`.

## Focal length, distance and what it does

Focal length is how wide the view is, quoted as a 35 mm equivalent.
For Apple's current Pro phones: ultra wide 13 mm, main 24 mm
(selectable at 28 or 35 mm on supported models), 2x telephoto 48 mm
[S37][S38]. Models differ: read the phone's own spec page and write
"wide", "main", "2x" in the shot list, with the millimetre figure only
when the model is known. [judgment]

- Faces: the 2x camera (about 48 mm equivalent) from 1.2 to 2 metres
  flatters features; the main 24 mm within 50 cm enlarges the nose
  and distorts. [judgment]
- Products: the 2x camera from further back keeps edges true for
  small items; the main camera close gives a big dramatic look for a
  shoe or a car front.
- Interiors: the widest camera, phone level, from a corner at chest
  height; furniture away from the frame edge, where wide lenses
  stretch.
- Perspective comes from distance, field of view from the lens: to
  change how a face looks, change the distance.
- A longer lens makes the background look larger and softer; use it
  for portraits and food.
- Portrait mode and Cinematic mode blur the background by software;
  they fail on hair, glass and fine edges. Check the edges on a still.
  Cinematic video on supported iPhones records at 1080 HD and 30 fps
  by default and can be switched to 4K at 24 or 30 fps [S27].

## Stabilisation

- Best: a tripod or a clamp. Done when a locked shot's horizon is
  level on a still and the person reports no drift
  (`viewer-or-check` for wobble).
- Second: a gimbal for movement; bent knees, heel to toe.
- Third: handheld with the phone's stabilisation, elbows in, two
  hands; slow moves only.
- Digital stabilisation crops the frame; leave a margin and do not
  use it at the widest setting for architecture.
- A locked shot that shakes is not stabilised: ask the client for
  another file or generate the shot. We never reshoot.
- Rolling shutter: a phone reads the picture line by line, so a fast
  pan bends verticals and a fast subject leans (jelly). Keep pans slow
  and verticals out of whip moves. [judgment]

## Frame rate and shutter

- Frame rate: an iPhone lists 24, 25, 30, 60 or 120 fps by model
  [S28], HD or 4K, and PAL variants [S28]. Choose one frame rate
  for the whole project and use one throughout the timeline.
  [judgment]
- 24 fps: film-like, soft motion; cinematic films. 30 fps: all other
  movement (5ai); under 50 Hz mains use 1/100. 25 fps: the PAL rate,
  only where a station's sheet asks. 60 fps: fast action and
  slow motion to be conformed down.
  [judgment]
- Shutter angle by name: the angle is the exposure time relative to the
  frame time: 360 degrees is exposure for the whole frame, 180
  degrees for half of it [S36]. A 180 degree shutter at 24 fps is
  1/48 second; cameras without 1/48 use 1/50. The "180 degree rule"
  (shutter about double the frame rate: 1/50 at 24p, 1/60 at 30p,
  1/125 at 60p) gives natural-looking motion blur [S35]; it is a
  convention, [judgment]. A narrower angle gives sharper, choppier
  motion (sport, action); a wider one gives more smear.
- Flicker and the shutter, stated once. Mains power at 50 Hz makes
  artificial light pulse 100 times a second; 60 Hz gives 120 [S36].
  The UAE mains is 230 V at 50 Hz (read 2026-12-14 from a list
  that cites the IEC and the Abu Dhabi wiring regulations of 2020
  [S13925]), so LED and fluorescent lamps
  pulse at 100 Hz. To avoid bands, make the exposure time a whole
  multiple of 1/100 second: 1/100, 1/50, 1/25 [S36][judgment]. At 24
  fps, 1/50; at 25 fps, 1/50 (180 degrees); at 50 fps, 1/100 (180
  degrees). At 30 and 60 fps the usual 1/60 and 1/125 do not fit and
  band under such light: use 1/100 or change the frame rate. A frame
  rate of 25 or 50 keeps the brightness the same from frame to frame
  [S36] but does not remove bands on a rolling-shutter phone if the
  exposure time is wrong. In sunlight and on a lamp with no flicker the
  limit does not apply. A phone camera app often sets its own shutter:
  if the preview shows rolling bars, change the light, the frame rate
  or the app. Check on test footage: `viewer-or-check`.
- A screen in shot has its own refresh (often 60 Hz): make the exposure
  a whole multiple of 1/60 (1/60 or 1/30 second) and shoot the screen as
  its own clip at 30 fps, apart from the lamps of the room. [judgment]
- Slow motion is conformed: shoot at 120 or 240 fps and play the clip at
  the project rate (30 fps; 24 in a cinematic film), so each real
  second becomes 4 to 10 played seconds. Apple's Slo-mo defaults to 1080 HD at
  240 fps on the
  back camera and 120 fps on the front [S27]. It needs strong light
  (the exposure is short). At 120 fps a frame lasts 1/120 second,
  shorter than the 1/100 second the flicker rule needs, so slow motion
  under mains-powered LED or fluorescent lamps bands: shoot it by a
  window, in daylight, or under continuous flicker-free lamps, and
  check a test clip. Slow-motion clips are their own clips; never mix
  rates in one timeline except as conformed slow motion. Hold two
  seconds; do not slow a talking head. [judgment]
- Auto FPS: iPhone can drop the rate to 24 fps in low light to improve
  quality [S27]; switch it off if the clip must stay at one rate.
- Resolution: 4K gives room to crop and reframe for two shapes; 1080 is
  enough without a crop. Export and delivery:
  [platform-specs](../platform-specs/SKILL.md) and the `video-editing`
  pack.

## What a phone can and cannot do

Can:

- A clean 4K image in good light, with stabilisation and good colour,
  enough for ads and a website. [judgment]
- Several cameras (ultra wide, main, telephoto) and frame rates up to
  60 or 120 on supported models [S28].
- Exposure, focus and white-balance lock [S27], a grid, a level.

Cannot (plan around it):

- Low light without noise or smear: add light, not night mode, for
  moving people.
- Optical shallow depth of field; software blur is imperfect.
- Long zoom without loss: digital zoom past the real telephoto is a
  crop.
- Clean audio from across a room: a microphone near the mouth
  ([phone-shooting.md](phone-shooting.md)).
- A precise follow focus; Cinematic mode cannot save a missed focus.

When a shot is beyond the phone, change the shot (closer, brighter,
slower), not the claim. A tier above a phone:
[budgets-and-roles.md](budgets-and-roles.md).

## The UAE's practical problems

- Lens fog: a phone or camera carried from a cold room to heat and
  humidity fogs the lens. Let it warm in a sealed bag for 10 to 15
  minutes and wipe it before the take. [judgment]
- Phones overheat in direct sun: shoot in shade, remove the case,
  keep the phone out of the car's dashboard, and stop after the
  phone's temperature warning; a hot phone drops the frame rate and
  quality. Plan breaks and a second phone. [judgment]
- Glare on white clothing and white walls in midday sun: see
  [light.md](light.md); shoot in shade.
- Sand and dust: a lens cloth in a sealed bag, one lens change at a
  time, none in wind.
- Screen glare: a phone screen is unreadable in sun; a person
  checks framing from a monitor in shade, or by shape.

## Failure modes and what to check first

- Shaky, bent lines, choppy or smeared motion: these need eyes on
  motion (`viewer-or-check`). Fixes: add a support, slow the move,
  set the shutter to double the frame rate (outdoors) or a whole
  multiple of 1/100 under lamps, add light.
- Banding or flicker: see the flicker rule above.
- Distorted faces: wide lens too close; step back and use 2x.
- First check on footage that looks wrong: frame rate and shutter,
  then distance and lens, then the support.

## Worked mini-example (Rimal Roastery, 15 second Reel)

Beat: the pour, shot as one slow-motion clip, separate from the
talking beats. Locked phone on a clamp, 2x camera at 40 cm, 120 fps
(a rate Apple lists for slo-mo [S27]) for the pour only, by the
window with the lamps off (at 120 fps no exposure fits the 1/100 rule);
the talking beats shot at the project rate (30 fps, 1/100, lamps on).
The pour is conformed to the project rate in the edit. A push-in of
5 per cent over 3 seconds is made in the edit only. Hold the last
frame for half a second. Whether the stream is smooth:
`viewer-or-check`. Done when the pour clip has no bars in its
preview and the cup edge is not blown out on a still.

## Numbers for lenses and depth of field (computed 2026-12-14)

The hyperfocal distance is H = f squared divided by N times c, plus
f, where f is the focal length, N the f-number and c the circle of
confusion [S13928]. The near and far limits of acceptable focus
follow from H and the subject distance. Computed with c of 0.030 mm
for full frame, 0.025 mm for Super 35 and 0.0081 mm for a phone's
small sensor (0.030 divided by a crop factor near 3.7; a convention,
not a law) [S13928][judgment]:

| Setup | Subject at | In focus from | to | Depth |
|---|---|---|---|---|
| Full frame 85 mm f/1.8 | 2 m | 1.97 m | 2.03 m | 6 cm |
| Full frame 85 mm f/5.6 | 2 m | 1.91 m | 2.09 m | 18 cm |
| Full frame 35 mm f/2.8 | 2 m | 1.76 m | 2.31 m | 55 cm |
| Super 35 50 mm f/2.8 | 2 m | 1.90 m | 2.12 m | 22 cm |
| Full frame 24 mm f/8 | 3 m | 1.34 m | infinity | all |
| Phone main lens, f/1.8 | 1.5 m | 1.03 m | 2.76 m | 1.7 m |
| Phone main lens, f/1.8 | 0.5 m | 0.43 m | 0.59 m | 15 cm |

- A portrait lens wide open leaves 6 cm in focus at 2 m: a talking
  head that leans forward goes soft. Stop to f/4 or f/5.6, or ask
  the person to stay still, or use a wider lens from closer.
- A phone keeps almost everything sharp beyond 1 m, which is why
  its "shallow depth" is software blur, and why a product at 50 cm
  does have a thin focus zone: focus on the label's edge, not the
  box's front.
- A 24 mm lens at f/8 focused at 3 m holds everything from 1.3 m to
  infinity: the interior and real-estate setting.

Shutter and flicker on 50 Hz mains (UAE, 230 V at 50 Hz [S13925]):
mains lamps pulse at 100 Hz, so a clean exposure is a whole multiple
of 1/100 s. The 180 degree shutter is 1/48 at 24 fps, 1/50 at 25 fps
(clean), 1/60 at 30 fps (bands), 1/100 at 50 fps (clean), 1/120 at 60
fps (bands) and 1/240 at 120 fps (bands). So under mains lamps: a
fixed 1/100 s at 30 to 60 fps, or 1/50 s at 24 fps (a cinematic film);
25 fps only where a station sheet asks (5ai). Daylight and flicker-free lamps
have no limit.

## Choosing

- A talking head, lens at f/2 or wider: move the subject further
  from the background and keep the head still; not focus peaking
  alone, which cannot cure a 6 cm zone.
- A product close-up on a phone: tap focus on the nearest label
  edge and lock it; not autofocus, which hunts at 50 cm.
- An interior with mixed distances: 24 mm at f/8 and focus at 3 m;
  not wide open.
- Lamps indoors with a phone: 30 fps and 1/100; not 1/60, which
  bands under UAE mains.
- Near alternative: a rented cine lens or a gimbal with a larger
  sensor, when the brief needs real shallow focus on a person.
