# Happy Wan: how to write for it

Read 2026-12-23 from the maker's own pages (Alibaba Cloud Model Studio,
HappyWan prompt guide and HappyWan guide) and fal's five endpoint pages.
Our words, not theirs. `official` = the maker's or fal's page says it;
`reported` = our own tests or practice. Fields and limits:
[video-happy-wan-road.md](video-happy-wan-road.md).

## Order of a prompt

- Official: simple clip: who or what, where, what happens, then any
  reference, with what to keep and what to leave.
- Official: many shots or assets: one-line overview (kind of film, main
  event, tone), then the asset map, then the whole-film setup (place,
  time, weather, layout; people's looks, wardrobe, props, voices; light,
  colour, texture; music, sound, camera and exclusions), then the shots.
- Official: each shot: who is there and where, facing and gaze, what
  they hold; the action in cause order with its visible result; camera
  (size, angle, position, focus, lens, move, cut); sound.
- Official: keep whole-film rules apart from shot lines; never let two
  lines contradict each other.
- Official: add only the controls the shot needs, for example that rain
  stays, that there are no subtitles, or no extra people.

## Shots and timing

- Official: several shots in one take are normal, up to 45 s in one
  request. Number the shots, give time ranges, or both.
- Official: time ranges join with no gaps and may be given to 0.1 s; use
  tenths only for cuts, turns and sync.
- Official: give each range enough time. Too little content leaves the
  model to invent; too much squeezes actions, rushes speech or drops
  events and lines.
- Official: across shots check position, facing, gaze, who holds which
  prop, setting and light; if the story changes one, say how.
- Official: say the trigger at the end of a shot and the transition at
  the start of the next (a covering object can carry a wipe).
- Official: plan pacing first: split into beats (any change the viewer
  feels), set the tempo, then shot count and length. Short shots for
  drive and climax; long ones for setting, reveals and lingering.
- Official: tension need not mean fast cutting; the peak may be the
  longest shot; one shot may slow into slow motion and back.
- Official: a simple close-up can be about 1 s; wide, group and
  speaking shots need time to be seen and heard.
- Reported: keep the whole-film block once and repeat each recurring
  thing's features in every shot that shows it.

## References and their tags

- Official: number each type on its own in upload order: Image 1, Video
  1, Audio 1. The maker's guide writes them `@Image1`, `@Video1`,
  `@Audio1`; fal writes "Image 1". Keep the tag the host gave; never
  invent another name.
- Official: say for every asset what it stands for, what to take, what
  to leave out, and in which shots. One role stated once at the start if
  it holds throughout; a separate list when there are several subjects,
  assets or roles. Do not describe again what the asset already shows.
- Official: up to 50 pictures, 10 films and 10 sound files, 70 in all.
- Official: take only the part you need: face and hair but not the
  clothes; a camera move but not its subject; one action but not its
  people or sound; an effect; a style but not its people; a voice but not
  its words; a room without its passers-by.
- Official: name exactly which person or thing when the asset holds more
  than one.
- Official: character picture: face large in frame; views of one sheet
  must agree; several characters of odd relative size need one picture
  showing them side by side. A film carries more detail than a still.
- Official: place pictures: say whole place or one arrangement or angle.
- Official: several pictures of a multi-view sheet, grid, storyboard,
  product page, manual, poster or slide can drive a whole film (long
  pictures up to 8:1). Grid panels are exact keyframes in order, left to
  right then down unless you say otherwise; storyboard panels are loose
  guidance, so add the look, action and camera they lack; numbered
  panels follow their numbers.
- Official: coarse clay render: motion, camera, cuts, layout only; keep
  shapes simple and add limbs only when the motion is complete. Fine clay
  render: restyle materials, colour, people, place. Say which elements to
  take, map each picture to it, and name the render style and every area
  to render. A clay blocking still sets positions; a sketch sets the
  framing of the shot you name.
- Official: composition reference: say the shot and who each person or
  object in it is.
- Official: camera reference: "take the camera move of Video 1" with the
  seconds to use; do not also describe the move, the two can clash.
- Official: motion, expression, editing rhythm, effect and transition
  references: say which segment and which features to carry.
- Official: style, colour, light, material and type references: say
  what to match and on which object.
- Official: if the picture looks artificial, check the asset or its
  clash with the prompt's style; name the part to use; describe real
  light and matte skin instead of quality tags.
