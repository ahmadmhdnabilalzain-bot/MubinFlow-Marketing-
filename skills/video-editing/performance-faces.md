# Face, gaze, blink and breath for generated people

Verified: 2026-12-21

Read when a generated clip holds a person who must feel something: a
testimonial, a reaction, a product moment, a dance reel's face. Our own
write-up of public facts (the facial action coding system, blink and
breath rates, reaction times) and of the makers' guides. No wording is
copied. Frame counts are at 24 frames a second: 1 frame is 0.042 s.

## The rule behind every cue

A model draws what is named. "Sad" gives a stock mask; the eyes, brow,
mouth, jaw and breath named one by one give a person. Name what the
camera sees, in the order it happens: eyes first, then mouth and jaw,
then breath, head, shoulders, hands. Stagger the channels by a few
frames; a face that moves everywhere at once looks like a preset.

Three separate dials, each 1 to 5, kept in the shot notes, never put
into the prompt as numbers (idea source [S17833]):

- Pressure: how much the person feels.
- Amplitude: how much shows on the face and body.
- Control: how hard the person holds it back.

A proud owner at the shop door: pressure 4, amplitude 2, control 4.
A relieved customer: pressure 3, amplitude 3, control 2.

## The ladder: five steps for any emotion

1. Trace: a change only a close-up shows (a lid, a breath).
2. Mild: readable, restrained. The default for client work.
3. Clear: obvious in conversation; most testimonial peaks.
4. Strong: drama; the face keeps its anatomy.
5. Extreme: loss of control. Not for client work unless the brief needs
   it; it is where rubber faces appear.

A shot climbs at most two steps. Step 1 to 3 inside a 5 second clip is
safe; 1 to 5 in one clip is not. Hold the peak, then let a little fall:
a face that stays at its peak looks frozen.

## Emotions: face cues at three steps

Use plain words in the prompt; the cue lines below are what to say.

### Joy and warmth (customers, owners, family)

- Step 2: cheeks lift a little, soft creases at the outer eyes, one lip
  corner leads, lips stay closed.
- Step 3: both corners up, teeth just visible, eyes narrow slightly.
- Step 4: open smile, head tips back a little, shoulders loosen.
- A real smile reaches the eyes (cheeks and lower lids). A smile that
  stops at the mouth reads as polite or false: say "eyes smile first".

### Gratitude and trust

- Step 2: gaze held on the other person, a slow single nod, brow soft.
- Step 3: small smile, a longer exhale, one hand to the chest.
- Step 4: lids moisten, lips press then part, a quiet "thank you" held
  for a beat (no spoken client words in a clip, see the pack rules).

### Relief

- Step 2: a long exhale, jaw releases, shoulders drop.
- Step 3: eyes close for a beat, small uneven smile.
- Step 4: head tips back, a short laugh of breath, hand over the mouth.

### Pride (a finished job, a first sale)

- Step 2: chin level, gaze steady and calm, lips together with a small
  smile.
- Step 3: chest lifts on an inhale, a nod to herself, eyes sweep the
  work and come back.
- Keep it modest: no chest thumping or fist raising in client work.

### Worry and nerves (the problem the product solves)

- Step 2: brows draw up at the inner ends, gaze flicks away and back,
  lips press.
- Step 3: shallow quick breath, fingers press or fold a cuff, glance at
  a watch or phone.
- Step 4: lower lids tense, jaw sets, the breath catches before a word.

### Sadness and disappointment

- Step 2: gaze drops and loses focus, jaw loosens, corners dip.
- Step 3: inner brows lift, chin tightens, a longer exhale, lids heavy.
- Step 4: lids moisten, lips press then part, breath comes in two parts.
- Do not make the tear the whole acting: moisture first, a tear only at
  the peak, and one tear only.

### Anger and irritation (keep it controlled)

- Step 2: brows lower, gaze fixes, lips press, jaw sets.
- Step 3: lower lids firm, nostrils flare a little, breath heavier,
  head still. Widening the eyes turns anger into fear: do not.
- Step 4 is not used. Irritation is shown by stillness and a held look,
  not by shouting.

### Surprise and delight

- Step 2: brows lift, upper lids rise, lips part, a half breath in.
- Step 3: head draws back, mouth opens, then a smile arrives after the
  surprise (about 0.3 s later), not with it.
- Surprise lasts under a second; the face moves on to joy or worry.

## Gaze

- Name a target: the other person, the product, a spot off frame left,
  the lens. "Looks at" a thing, not "looks around".
- Direct to lens only for a to-camera piece. Elsewhere, say "never at
  the camera"; a model drifts to the lens unless told.
- Holds: a look at one thing lasts 1 to 3 seconds; a flick away and
  back takes 0.3 to 0.5 s (7 to 12 frames).
- Eyes lead: the look moves 3 to 6 frames before the head follows.
- Down is shame, thought or modesty; up and away is recall; to the side
  with a head turn is doubt. Pick one meaning per clip.

## Blink

- A person blinks about every 3 to 5 seconds; a blink lasts 0.1 to 0.4
  s (3 to 10 frames). A slower, heavier blink marks sadness or
  tiredness; a held-open stare marks shock or anger.
- Prompt: "blinks naturally, a slower blink as the line lands". Do not
  ask for "no blinking" or "constant eye contact": both give doll eyes.
- A blink hides a cut: cut on the blink when joining two clips.

## Breath

- Resting breath is a cycle of 3 to 5 seconds. Breath shows in the
  shoulders, the throat and the nostrils, and in cloth at the chest.
- Cue order: a breath in before a word or a decision, the held breath at
  the shock, the long exhale at relief. Say which, and when.
- A held breath makes a 0.3 to 0.6 s stillness: it is a strong beat.
- Fast shallow breath for nerves; slow deep for calm. Name the sound
  when sound is on ("her breath catches"); name it off when it is not.

## Micro-expressions

A flash of the true feeling under a mask lasts 0.04 to 0.5 s, that is 1
to 12 frames. A model cannot hold a 1-frame cue. Ask for the slowest
form: "a flicker of worry crosses her brow and settles within half a
second, then the polite smile returns". Never ask for a micro-expression
inside a clip shorter than 3 seconds.

## Modest dress and the UAE

We generate no person in Emirati national dress or presented as Emirati
(a client may supply its own Emirati people). Faces are the performance,
so frame so that the face carries it: a head covering the reference shows
stays; do not remove it to show a feeling.
The same cues work: eyes, brow, cheek, breath. No close embrace between
people who are not family; no touching across the sexes unless the
client's reference shows it.
