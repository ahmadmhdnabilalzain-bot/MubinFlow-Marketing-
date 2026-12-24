# Playbook: dialogue and action coverage

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

## Trigger

A scene in which someone speaks to another person or to the camera, or
in which something moves fast enough that the cut must carry it: a
conversation, a testimony, a hand-over, a walk, a chase, a launch.
These are the two scene types that fail first, because a model must
agree a face, a mouth, a voice and a body, or hold physics at speed
[judgment].

## Inputs

The scene's beats from [design coverage](design-coverage.md), the
script per language from `copy-deliverable`, the `arabic-brand-sheet`
for Arabic lines, consent for any real face or voice, and the
`generation-specialist` files on speech: speech to
camera (`../../generation-specialist/playbooks/speech-to-camera.md`),
AI characters across
shots (`../../generation-specialist/playbooks/ai-characters-across-shots.md`).

## Dialogue: steps

1. Count the speakers and the lines. Done when each line has a speaker, a
   language, a length in seconds. Speech runs about 140 to 160 words a
   minute, so 8 seconds holds about 19 to 21 words; a line longer than
   that is split across two shots [judgment].
2. Pick the shape, safest first:
   - **Voice over other shots**: the voice is laid in post; nobody's
     mouth is seen. First-attempt rate is highest [judgment].
   - **Speaker seen from behind, or at a distance**: the mouth is
     unseen; the body speaks.
   - **One speaker to camera**: a single close or medium close, one shot
     per line, no cut inside a line.
   - **Two-person exchange**: the full pattern below.
   - **Three or more speakers**: cut the scene to two at a time; a group
     is a wide establishing shot with no speech, then pairs.
   Done when the shape is written and the reason it was chosen over the
   one above it.
3. For a two-person exchange, plan these rows in this order:
   - **Master (two-shot, wide or medium wide)**: both people and the
     place; the geography reference. 1 row.
   - **Over-the-shoulder pair**: A over B, B over A, same lens, same
     height, same side of the line [S-p1-10]. 2 rows.
   - **Singles**: a medium close on each speaker, 85 mm equivalent or
     longer for flattering depth (camera and lens
     language (`../frameworks/camera-and-lens-language.md`)). 2 rows.
   - **Insert**: the object or hand the talk is about. 1 row.
   - **Reaction**: the listener's face, 1 to 2 seconds, on a pause.
   Done when every line is on screen in one row and the listener is seen
   at least once in each exchange.
4. Cover the line of action. The two people define an axis; the camera
   stays on one side [S-p1-10]. Eyelines match: A looks screen-right at B,
   so B looks screen-left at A, and each single has look-space (more room
   in front of the face than behind) [judgment]. Done when each row
   states the side of the line and the look direction.
5. Decide who is cut to and when. Cut to the speaker on the first stressed
   word, to the listener on a pause or a reaction; hold the speaker on a
   long line [judgment]. Done when the edit order is written beside the
   rows so the `film-editor` and the `generation-specialist` agree on
   lengths.
6. Write the audio route: dialogue is its own track recorded or
   generated for the whole line, not per shot, so a cut never changes a
   voice (the `generation-specialist` framework `sound-method`).
   Done when each line names its voice, language and track.
7. Run the risk screen from [design coverage](design-coverage.md) on each
   row. A close face with speech scores at least 3: change the shape (step 2),
   use the client's own file, or plan both attempts with a named fallback per
   [takes and attempt budget](../frameworks/takes-and-attempt-budget.md).

## Action: steps

1. Write the action as cause, effect and reaction: a thing is done, the
   thing happens, someone or something responds. Each is a shot. A
   chase, a fight or a launch is built from these, not shot as one take
   [judgment].
2. Fix screen direction before the first shot. A mover leaving frame
   right enters the next shot from frame left, and the line is set by the
   mover's path [S-p1-10]. Done when every shot row has an exit side and
   an entry side.
