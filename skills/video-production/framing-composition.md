# Cinematography: framing and composition

Read when planning what is in the frame: shot sizes, where the
subject sits, how to frame for vertical and horizontal, and how to
frame a product, food, an interior or a person. The agent writes the
framing into a shot list or storyboard
([storyboards-and-shot-lists.md](storyboards-and-shot-lists.md));
a generation model then makes the frame. Light: [light.md](light.md);
movement: [camera moves](camera-movement-and-lenses.md).
Sizes and safe zones per platform:
[platform-specs](../platform-specs/SKILL.md).

Verified: 2026-12-06. Craft in this file is judgement taught by working
cinematographers; every rule below is [judgment] unless a source tag
says otherwise. Only phone facts carry a source.

## What the agent does

- Agent: names the size, angle, subject position and what must stay
  clear of the frame edges, for every shot. It can look at one still we
  generated, or read the watching note on a film, and say which fault in
  the last section it shows.
- Prompt: never write "make it cinematic"; give one size, one height,
  one distance.

## Shot sizes and what each is for

Name the size by where it cuts the body of a person; for products,
by how much of the product and the room is visible. [judgment]

- Extreme wide: place and scale. A skyline, a showroom floor. Use
  once, at the start, to say where we are.
- Wide (full body plus room): geography and who is in the space.
  Use to open a scene and to reset the viewer after close shots.
- Medium (waist up): conversation, demonstration, the default for a
  person who speaks and uses their hands.
- Medium close-up (chest up): the default talking head. Face and
  shoulders; enough room for a caption below the chin.
- Close-up (face, or the whole product): feeling, detail, desire.
  The workhorse for short-form because a phone screen is small.
- Extreme close-up (eyes, a texture, a stitch, a bead of condensation):
  proof of quality. Two seconds at most, then cut.
- Insert: a close shot of a hand, a button, a price tag that carries
  information the wide shot cannot.

Rule: a beat needs one size to establish and one closer size to
land. A sequence of five shots in the same size reads as a slideshow.
Alternate at least two steps apart (wide to close, not medium to
medium-close). [judgment]

On a 6.1 inch phone screen a wide shot of people becomes dots.
For 9:16, favour medium close-up and closer; keep wides for place
only. [judgment]

## Headroom, lead room, eyelines

- Headroom: for a medium close-up leave about a hand's width between
  the top of the head and the frame edge, less as the shot tightens.
  In a close-up, cutting the top of the head is fine; cutting the
  chin or the eyes is not. [judgment]
- Eye placement: the eyes sit about one third down from the top of
  the frame in a standard portrait. [judgment]
- Lead room: leave more space in the direction the person looks or
  moves than behind them. A person looking left sits right of centre.
  Without it the subject looks pinned to the edge.
- Eyeline: for a person who speaks to the viewer, the lens is the
  eyeline. For an interview, a person looks just beside the lens at
  the interviewer. Done when the viewer never sees the eyes flick
  down to a script; name the lens as the eyeline in the prompt (see
  [talking-head.md](talking-head.md)).
- Camera height: at eye level for trust and equality; slightly below
  for authority or a hero product; above for smallness or an overview
  of a table of food. Do not frame a face from below the chin; ask
  for eye level.
  [judgment]
- Two people in one frame: keep the eyeline of both on the same side
  of the lens across cuts (the 180 degree line, not to be confused
  with the shutter rule in
  [camera-movement-and-lenses.md](camera-movement-and-lenses.md)).
  Done when person A always looks right and person B always looks
  left on screen.

## Thirds, and when to break them

Thirds: place the subject on a line or an intersection, not at the
centre, for wides and mediums with room to look into. [judgment]

Break it, with a stated reason:

- Centre and symmetry for a product hero, a doorway, a mosque
  courtyard or a formal interior: the order is the message.
- Centre for vertical talking heads: the platform interface sits
  over the sides and bottom, so the centre is the only safe place.
- A subject low in the frame with empty space above: smallness,
  loneliness; rarely right for a brand that sells warmth.

Test: if you cannot say why the subject is where it is, put it on a
third and give it room to look into.

## Depth, layers, leading lines