- Official: if unwanted parts copy over, state keep and leave per asset.

## First and last frames

- Official: a first frame, a last frame, or both. With a frame there are
  no reference pictures, films or sound in the same request.
- Official: describe the motion between them; a ratio left adaptive
  follows the frame.

## People, skin and clothes

- Official: realism is a believable person, a concrete place and natural
  physical reactions. Set person and place first, then details that fit
  the shot size: skin and face in a medium close-up, clothes and movement
  in a medium shot, posture and space in a full shot.
- Official: pick a few details; do not list every one.
- Official: do not overwork skin: pores, wrinkles or shine pushed with
  words such as sharp or intense come out exaggerated; choose one or two
  and soften them ("slight", "faint").
- Official: a person: age and build, features (ethnicity if it matters),
  skin, expression and bearing.
- Official: setting: time and place, key objects and their materials,
  clothes, hair and make-up to suit role, weather and activity, props
  with their purpose and wear.
- Official: to stop look-alikes in a group, give each different hair,
  clothes or accessories.
- Official: use the same name for each person and prop; say what is worn
  and held, and both states when something changes; say which hand holds
  what, and when a count, owner, damage or resting place changes.

## Acting

- Official: give circumstances, what each person wants or hides, the
  event, and the one or two reactions that carry the scene, with timing.
- Official: say the style (natural, theatrical, restrained), how far
  emotion shows (feeling and its outward sign can differ) and whether it
  comes at once, after a pause or gradually, and what it ends in.
- Official: name one or two micro-actions: gaze, mouth, head, shoulders,
  hands, breath, brow; what changes, when and how strongly.
- Official: flow: trigger, then feeling and small signs in the same or
  next sentence, then the overall style. Time the signs as before or
  after a line with "after a beat", "as", "first... then".
- Official: overacting (red nose, flushed cheeks, floods of tears, head
  shaking): name the intensity and the exact gesture and rule out the
  exaggerations; keep the nose its own skin tone when crying.

## Camera

- Official: single shot: where the camera is, what is in frame, how it
  is filmed; blend them in one sentence, term first, then what it looks
  like on screen.
- Official: sizes, angles, positions, compositions, moves, depth of
  field, focal lengths, cuts and transitions may be named plainly. Say
  what the size is of ("close-up of a hand", not "close-up").
- Official: replace "cinematic" and "dramatic" with what is seen.
- Official: a move: opening frame, move with direction, speed, size and
  shake, then where it ends. Name what is followed or orbited. Chain
  moves in time order with a visible turning point; join simultaneous
  moves with "while". Shake also works on a static shot.
- Official: special moves (dolly zoom, bullet time, whip pan, orbit,
  hero shot, first-person take, spiral, body mount, handheld follow) can
  be named; add subject and the visible change.
- Official: lens and time effects (fisheye, macro, tilt-shift, soft
  diffusion, slow motion, rack focus): name the term and the change seen.

## Light, colour and look

- Official: use real light sources: time and place, where the light
  comes from and what it lands on, highlights and shadows, then colour
  and mood. State the source before the surface it hits.
- Official: soft daylight for natural skin; side light for face and
  fabric; backlight for edges; direct sun for hard shadows; a lamp for
  hands and depth; flash for a candid look.
- Official: let colour come from walls, clothes, plants and lamps; name
  the palette, or the mood first, then colours and lights.
- Official: with a known style, name it first, then subject, place and
  details and where they apply. Without one, start with one or two moods
  and pair them with setting and camera.
- Official: references to a work or director: borrow one visible trait
  (palette, light, composition, camera); era and genre show in
  buildings, clothes and props; a device or format shows as grain,
  sharpness, stability. One lead look; extras light.
- Official: drawn looks: put one to three style terms at the start,
  medium first, then theme and texture; say what the style covers (for
  example 3D people on painted ground) and remove "photorealistic".
- Official: if drawn motion feels too smooth, name the animation timing
  (2D, stop motion, bouncy) and few effects; if the camera fights the
  style, use a fixed shot, a plain pan or fewer cuts.

## Action and fights

- Official: say who fights and why, where and with what props, the key
  attacks and counters and the end. Keep routine exchanges short; detail
  the one or two key moves: move, direction, force, target, reaction,
  and how props and place react. Do not script each limb; cut back story.
- Official: name common moves by name. Stylised fights still need cause
  and effect in the surroundings.
