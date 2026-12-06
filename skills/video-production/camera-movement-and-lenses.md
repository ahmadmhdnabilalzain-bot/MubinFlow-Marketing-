# Cinematography: camera movement and lenses

Read when choosing how the camera moves, which lens or phone camera,
how far from the subject, which frame rate and shutter, and what a
phone cannot do. The agent writes the movement and settings into the
shot list; a person holds the camera. Framing:
[framing-composition.md](framing-composition.md). Generation requests
for movement (how to word them for a model): the `media-generation`
pack.

Verified: 2026-12-06

## What each move says

Every move needs a reason in the story; if you cannot write the
reason in four words, lock the camera. [judgment]

- Locked (tripod, or the phone propped): calm, authority, proof.
  Default for talking heads, product heroes, before and after.
- Push in (move towards the subject, or a slow digital zoom): focus,
  tension, "here is what matters". Slow: 2 to 4 seconds for a 10 per
  cent change. Use on a reveal or a line that matters.
- Pull out: release, context, the reveal of a place. Use to end a
  beat on the whole scene.
- Pan (turn the camera left or right on a fixed point): follow
  something or link two points. Whip pan only as a transition.
  Slow or the viewer feels dizzy.
- Tilt (up or down): reveal height or scale: a building, a tall
  product, a person from the shoes up. Start and end on a held frame.
- Track or dolly (the camera travels sideways or with the subject):
  accompany, walk-and-talk, a tour. Smoothest with a gimbal or a
  wheeled stand.
- Orbit (circle around the subject): hero product, a status object, a
  car. Needs steady speed; 360 degrees in 6 to 10 seconds. A gimbal
  or a turntable (turn the product, keep the camera locked) is
  cheaper and cleaner.
- Handheld: immediacy, honesty, energy; right for UGC style, events,
  a founder walking through a space. Wrong for luxury, medical and
  finance, where calm carries trust. [judgment]
- Whip, crash zoom, shake: effects for comedy and trends; rarely
  right for a brand with a premium or regulated position.

## Speed and motivation

- Start and end each move on a held frame of about half a second, so
  the editor can cut cleanly. [judgment]
- Slow beats fast: a move that is just noticed is usually right;
  a move that draws attention to itself must be the point.
- One move per shot; do not push in while panning.
- Motivated means something in the frame makes the move happen: a
  person walks, a hand reaches, a door opens, a line of text appears.
- Match speed to music or voice: move on the beat of the sentence.
- For short-form, shots run 1.5 to 4 seconds; a move that needs 8
  seconds is a long shot and must hold interest alone. [judgment]

## Focal length, distance and what it does to faces and products

Focal length is how wide the view is. A phone's wide camera is the
reference; write "wide", "main", "2x" rather than a millimetre figure,
because models differ.

- Faces: a medium telephoto (the phone's 2x camera, or a lens about
  50 to 85 mm full frame) from about 1.2 to 2 metres flatters
  features. A wide lens within 50 cm enlarges the nose and
  distorts. [judgment]
- Products: use the 2x camera from further back for small items, so
  edges stay true; use the wide camera close for a dramatic, big
  look (a shoe, a sneaker, a car front). Fix the camera height, not
  the angle of the product.
- Interiors: use the widest camera and keep the phone level; stand in
  a corner at chest height. Wide lenses stretch the edges, so keep
  furniture away from the frame edge.
- Distance from the subject sets perspective; the lens sets the
  field of view. To change how a face looks, change the distance.
- Background: a longer lens makes the background look bigger and
  softer, more separation. Use for portraits and food.
- Portrait mode and Cinematic mode blur the background by software;
  they fail on hair, glass and fine edges. Check the edges on a
  still. Cinematic video on supported iPhones records 1080 at 30 fps
  by default and can be switched to 4K at 24 or 30 fps [S27].

## Stabilisation

- Best: a tripod or a clamp. Done when the horizon does not wobble in
  a locked shot.
- Second: a gimbal for movement. Walk with bent knees, heel to toe.
- Third: handheld with the phone's stabilisation, elbows in, held
  with two hands; any move is slow.
