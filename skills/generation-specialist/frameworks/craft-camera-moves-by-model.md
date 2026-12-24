# Craft: camera moves, by model, with a reason for each

Verified: 2026-12-21

Read when a plan or prompt must choose a camera move. The vocabulary
and the risk table are in [camera words](camera-and-motion-words.md);
this file adds why a move is chosen, how each model is asked, and
what to do when it fails. Sizes: [shot size and lens](
craft-shot-size-and-lens.md). Numbered lines: [index](
craft-camera-colour-index.md).

## A move needs a reason

A camera move earns its place when it shows something the still frame
cannot: a reveal, a relation, a feeling of approach [judgment]. A move
with no reason reads as drift on a phone.

Rules of the lines (ids CAM-MV):

- CAM-MV-1. Write the reason beside the move in the plan: "push in
  to bring the eye to the lid", "track beside to show the length of
  the shop". No reason, no move: use a locked frame.
- CAM-MV-2. One move per clip, one speed, one end state (the rule
  of [camera words](camera-and-motion-words.md)).
- CAM-MV-3. Start and end a move on a composed frame. A move that
  ends nowhere has no frame to cut on.
- CAM-MV-4. Match the move to the size: a push-in suits a medium to
  a close-up; a wide wants a slow track or a locked frame; an extreme
  close-up wants almost no movement [judgment].
- CAM-MV-5. A move that goes toward the subject adds intensity; away
  adds release or reveal; sideways adds scale and place [judgment].
- CAM-MV-6. For a hand-held feel, say what causes it ("a creator
  walking, phone in hand"), not just "shaky" [judgment].

## Asking for a slow push-in: speed, distance and where the move ends

To ask a model for a slow push-in, write the move, its speed, how far
it goes and where it ends: "slow push-in from a medium shot to a close-up
on the lid, ending centred, half a second hold". The end of the move is
the frame the editor cuts on.

## The moves and what each is for

- Locked frame: calm, trust, product on a plinth; give the subject
  one small motion (steam, a turn, a pour).
- Push in (dolly in): attention, desire; a perfume, a plate, a face.
- Pull out (dolly out): reveal of setting or of a second subject.
- Pan: follows a look or links two subjects across a space.
- Tilt up: scale; a tower, a gate, a mast. Tilt down: arrival.
- Track or lateral move: a shop front, a corridor, a counter; shows
  length and rhythm of a place.
- Orbit: shows a second face of an object; stop at 90 to 120 degrees
  (a full turn shows a back no reference holds).
- Crane or drone look: from low to high over a site; the reveal
  of a development, a beach club, a marina.
- Dolly zoom: the camera moves one way as the lens zooms the other,
  so the subject keeps its size while the background changes [S40219].
  A rare hero beat; objects only (see the risk in camera words).
- Rack focus: attention moves from one subject to another by focus.
- Speed ramp: do it in the edit; ask the model for calm beats.

## Prompt patterns per model

Muse Video 2.0 (one shot per clip; image to video takes a start
picture, no end frame) [S31]:

- "Slow push-in from a medium shot to a close-up on the cup lid, the
  camera ends centred on the lid, steam rising; shallow focus."
- Put the reason into the picture ("to bring the eye to the lid" is
  for the plan; the prompt keeps the move, speed and end state).
- For two moves, make two clips and cut ([cut cues](
  cut-cues-and-carry-over.md)).

Happy Wan (numbered shots, first and last frame) [S31]:

- Per shot: lens, height, angle, move, speed, then the action; end
  with the cut cue: "Shot 3. 35 mm look, chest height, slow lateral
  track left along the shelf; hold on the jar."
- A first frame fixes the opening composition; a last frame fixes the
  end state. Use both for a reveal: the plan sets frame A and frame B,
  the model makes the move between them [judgment].

Nano Banana 3 (for stills that set up a move):

- Make the start frame and the end frame as two stills from one
  subject description, same light, same lens look; the film model
  then only has to travel between them.
- State the camera position in the still ("low angle", "overhead")
  so the move starts from the right height.

## 9:16 notes

- Keep the subject in the central band; a sideways move needs the
  subject to stay near the middle, or it leaves the frame.
- A push-in on a vertical subject (a tall glass, a person standing)
  works; a lateral track on a wide subject loses it at the edges.

## UAE examples (fictional clients)

- Rimal Roastery: locked frame on the pour with steam as the only
  motion, then a slow push-in to the crema; end on the cup centred.
- Sahaab Skin Clinic: a slow pull-out from the reception desk to the
  waiting area to show calm and space; no hand-held, no whip pans.
- A tower sales gallery: a gentle crane look from the lobby floor to
  the model of the tower; never a fast fly-through that hides rooms.

## Failures and fixes

- The product warps on a push-in: the move is too far. Shorten to a
  smaller push, or end on a medium close-up and cut to a still detail.
- A face wobbles on hand-held: use a locked or a slow dolly; keep
  hand-held for places and objects.
- The model adds a second move: the prompt held two. Cut it back to
  one verb for the camera and one for the subject.
- The reveal shows an invented room: a pull-out beyond the picture.
  Give a wider reference or choose a push-in.
- The move ends in the middle of nowhere: no end state. Write the
  final composition and ask for a half-second hold.

## Choosing

A product reveal: push in. A place: slow track. A sense of scale: tilt
or crane look. A calm brand: locked frame with one small motion. Near
alternative: add "dynamic camera" to every shot. Right for nothing;
the models read it as shake and the cut loses its frames.

Sources: S40219 dolly zoom; S31 model fields. Guidance for craft, not
a guarantee of a model's output.
