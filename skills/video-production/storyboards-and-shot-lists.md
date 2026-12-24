# Storyboards and shot lists

Read when turning a script into the two documents a shoot or a
generated piece needs: a storyboard (what the viewer sees, in order)
and a shot list (what the crew does, in the order of the day). The
agent writes both in text; a person shoots, or a generation model is
asked for each frame (the request craft is in the `media-generation`
pack). Basic sequence and call sheet: [preproduction.md](preproduction.md).
Framing: [framing-composition.md](framing-composition.md); light:
[light.md](light.md); movement:
[camera-movement-and-lenses.md](camera-movement-and-lenses.md); the
idea behind the frames: [finding-the-idea.md](finding-the-idea.md).

Verified: 2026-12-06. The formats are working practice, [judgment]
throughout.

## Two documents, two orders

- Storyboard: in story order. It is for the client, the editor and
  a model. It answers "what will the viewer see and hear?"
- Shot list: in shoot order, grouped by location, light and set-up. It
  is for the person with the camera. It answers "what do I do next?"
- One shot id links them: `S01` in the storyboard is `S01` in the
  shot list. Never renumber after sign-off; add `S04a` instead.

For a generated film the storyboard is a cheap frame per beat (who,
how large, where the camera is), for framing and staging only and never
the first frame: the `media-generation` pack's `film-method.md`.

## Storyboard format (text frames)

One block per frame, every field filled; write "none" rather than
leaving a field blank.

```
Scene: 1 (of 3)   Frame: S01   Beat: hook   Length: 2.0 s
Purpose: stop the scroll; show the claim's proof
Size: CU     Angle: eye level   Move: locked
Action: steam rises off a cup; a hand slides it into frame
Place/props: packing table; cup, bag   Wardrobe/product: dark apron;
  bag sealed, label front
Light/colour: window left, soft, warm-neutral; no grade note
Sound: ambient, one cup clink; no music yet
On screen: text, language, position (see the template below)
In/out: cut in on the sound; cut out on the hand's arrival
Source: shot (id S01) | supplied still (file) | generated (request id)
Notes: caption zone clear below the cup; continuity: see sheet S01;
  depends on: roast date true on the day
```

Fields and what a senior writes:

- Frame and beat: id and the beat of the structure (hook, hold,
  pay-off, call to action) from [structure.md](structure.md).
- Length: seconds to one decimal; the frames must add up to the
  script's timing.
- Size, angle, move: the vocabulary of this pack, not adjectives.
  Sizes: ECU, CU, MCU, MS, WS, EWS, insert. Angle: eye level, low,
  high, overhead. Move: locked, push, pull, pan, tilt, track, orbit,
  handheld.
- Action: one thing happens per frame; if two things happen, make two
  frames.
- Sound: dialogue, voice-over, effects, music (cleared source, see
  [music-and-sound.md](music-and-sound.md)); "silence" when silence
  is the point.
- On screen: the exact words, the language, the position.
- Scene and purpose: the scene number and its job in the story
  ([story-craft.md](story-craft.md)).
- Place, props, wardrobe and product state: what is in frame and in
  what state ([production-design.md](production-design.md)).
- Light and colour: the light plan in a few words and any look note
  for the edit ([light.md](light.md)); grading is the `video-editing`
  pack's.
- In and out: the transition into and out of the frame (cut, dissolve,
  match cut, sound bridge); a cut is the default.
- Source: where the pictures come from: a shot id, a supplied asset
  (file name and rights), or a generation request id
  (`media-generation`). A generated frame names what is left out of
  the request (label, lettering).
- Notes: safe zone, consent form number, a reference still, the
  continuity sheet row ([continuity.md](continuity.md)) and
  dependencies (a permit, a person, a prop).

When the client needs to approve the look, add one generated or
photographed still per key frame; the words stay the source of truth.
A generated still that shows a real person's likeness needs written
consent ([ai-video.md](ai-video.md)).

### Frame template for Arabic and right-to-left

- Write the on-screen text in the language shown, Arabic first when
  the piece is Arabic-first, with an English gloss in notes.
- Position by the reading side: in Arabic, a text block anchors to
  the right and lines read right to left; mark "RTL" in the field.
- Leave a taller caption band than for English; Arabic lines carry
  marks above and below the line ([captions.md](captions.md)).
- Numbers: write the form the viewer will see (Western or Arabic-Indic
  digits) and keep one form per piece. [judgment]