3. Choose the route:
   - Slow, continuous, one mover, medium or long: generate.
   - Fast limbs, jumps, splashes, a whip pan: smear in every model family
     tested in practice [judgment]. Plan the speed in the edit: a cut on
     action, a speed ramp, a match cut, and generate the calm beats on
     either side (camera and motion
     words:
     `../../generation-specialist/frameworks/camera-and-motion-words.md`).
   - A stunt, a crowd contact or a vehicle at speed: a client's file or a
     composite; never a model.
4. Put the camera where it helps the cut: a low angle adds power to a
   step, a long lens compresses a run, a handheld wide adds energy to a
   place but wobbles a close face
   ([angle and meaning](../frameworks/angle-and-meaning.md)).
5. Add the cut-away that rescues: a feet insert, a wheel, a hand on a
   rail, the sky. One per action sequence, protecting its weakest shot.

## Decision points

- **Dialogue in Arabic and English:** plan each language as its own
  track and its own speaking shot: Muse Video 2 or Happy Wan make the
  mouth with the recorded voice, or the voice is off screen; no lip-sync
  tool moves a mouth on a finished clip. The lengths differ, so give the
  longer language the shot length.
- **A real person speaks:** their own recording beats any generated mouth;
  generation is for an invented speaker only, never to add words or
  movement to a real person. Their consent is a rights row in the plan.
- **The brief insists on a handshake, a pour, a hug:** these are contact
  shots. Make them a stills sequence, use a file the client filmed, or show the
  moment before
  and after.
- **Standard coverage is wrong** when the format is a 9:16 short: skip the
  master, open on a medium close, and let one over-the-shoulder carry
  the place.

## Quality gate

- Every spoken line is on screen or marked voice over, with a track.
- Every exchange has a side of the line and eyelines written.
- No fast action row is routed to a model.
- Every row scoring 3 or more risk points has a changed route.
- The cut order exists and the lengths sum to the scene.

## Output

Scene blocks in the `production-plan` with the exchange rows, the audio
route and the action rows.

## Failure modes

- A reversed eyeline: both people look screen-right. Cure: flip one single
  and re-check the side of the line [S-p1-10].
- A different voice per shot. Cure: one track per line, laid after the cut.
- Cutting on every line: the scene feels like a metronome. Cure: hold the
  speaker through short interjections and use the listener's reaction on
  the pause.
- A chase generated whole: the legs smear. Cure: cut on action and ramp
  speed in the edit.

## Worked mini-example: Sahaab Skin Clinic, a consultation

A 20-second scene for adults who fear being sold treatment, to get them to book
a consultation: the doctor asks before advising; two lines each. Shape:
two-person exchange, and no clinical claim is spoken (health claims
need the health authority's approval). Rows: master (3 s, wide, both seated, the
doctor screen-left); over-the-shoulder pair (2 rows); a close insert of
the tablet (hand-free, 2 s). Singles are dropped: two lines each need
no more. The doctor is the client's own filmed take; otherwise the doctor is
invented, with a designed voice. The patient is invented and never seen close.
First-
attempt risk: master 1 point, insert 0, over-the-shoulder rows 2 each.

## Effort

30 to 60 minutes per exchange; double for a bilingual scene.

## Traps

- One clip for Arabic and English: mouth shapes differ and the lengths
  differ.
- A generated mouth for a real person who has a recording.
- A contact shot (handshake, pour, hug) promised as one generated clip.
- A master shot for a 9:16 short that only shows the place.

## Choosing

- **Own recording of a real speaker** fits any real person; **a generated
  mouth** fits an invented speaker only.
- **Each language its own track** fits any bilingual dialogue; the longer
  language sets the shot length.
- **A stills sequence, a client's filmed take, or the moment before and after**
  fits a contact shot; a single generated contact shot fits none.
- **Skip the master, open on a medium close** fits a 9:16 short; a master
  fits a 16:9 scene that needs the place.