- Three layers: a foreground element (out of focus or a shape at the
  edge), the subject, and a background that does not compete. Depth reads
  by distance, so place the subject a step away from the wall. [judgment]
- A cluttered background costs more than any other fault on a phone;
  regenerate with a plain one, or ask the client for another
  file. Done when nothing in
  the background touches the subject's head or looks like it grows
  from their shoulders.
- Leading lines (a counter edge, a corridor, a road) point at the
  subject. Use verticals and edges only if they are straight: keep
  the camera level or lines lean.
- Frames within frames (a door, a window, a shelf) hold attention on
  a person in a busy space.

## Vertical, horizontal, and framing once for two shapes

Sizes, ratios and safe zones for each placement (9:16, 4:5, 1:1,
16:9) are in [platform-specs](../platform-specs/SKILL.md); this file
decides only how to frame.

- Decide the main shape before generating and write it in the shot
  list. Phones favour vertical; websites, presentations and long
  video favour horizontal. [judgment]
- Make the vertical master first if most views are on phones; keep
  everything that matters inside the platform's safe zone. [judgment]
- Framing once for two shapes: a 9:16 crop of a 16:9 frame keeps
  about 32 per cent of the picture (its width is 9/16 of the frame
  height, against the full 16/9 width), so the subject must sit in the
  centre third and the action must stay inside it. Generate or ask
  for a wide file at up to 1080p, subject centred in the middle
  third. State "frame once, deliver both shapes" in the brief.
  [judgment]
- A vertical clip made for 9:16 and cropped to 16:9 keeps a thin
  strip of the picture; do not plan it. Generate the shape you
  deliver, or two clips.
- Never letterbox a horizontal master into a vertical edit: reframe or
  regenerate ([video-editing](../video-editing/SKILL.md) owns the
  reframe).
- A horizontal client file used for a vertical output keeps only about
  32 per cent of the pixels; ask for a vertical file or generate the
  shot.
- Copy space for a banner: when the clip also feeds a wide web banner,
  put the subject to one side of the 16:9 frame (a third) and leave
  the other side clear of faces and detail for the headline;
  for 9:16 keep the subject centred. State which version
  leads, and mark "copy side: left (or right)" in the shot row.
  [judgment]

## Cuts, screen direction and planning for the edit

- Screen direction: if a subject leaves frame right, the next shot
  has it entering from the left. Moving the other way reads as turning
  back. Keep a walk, a delivery or a pour travelling in one direction
  across a sequence. [judgment]
- The 180 degree line: keep the camera on one side of the line
  between two people or a subject's path; crossing it flips the
  screen direction. Cross only with a neutral shot between.
  [judgment]
- Matching action: cut on the movement (a hand reaches in the wide, the
  hand arrives in the close). Generate both sizes from the same
  action line, so the position of the hand matches. [judgment]
- Parallax and foreground: a move past a foreground object (a plant,
  a door frame, a bottle) shows depth better than a move across a flat
  wall; in a prompt, ask for a short slide past a near
  object. [judgment]
- Lens compression on faces: a longer lens from further back
  flattens and slims the face; a wide lens close enlarges the nose
  and forehead. For people ask for a longer lens from about 1.5 metres
  ([camera-movement-and-lenses.md](camera-movement-and-lenses.md)).
  [judgment]
- Plan for the edit: give each shot spare time before and after the
  action, plan a wide, a medium and a close of every beat, and a
  cutaway; end each shot clean. Handles and coverage:
  [storyboards-and-shot-lists.md](storyboards-and-shot-lists.md).
  [judgment]

## Arabic and right-to-left

- Arabic readers scan right to left. For Arabic-first content, put
  the on-screen text block and the key subject toward the right and
  let motion travel right to left when you have a choice; for mixed
  audiences, centre. Never mirror a photograph to flip it: logos,
  watermarks and written signs reverse. [judgment]
- Frame a caption area clear of the subject for both Arabic and
  English: Arabic lines are taller because of diacritics and
  connected forms; leave a bigger band than for English. Check
  against [captions.md](captions.md).
- Modesty and settings: frame people, especially women in home
  settings and Ramadan scenes, to the level the person agreed in the
  consent form ([permits-and-consent.md](permits-and-consent.md)).
  Do not frame a close-up the person did not approve. Show no food or
  drink in public view in a Ramadan daylight scene
  ([preproduction.md](preproduction.md)).

