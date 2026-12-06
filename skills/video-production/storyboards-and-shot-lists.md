# Storyboards and shot lists

Read when turning a script into the two documents a shoot or a
generated piece needs: a storyboard (what the viewer sees, in order)
and a shot list (what the crew does, in the order of the day). The
agent writes both in text; a person shoots, or a generation model is
asked for each frame (wording of the request: the `media-generation`
pack). Basic sequence and call sheet: [preproduction.md](preproduction.md).
Framing: [framing-composition.md](framing-composition.md); light:
[light.md](light.md); movement:
[camera-movement-and-lenses.md](camera-movement-and-lenses.md).

## Two documents, two orders

- Storyboard: in story order. It is for the client, the editor and
  a model. It answers "what will the viewer see and hear?"
- Shot list: in shoot order, grouped by location, light and set-up. It
  is for the person with the camera. It answers "what do I do next?"
- One shot id links them: `S01` in the storyboard is `S01` in the
  shot list. Never renumber after sign-off; add `S04a` instead.

## Storyboard format (text frames)

One block per frame, every field filled; write "none" rather than
leaving a field blank.

```
Frame: S01   Beat: hook   Length: 2.0 s
Size: CU     Angle: eye level   Move: locked
Action: steam rises off a cup; a hand slides it into frame
Sound: ambient cafe, one cup clink; no music yet
On screen: "Why your filter coffee tastes flat" (Arabic below)
Notes: caption zone clear below the cup; subject centred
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
  [music-and-sound.md](music-and-sound.md)); say "silence" when
  silence is the point.
- On screen: exact words, in the language shown, with the Arabic and
  its gloss for a bilingual piece; position (top, centre, lower
  third) kept out of the interface zone
  ([platform-specs](../platform-specs/SKILL.md)).
- Notes: continuity, safe zone, props, consent form number, a
  reference still.

When the client needs to approve the look, add one generated or
photographed still per key frame; the words stay the source of truth.
A generated still that shows a real person's likeness needs written
consent ([ai-video.md](ai-video.md)).

## Shot list format (ordered for the shoot)

One row per set-up, in this order of grouping: location, then light
(daylight first, then evening), then lens and support, then talent,
then the script order inside each group. Move the hardest shot to the
start of the best light. [judgment]

```
ID   Beat  Setup  Size Angle Move   Subject          Audio  Who      Done
S03  hold  A-win  CU   45deg lock   grind falls      wild   Person:  [ ]
S04  hold  A-win  MCU  eye   lock   barista, line 2  lav    camera   [ ]
S05  pay   B-bar  CU   low   push   cup on counter   wild            [ ]
```

Columns:

- ID and beat: as in the storyboard.
- Setup: a code for a position of camera, light and talent (A, B, C);
  every row with the same setup is shot back to back.
- Size, angle, move, subject: as above.
- Lens: the phone camera (wide, 2x) and distance, for example "2x,
  40 cm".
- Light: window left, one lamp, shade.
- Audio: wild (no dialogue), lav, voice-over to be recorded later.
- Who: `Person: <role>` ([SKILL.md](SKILL.md)); the agent never owns
  a shooting row.
- Done: a tick box.

Add after each location a line "wild track 30 s of room tone", and
after each speaker "five seconds of silence". The editor needs both.
[judgment]

## From a script to both documents

1. Number the beats of the script. Done when each sentence belongs to
   a beat and the hook line is its own beat.
2. Give every beat at least one picture that shows the claim; a line
   with no picture is cut or becomes a text card. Done when the right
   column of the two-column script has an entry for each line.
3. Choose sizes by purpose: establish, land, prove. Alternate sizes
   two steps apart ([framing-composition.md](framing-composition.md)).
4. Time every frame: count 130 to 160 English words a minute
   ([preproduction.md](preproduction.md)); a shot with no speech runs
   1.5 to 4 seconds. Done when the sum equals the target length.
5. Write the storyboard. Run a read-through: speak the script and
   read the on-screen text; each frame must hold for its length.
6. Group by setup and sort by light to get the shot list.
7. Add coverage (below), then count rows: more than 12 set-ups for
   one 30 second video is over budget at tiers 0 and 1
   ([budgets-and-roles.md](budgets-and-roles.md)).
8. Run [permits-and-consent.md](permits-and-consent.md) on the list
   before the call sheet goes out.

## Coverage that saves an edit

A senior adds the shots that fix problems later. Coverage costs
minutes on the day and saves hours in the edit. [judgment]

- Cutaways: two to three close inserts per scene (hands, a product,
  a detail) so a jump cut can be hidden.
- Reaction or listening shot of the second person.
- Two sizes of every spoken line: a medium close-up and a close-up, or
  one take and one re-take with a different energy.
- A clean plate: a shot of the empty location before people enter.
- Safe-area shot: a wider version of the key frame so a 9:16 crop can
  be made from 16:9, or a loose 16:9 version of a 9:16 shot.
- Hold every shot for three seconds before and after the action; the
  editor needs handles for transitions.
- A slate by voice at the start of each take ("S04, take 2").
- Alternate hook: one extra first shot, so the first two seconds can
  be tested ([decision-frameworks.md](decision-frameworks.md)).
- Alternate end: one with the call to action spoken and one with it
  on screen.
- Sound first: a person records each line twice, once close to the
  microphone, once at a normal distance, and a wild track.

Do not cover everything; coverage that adds 40 per cent to the day
for a 15 second video fails the cost test in
[plan-scoring.md](plan-scoring.md).

## Filled example (fictional: Nour Dental, 25 s, Arabic and English)

Concept: for parents, show a first check-up is calm, so they book.
Script: 55 English words. Hook text "Is your child afraid of the
dentist?" (Arabic: هل يخاف طفلك من طبيب الأسنان؟, "Is your child afraid
of the dentist?").

Storyboard:

```
S01 hook   2.0 s  CU   eye   locked  Child's hands grip armrest,
    then relax; sound: room tone; on screen: hook text, lower third
S02 hold   3.0 s  MCU  eye   locked  Dentist says "We start with a
    smile"; lav; on screen: none
S03 hold   2.5 s  insert high locked  Mirror and a coloured glove
    shown; sound: soft click; on screen: "No needles on day one"
S04 hold   3.0 s  MS   eye   track    Dentist and parent walk the
    corridor; sound: voice; on screen: none
S05 pay    4.0 s  WS   eye   locked  Child gives a thumbs-up
    (consent form F-12 on file); sound: laugh; on screen: none
S06 cta    3.0 s  CU   eye   locked  Dentist: "Book a first visit";
    on screen: "Book: Nour Dental" and phone number
```

Shot list (shoot order, two set-ups):

```
Setup A  Treatment room, window left, 10:00-11:00
S01 CU insert, S02 MCU dentist, S03 insert, S05 WS child,
S06 CU dentist (two takes, one close to lav)
Setup B  Corridor, window at end, 11:15-11:45
S04 MS track, wild track 30 s, clean plate
```

First check if the shoot cannot be done: the child's consent form
(guardian signature), then the treatment room being free. Regulated
sector: wording and any claim go through the expert and the route in
[quality-checklist.md](quality-checklist.md) before the shoot.

## Failure modes

- Storyboard sizes all the same: add two steps of variation.
- Frames add up to 38 s for a 25 s script: cut a beat, not the pace.
- Shot list in script order: the crew re-sets the light five times;
  regroup by setup.
- No sound column: dialogue shot with an air-conditioner running.
- An id renumbered after sign-off: use a suffix instead.
- A frame that needs two actions: split it.