- Digital stabilisation crops the frame; leave a margin around the
  subject and do not use it at the widest setting for architecture.
- Do not stabilise a locked shot in the edit; fix it by re-shooting.
- Rolling shutter on a phone bends verticals when you whip a pan;
  keep pans slow.

## Frame rate and shutter

- Frame rate: iPhone lists frame rates of 24, 25, 30, 60 or 120 fps,
  depending on model [S28]; HD or 4K, and PAL variants, are
  selectable [S28]. Choose one for the whole project. [judgment]
- 24 fps: film-like, soft motion; right for brand films and
  hospitality. 25 fps: the PAL standard, matches 50 Hz mains.
  30 fps: the default for social, a little crisper. 60 fps: fast
  action, sport, product turntables, with slow motion down to 30 or
  24 in the edit. [judgment]
- Never mix frame rates in one timeline unless they are slow motion
  on purpose.
- Slow motion: shoot at 120 or 240 fps, and the edit plays it at 24
  to 30 fps. Apple's Slo-mo defaults to 1080 at 240 fps (back
  camera) and 120 fps (front camera) [S27]. Slow motion needs
  strong light, because a short shutter lets less light in. Use for
  a pour, a splash, hair, a ball: motion that is lost at normal speed.
  Hold two seconds; do not slow down a talking head.
- Shutter: set the shutter to about double the frame rate: 1/50 at
  24p, 1/60 at 30p, 1/125 at 60p [S35]. That gives soft natural
  motion blur. Faster looks choppy and sharp (sport, a fight);
  slower smears. Most phones set the shutter by themselves; a
  camera app can fix it. On a bright day, an ND filter holds a slow
  shutter; without one, reduce exposure or use shade.
- Auto FPS: iPhone can drop to 24 fps in low light to improve quality
  [S27]; switch it off if the clip must stay 30 or 60 for a mixed
  timeline.
- Resolution: 4K gives room to crop and reframe for two shapes;
  1080 is enough if you do not crop. File size and export:
  `video-editing` pack and [platform-specs](../platform-specs/SKILL.md).

## What a phone can and cannot do

Can:

- A clean 4K image in good light, with stabilisation and good
  colour; enough for ads and a website. [judgment]
- Several cameras (wide, 2x or telephoto, ultra-wide) for a range of
  looks; frame rates up to 60 or 120 on supported models [S28].
- Exposure and focus lock, white balance lock [S27], a grid, a level.

Cannot (so plan around it):

- Low light: it brightens with noise and smear; use more light, not
  night mode, for people moving.
- Shallow depth of field in real optics: software blur is imperfect.
- Long zoom without quality loss: digital zoom beyond the real
  telephoto is a crop.
- Clean audio from across a room: use a lavalier or a microphone
  near the mouth ([phone-shooting.md](phone-shooting.md)).
- Fast action in dim light: the shutter lengthens and the picture
  smears.
- A precise follow focus; cinematic mode cannot save a missed focus.
- Flicker-free filming of LED screens without matching the shutter.

When a shot is beyond the phone, change the shot (closer, brighter,
slower), not the claim. A production tier above a phone: see
[budgets-and-roles.md](budgets-and-roles.md).

## Failure modes and what to check first

- Shaky: add a support; slow the move; shorten the shot.
- Jelly or bent lines: whipped pan; slow down.
- Choppy motion: shutter too fast; set double the frame rate.
- Smeared motion: shutter too slow; add light or use shade.
- Banding or flicker: shutter and mains; see [light.md](light.md).
- Distorted faces: wide lens too close; step back and use 2x.
- First check on footage that looks wrong: frame rate and shutter,
  then distance and lens, then the support.

## Worked mini-example (fictional: Rimal Roastery, 15 second Reel)

Beat: the pour. Locked phone on a clamp, 2x camera at 40 cm, 60 fps
for slow motion in the edit, shutter 1/125, light from a window to the
side, a white board opposite. Push in 5 per cent over 3 seconds in the
edit only. Hold the last frame for half a second. Done when the
stream is smooth and the cup edge is not blown out.