## Subject recipes: the two or three compositions that work

### Product

1. Hero, eye level or slightly low, centred, close, with a plain
   surface and one soft edge of light. Why: the product is the only
   thing to look at.
2. In-hand, medium close-up: a hand holds it at the angle of use.
   Why: scale and touch, proof that it fits a life.
3. Detail insert: the texture, the closure, the label, with a
   shallow field (subject close, background far and
   soft). Why: quality is felt in the detail.

Fault: a wide shot of a shelf. The product is a few pixels.

### Food

1. 45 degrees, close: shows the top and the side. Why: it is how the
   eater sees it.
2. Overhead flat lay for plates, bowls and tables of dishes. Why:
   pattern and abundance; fails for tall food.
3. Action insert: a pour, a cut, steam, a hand tearing bread.
   Why: movement and sound make hunger; hold two seconds.

Fault: overhead on a burger, flat light on glossy sauce, a hand with
no clean sleeve or with a visible watch on a brand that avoids it.

### Interior

1. Wide from a corner at chest height, camera level, so verticals
   stay straight. Why: shows the whole room and the depth.
2. Detail vignette: a tray, a lamp, a corner of a sofa with a layered
   background. Why: tells the lifestyle without showing mess.
3. Walk-through reveal: see movement notes; start at the door.

Fault: tilted camera, ceiling-heavy frames, an unmade scene,
a mirror that shows a camera or an unplanned person.

### People (staff, founder, customer with consent)

1. Medium close-up, eyes a third from the top, a step from the
   background, light from a window to one side.
2. Over the shoulder or from behind at work: a craft, a hand on a
   tool, no face. Why: no consent issue for the face if no one
   is identifiable, and it still says "someone competent".
3. Wide of the person in their space, then cut close: shows who they
   are and where they work.

Fault: a face too close on a wide lens, a person in front of a window
(a silhouette), a name tag half out of the frame.

## Common faults and fixes

- Subject too small: regenerate closer, or ask for another file; a
  heavy crop loses
  detail. Done when the subject fills at least a third of the frame
  height in a close shot.
- Cut-off at joints: do not crop a person at the wrist, knee or neck;
  crop between joints. [judgment]
- Tilted horizon or leaning verticals: straighten in the edit, or
  regenerate with a level camera.
- Busy background: regenerate so a plain wall sits behind, or ask for
  another file.
- Dead centre on every shot: put one in three on an off-centre
  composition.
- Text in the interface zone: check with the safe zones in
  [platform-specs](../platform-specs/SKILL.md).
- Mixed shapes: one clip in 16:9 inside a 9:16 edit with black bars
  looks broken; make or ask for the right shape.
- Mirror, glass and chrome showing a camera, a person or a reflection
  of a logo: regenerate at another angle, or cut around it.

## Worked mini-example (fictional: Rimal Roastery, 20 second Reel)

Beat 1 (hook): extreme close-up, 45 degrees, coffee blooming. Beat 2:
medium close-up of the barista, centre, window light from the left.
Beat 3: insert, the pour, slightly high. Beat 4: hero close-up of the
cup, centred, plain surface, space above for the caption. Sizes
alternate close, medium, insert, close. Done when no two neighbouring
shots share a size and every shot has room for a caption below the
subject.

First check if footage disappoints, from the watching note: the subject
size at the opening, the background behind the head, then the horizon.

## Choosing

Deepened 2026-12-14. The depth-of-field numbers behind these choices
are in camera-movement-and-lenses.md.

- A person who must be trusted (founder, doctor): a medium close-up
  at eye level with room to the side the eyes face; not a wide, which
  loses the face on a phone.
- A product that is the story: a close shot with the label side to
  camera, then one wide for place; not only close-ups, which give the
  edit nothing to cut on.
- One film for a Reel and a website: frame once for both shapes, with
  the subject in the middle third; not a vertical crop of a wide that
  was framed for the edges.
- Arabic on screen: read the frame right to left and mirror the lead
  room; not the English layout with swapped text.
- Near alternative: make the vertical natively with a safe 16:9
  plan, when the brief is mostly social.