- Official: the next move starts from the last one's body, place and
  grip; track who holds what.
- Official: vary speed (quick, stop, hard hit), pattern (twice, then
  change) and control; give two fighting styles; rest with breath, water
  or cloth.
- Official: long takes for space, quick cuts for impact, or both (about
  3.5 to 5 s exchanges and 1 to 1.7 s hits). Keep screen direction over
  a cut and change shot size or angle for contrast.
- Official: choppy action: give weight and result to each move, footwork
  and weight shifts, carry momentum over the cut, add a short beat before
  a new move.

## Speech, languages and voices

- Official: write the exact words and name the speaker. Put speech in
  double quotes with the tone before the line. The maker lists dozens of
  languages and Chinese dialects and accents; Arabic is not named on any
  page read, so no Arabic claim is made.
- Official: write lines in the language to be spoken, name it, and state
  the accent; several languages may share one film.
- Official: voice: age, gender, timbre, state, language, accent. Each
  line: feeling and strength, intent, pace, volume, pauses, rise or fall.
- Official: speech on camera and inner thought are prompted differently
  (say "inner monologue"); mark off-screen voice "narration" or "VO".
- Official: animals, toys and objects may speak or sing with a fitting
  voice.
- Official: speech limit about 5 English words a second; leave pauses
  and silent moments; put the feeling and action before the line. Slurred
  or rushed: cut lines or lengthen, and say the pace.
- Reported: our own bar is tighter, about 2.5 words a second.

## Sound and music

- Official: sound = source, what it sounds like, loudness, distance,
  space and when. Braces `{ }` mark effects, `< >` voice noises.
- Official: say what leads the mix, for example speech over music; reverb
  and distance to match the picture; off-screen sources by side.
- Official: name when sounds start and stop: fades, ambience held over
  cuts, sound before the cut, sound carried past it, one sound that
  silences the rest.
- Official: one-off sounds "a single"; changing sounds described over
  time; ambience "throughout". Interface and motion graphic sounds name
  the event and beat.
- Official: music: mood, genre, instruments, tempo, how it builds; give
  time ranges for sections. Say "no music" to have none.
- Official: singing: who, voice and style, language, lyrics in quotes,
  on screen with lip sync or background. Instruments played on screen:
  name them.
- Official: put sounds in their shot or time range; a reference sound
  file can supply voice, lines, effects or music; for music copied whole
  the film must be the same length as the track.

## What to leave out

- Official: there is no negative field; write exclusions in the prompt:
  subtitles, music, cuts, camera movement, slow motion, watermarks and
  logos, speech, singing, narration, and what to keep instead.
- Official: subtitles, if wanted, go in quotes with their place. We lay
  words on afterwards, so ask for none (ours, `4na`).

## Editing

- Official: say what changes, where, and what stays; several changes may
  share a request. Place a change by time, shot number or on-screen
  event, and mind the footage either side.
- Official: identify the thing to edit by details that are true of the
  source (colour of shirt, position), never ones that contradict it; name
  keeps for camera, motion and speech, which tend to drift.
- Official: with reference assets say what each is for and which detail,
  never against the asset.
- Official: edits cover subjects, objects, background, colour and
  material, effects, style (also gradual), expression and movement, noise
  and colouring, camera, shot size, lens, speech, music.
- Official: added elements or effects: timing, style, look, place and
  how they meet the footage, entrance and exit.

## Extending

- Official: say which way (after the end or before the start), and the
  action, setting and sound to carry on, matching the real last frame.
  Keep people, place, motion and camera continuous.
- Official: one direction returns only the new piece; join it yourself.
  Both directions return the whole film (maker's road; fal returns only
  the new piece).

## Faults and fixes

- Official: vague or mixed style: state style first with one or two
  visible details and say which part takes which style.
- Official: too realistic for a drawn look: remove "photorealistic" or
  "hyper-realistic"; say "subtle" or "soft".
- Official: positions jump: fix set pieces, each person's start and
  facing, the path to the end, and each prop move; open the next shot
  where the last ended. Use "screen left" and "right" with care.
- Reported: particles (liquid, dust, sparks, smoke) flicker; shorten the
  shot or ask for few of them.
- Reported: faces drift in close-ups after a cut, and on fast head
  turns; repeat the face line or reopen on the reference.
- Reported: many-limbed subjects move unnaturally in a long take.