- Whether the lettering is shaped correctly on the finished frame is
  `viewer-or-check`; the agent can check the stored text; the machine Arabic
  check (`arabic-check`: OCR read-back, glyph shaping) and the
  reader panel (`reader-panel`) check the picture.

### Motion graphics and animated text

Mark them as frames with a type: `Type: graphic`.

- Fields: what appears, when it enters (seconds from frame start),
  how it enters (cut, fade, slide: cut for most), how long it holds,
  where it sits (outside the interface zone,
  [platform-specs](../platform-specs/SKILL.md)), and what it
  replaces on screen.
- A figure or a claim holds long enough to be read twice: at least
  1 second plus 0.3 second per word. [judgment]
- Keep one animated element on screen at a time; the build is the
  `video-editing` pack's craft (its motion-and-titles file); the
  agent here writes content and timing only.

## Shot list format (ordered for the shoot)

One row per set-up, grouped by location, then light (daylight first),
then lens and support, then talent, then script order inside each
group. Move the hardest shot to the start of the best light.

```
ID   Beat  Setup  Size Angle Move   Subject          Audio  Who      Done
S03  hold  A-win  CU   45deg lock   grind falls      wild   Person:  [ ]
S04  hold  A-win  MCU  eye   lock   barista, line 2  lav    camera   [ ]
S05  pay   B-bar  CU   low   push   cup on counter   wild            [ ]
```

Columns: id and beat; setup code (A, B, C: one position of camera,
light and talent); size, angle, move, subject; lens (the phone camera
and distance, for example "2x, 40 cm"); light; audio (wild, lav,
voice-over later); who (`Person: <role>`, the agent never owns a
shooting row); done box.

Add after each location "30 seconds of room tone", and after each
speaker "five seconds of silence".

## From a script to both documents

1. Number the beats of the script. Done when each sentence belongs to
   a beat and the hook line is its own beat.
2. Give every beat a picture that shows the claim; a line with no
   picture is cut or becomes a text card.
3. Choose sizes by purpose: establish, land, prove; alternate sizes
   two steps apart ([framing-composition.md](framing-composition.md)).
4. Time every frame: count the words of the script and divide by the
   rate (130 to 160 English words a minute, Arabic 110 to 130,
   [preproduction.md](preproduction.md)); a frame with no speech runs
   1.5 to 4 seconds. Done when the frame lengths sum to the target.
5. Write the storyboard. Check by counting: words per frame against
   its length, and the sum of frames. Whether it plays well aloud is
   `viewer-or-check`.
6. Group by setup and sort by light to get the shot list.
7. Add coverage (below), then count set-ups: more than 12 for one
   30 second video is over budget at tiers 0 and 1
   ([budgets-and-roles.md](budgets-and-roles.md)).
8. Run [permits-and-consent.md](permits-and-consent.md) on the list
   before the call sheet goes out.

## Bilingual pieces: one cut or two

- **One frame or two files** is decided by the test in
  the video editing pack's `arabic-titles.md`, not here:
  one frame carries both languages only if every condition of that
  test holds (lines, reading time, sizes, safe zone, speech in one
  language); otherwise it is two files. Shoot once, with room for both
  caption bands; two files cost one extra edit and one extra review.
- Never translate word for word: write the Arabic from the viewer's
  point of view ([uae-market](../uae-market/SKILL.md)).
- Word budget: the Arabic script is its own count, 110 to 130 words
  a minute [judgment], not the English figure, and its lines are
  usually shorter in words but longer on screen. Recount each
  language. Choose the language order from the audience.

## Coverage that saves an edit

Coverage costs minutes on the day and saves hours in the edit.

- Cutaways: two to three close inserts per scene (hands, a product,
  a detail) so a jump cut can be hidden.
- Reaction or listening shot of the second person.
- Two sizes of every spoken line: a medium close-up and a close-up.
- A clean plate: the empty location before people enter.
- Safe-area shot: a wider version of the key frame so a 9:16 crop can
  be cut from 16:9.
- Hold every shot three seconds before and after the action
  (handles for transitions).
- A slate by voice at the start of each take ("S04, take 2").
- Alternate hook, for a shot piece only: one extra first shot so the
  first two seconds can be tested
  ([decision-frameworks.md](decision-frameworks.md)).
  For a generated piece the hook is chosen before the request.
- Alternate end: one with the call to action spoken, one on screen.
- Sound: each line twice, once close to the microphone, once at a
  normal distance, plus a wild track.

