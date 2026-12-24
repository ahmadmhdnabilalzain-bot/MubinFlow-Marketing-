# The second attempt

The second attempt of a step changes exactly one thing, chosen from
the table below, and says what and why on the sheet. If the cause is
the model, change the model, not the wording. If the cause cannot be
named, or fits no single change, do not retry: take the fallback.
Every row of the table is craft practice, not a provider statement
[judgment] unless a source is tagged.

## Procedure

One change means one: a model change plus a setting, or two wording
changes, are two changes.

1. Judge the first result (judging.md). Name every failed check.
2. Find the single cause that explains the failures. Two independent
   causes: stop.
3. Check the header and the ceiling: the step must be in the sheet's
   header, and a second attempt that would pass twice the estimate is
   not made. Nothing is added after a failure (attempt-budget.md).
4. Pick the one change. Write cause, change, why, and what will be
   checked.
5. Keep everything else identical: model, mode, references, size,
   length, seed where the model has one. Take a new idempotency key.
   Re-run preflight.md.
6. Submit once. Judge it. It is the last: accept, or stop.

## Prevention: read the first sheet before choosing

Many second attempts repair what the first sheet could have
prevented. Before choosing the change, compare the failure with the
sheet's fields: a missing `must_remain`, `start_state`, `end_state`
or `known_failures` entry, a family weakness that was in
choosing-models.md, or a reference that failed its quality check. If
the sheet could have prevented it, the one change is to fill that
field, and the sheet records "prevented by: <field>". Attempt 1 was
then spent on a gap, so say so to your manager in the report; do not
hide it. [judgment]

## Causes the analysis can detect, and the one change

Picture and video [judgment]:

- Product drifted from the reference in a sample. Cause: the model
  redrew it. Change: a shorter length or a slower, smaller camera
  move; if it drifted in more than the print area, change the model.
- Words, logo or subtitles appeared. Cause: wording invited text,
  or portrait framing. Change: remove the object that carries
  text; add constraint wording to the prompt. Never ask
  for "correct" text.
- A finger count wrong in a sample. Cause: model weakness. Change:
  reframe so hands are out of frame or small; if the hand is the
  subject, change route (fallbacks.md).
- A jump or cut in the difference scores or boundaries where none
  was asked. Cause: two events in the request, or end frames too
  different. Change: one event, or closer end frames.
- Extra objects or people. Cause: open scene. Change: restate what
  stays, using the model family's own exclusion wording
  (video-from-image.md).
- No clean space. Cause: space not asked for positively. Change: say
  where it is empty.
- Wrong light or style in samples. Cause: conflicting style words.
  Change: one style sentence.
- Wrong size, ratio or length. Cause: a parameter. Change: that
  parameter only.
- Provider returns `nsfw`. Not a retry: stop (attempt-budget.md).

Voice [judgment]:

- A number, date or price misread in the transcript. Cause: digits
  or the model's number reading. Change: write the figure as words;
  if already words, split it or add a pronunciation dictionary entry
  and stay on v4 (the adapter offers no Multilingual v2).
- A word wrong in the transcript, once the sound is confirmed (the
  transcriber may be the one in error). Cause: script or voice.
  Change: rewrite that sentence: attempt 2 of the same step, never a
  new step.
- Read too long or too short against the slot. Cause: script length;
  pace cannot be set on v4. Change: cut or lengthen words. A change
  of model is one change; a speed value on the new model would be a
  second change, so it is not added.
- Artefacts after many pauses. Cause: too many break tags. Change:
  halve them [S1].
- A tag spoken aloud in the transcript. Cause: tag read as text.
  Change: a plainer voice-quality tag [S1].

Sound and music [judgment]:

- Sung words in a bed (transcript or analysis). Change: set
  `force_instrumental` true [S38].
- Duration wrong. Change: the length field.
- Clipping or a true peak over the limit (measure). Cause: dynamics.
  Change: ask for steadier dynamics and fewer loud hits. A file
  that is only too loud or too quiet is not a cause: it is levelled
  in the edit.

## Causes reported by the viewer or the reader panel

The agent cannot detect these. They arrive in the viewer's report
(when sure) or from the reader panel, and each maps to one change
[judgment]:

- Face changed between shots: attach the reference, same model.
- An effect not as described (nobody on the analysis can hear it):
  reword to action, setting, atmosphere, or raise prompt influence
  [S3], one of the two.

- Motion stutters or flickers: shorter length or a simpler move.
- Steam, liquid or cloth looks wrong: simpler physics, or drop it.
- Product looks wrong in motion: shorter, slower move; or route
  change to plate and composite.
- Hands or faces wrong in a hero shot: reframe, or change route.
- Dress or setting culturally wrong: rewrite those words plainly,
  once.
- A name or stress mispronounced: a dictionary entry or IPA for
  that word, nothing else.
- Voice flat, wrong emotion, wrong accent or dialect: one audio tag,
  or another voice; accent and dialect are the voice, not the
  script.
- Music tempo or mood wrong: one musical term (BPM or mood).
- A cloned voice does not sound like the speaker: the source audio,
  not the wording; usually not retryable within the ceiling: stop.

## When the cause is the model

- Signs: the same failure in every sample; the shot is in the
  weakness list (choosing-models.md); the wording already follows
  the model's guide. Change: another model that fits the shot type.
  Say which and why. Keep the wording except field names.
- Never bounce between wordings on one model: that spends both
  attempts on one cause.

## Never

- Change two things "to be safe".
- Change a seed to see what happens.
- Add detail when the first request was complete.
- Change the model and the wording together.
- Raise the resolution or length as a fix.

## Choosing

- The cause is the model's family weakness (hands, text, a printed pack):
  change the model or the route, not the wording; wording will not fix it.
- The cause is a gap in the sheet (no `must_remain`, no end state): the one
  change is to fill that field; say so in the report.
- Two causes, or a cause you cannot name: no second attempt; fallbacks.md.
- The result is close and a trim or crop rescues it: edit it for free
  rather than spend the attempt.
- A cheaper model for attempt 2 "to save money": not a single change if it
  also shifts the look; keep the model unless the model is the cause.
