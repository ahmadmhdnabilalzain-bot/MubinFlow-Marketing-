# The second attempt

The second attempt changes exactly one thing, chosen from the table
below, and says what and why on the sheet. If the cause is the
model, change the model, not the wording. If the cause cannot be
named or fits no single change, do not retry: take the fallback.

## Procedure

1. Judge the first result (judging.md). Name every failed check.
2. Find the single failure cause that explains the failures. If two
   independent causes remain, stop.
3. Pick the one change from the table. Write: cause, change, why it
   should fix it, what will be checked.
4. Keep everything else identical: model, mode, references, seed
   where there is one, size, length. Re-run the pre-flight.
5. Submit once. Judge it. The second result is the last: accept, or
   stop and take the fallback.

Done when the sheet records attempt 2 with the change and the verdict.

## Failure causes and the single change

Picture and video:

- Product drifted from the reference. Cause: the model re-drew the
  product. Change: shorter length or a slower camera move; or a
  model that takes the reference more strictly. If it drifted in
  more than the label, change the model.
- Words or logo appeared. Cause: wording invited text (a sign, a
  screen, a pack described in words). Change: remove the object that
  carries text and add the exclusions. Never "fix" text by asking
  for correct text.
- Hands or fingers wrong. Cause: model weakness. Change: reframe so
  hands are out of frame or tiny; if the hand is the subject, change
  the route (fallbacks.md).
- Motion smeared or limbs broke. Cause: action too fast or
  complex. Change: replace with slow continuous motion; shorten.
- The clip morphed or cut where none was asked. Cause: frames too
  different (first and last) or a request with two events. Change:
  one event, or closer end frames.
- Extra objects or people appeared. Cause: open scene wording.
  Change: name the empty space and list the objects to leave out.
- Composition wrong (no clean space). Cause: space not asked for in
  positive terms. Change: state the empty third in the request.
- Wrong light or style. Cause: style words conflicting. Change:
  one style sentence; drop competing adjectives.
- Wrong aspect or size. Cause: wrong parameter. Change: the
  parameter; that costs an attempt, so read the pre-flight.
- Face or character changed between shots. Cause: no reference or
  different model. Change: attach the character reference, same model.
- Model refuses or returns `nsfw`. Cause: input or topic. Change:
  not wording tricks; stop (attempt-budget.md).
- Too slow or static. Cause: motion under-specified. Change: one
  motion verb with a manner and a speed.

Voice:

- A name was mispronounced. Cause: no pronunciation help. Change:
  add the IPA or dictionary entry for that word; nothing else.
- A number, date or price misread. Cause: model reading digits.
  Change: write it as words; if already words, change the model.
- Flat or wrong emotion. Cause: no delivery direction. Change: one
  audio tag in the right place, or the voice if the voice never
  delivers that style.
- Too fast or too slow. Cause: script or setting. Change: speed, by
  0.1 at most; or cut words.
- Wrong accent or dialect. Cause: voice. Change: the voice, not the
  script.
- Spoke a tag aloud. Cause: tag read as text. Change: replace the
  tag with a plainer voice-quality tag.
- Artefacts after many pauses. Cause: too many break tags. Change:
  halve them.

Sound and music:

- Vocals in a bed. Change: "instrumental only".
- Too long or too short. Change: the length field.
- Wrong tempo or mood. Change: one musical term (BPM or mood).
- Effect not as expected. Change: reword to action, setting,
  atmosphere; raise prompt influence.

## When the cause is the model

- Signs: the same failure appears in every sampled frame; the shot
  is in the model's weakness list; the wording already follows the
  model's guide. Change: another model that fits the shot type in
  choosing-models.md. Say which and why. Keep the wording as it is
  except for field names.
- Never bounce between wording variants on the same model: that is
  two attempts spent on the same cause.

## Never

- Change two things "to be safe".
- Change the seed to see what happens.
- Add more detail when the first request was already complete.
- Change the model and the wording together.
- Raise the resolution or length as a fix.