Coverage ratio: shoot about 3 seconds of usable footage for every
second in the final cut for talking and process pieces, 2 for
simple product pieces, 5 or more for events. [judgment] A ratio over
5 for a 15 second video fails the cost test in
[plan-scoring.md](plan-scoring.md).

## When the location is too loud to record speech

If the location is too loud for clean speech (a roaster at work,
traffic, a busy corridor): shoot the picture, record the voice later in
a quiet room against the picture (voice-over, or dialogue replaced to
picture), and record the location's own sound as a wild track for the
edit. Mark each such frame `Audio: ADR, wild track`. Lip-sync for a
face to camera needs the person to speak the line again to picture;
for hands and process frames voice-over is enough. Sound craft:
[music-and-sound.md](music-and-sound.md) and the `video-editing`
pack.

## A generated piece from one photograph

Planning facts; the request wording is in `media-generation`. The
piece is made from one supplied still. [judgment]

- The photograph limits the move: the direction of its light is fixed;
  the perspective is fixed; the headroom, and the room at the sides
  for a 9:16 crop, are whatever the frame holds. A slow push or a
  small parallax can stay inside the picture.
- A model cannot invent what the photograph does not show: the other
  side of an object, the back of a pack, a label, lettering, a
  logo, a figure. An orbit from one photograph is invention: do not
  plan one; shoot or supply more stills.
- Anything the model must not invent (label, lettering, logo,
  numbers) is left out of the request and added by the renderer or
  in the edit.
- Plan one request: the first request counts, a second is the limit.
- Check the photograph first: resolution, the crop for the target
  shape, light direction, room to move. Done when each is written in
  the notes.

## Filled example (Rimal Roastery, 20 s, English with Arabic text)

Concept: for home brewers, show the roast date on the bag and the
five-day rule, so they order. Script: 13 spoken words (a quiet piece:
speech covers about half the length); no speech in S01 or S05.
Hook text: "Roasted five days ago. At your door today." (Arabic:
حُمِّصت قبل خمسة أيام، وتصلك اليوم, "Roasted five days ago, and
reaching you today".)

Storyboard, frames sum to 20.0 s:

```
S01 hook  2.0 s CU   eye    locked  Roast date on the bag fills the
    frame; sound: room tone; on screen: hook text, RTL Arabic line
    below, lower third
S02 hold  3.5 s MCU  eye    locked  Layla: "Every bag shows its
    roast date."; lav; on screen: none
S03 hold  3.0 s insert high locked  Delivery note beside the bag,
    "five days" circled; sound: pen; on screen: "5 days"
S04 hold  4.0 s MS   eye    locked  The grinder; voice-over: "Grind
    just before the cup."; on screen: none
S05 pay   4.5 s CU   45 deg locked  The pour; the bloom; sound: pour
S06 cta   3.0 s CU   eye    locked  Layla: "Order today."; on screen:
    "Order: rimalroastery.example"
```

Sum: 2.0 + 3.5 + 3.0 + 4.0 + 4.5 + 3.0 = 20.0 s. Words: S02 6, S04 5,
S06 2, a total of 13 over 10.5 s of speech frames; the rest is picture
and sound. State the true count, not the budget.

Shot list (shoot order, two set-ups):

```
Setup A  Packing table, window left, first light of the day
S01 CU bag, S02 MCU Layla, S03 insert, S06 CU Layla (two takes)
Setup B  Roastery floor
S04 grinder MS, S05 pour CU, wild track 30 s, clean plate
```

First check if the shoot cannot be done: the roast date on the bag is
true on the day; Layla's approval of the lines; the consent form for
anyone in frame ([permits-and-consent.md](permits-and-consent.md)).

## Failure modes

- Storyboard sizes all the same: add two steps of variation.
- Frames sum to more than the script's seconds: cut a beat, not the
  pace.
- Shot list in script order: the crew re-sets the light five times;
  regroup by setup.
- No sound column: dialogue shot with an air-conditioner running.
- An id renumbered after sign-off: use a suffix.
- A frame that needs two actions: split it.
- A generated frame that needs lettering the model will invent:
  remove the lettering from the request.

## Choosing

- Client approval: the storyboard (story order); on site: the shot list.
- After sign-off add `S04a`; never renumber.
- Generated sequence: the storyboard with the request text per frame.
- A single-location clip: a one-page shot sheet.
