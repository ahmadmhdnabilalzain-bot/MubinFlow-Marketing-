# Effects to picture

Read when spotting, choosing and placing effects on a locked cut.

**Trigger:** a locked `rough-cut` with joins, product shots and any
interface on screen.
**Inputs:** `rough-cut` (`shots`, `rhythm`, `timelineRef`),
`generation-plan` (effects assets), `brand-guidelines`.
**Output:** the `effects` rows of the `sound-pass`: id, event, frame,
source, layer, level, right.

## Steps

1. Spot the film with the sound off: list each visible event worth a
   sound (a pour, a tap, a reveal, a join, a number counting). Done when
   the list has frames and no more than one accent per 3 seconds.
   ([vocabulary](../frameworks/effects-vocabulary.md))
2. Choose the source per event: the engine's cue (interface, joins) or
   a generated or licensed effect (anything physical). Done when each
   row names its source and model.
3. Set the brand's weight: premium, medical, financial or heritage
   brands get few or no whooshes; a young food or app brand more. Done
   when the brand's weight is a line in the pass.
4. Place each effect: peak on the event frame (a frame late is safe);
   a hit 1 to 2 frames early; a riser ends on the reveal; a whoosh
   peaks at the middle of the join.
   ([sync](../frameworks/beat-grid-and-sync.md))
5. Set levels against the voice: accents 6 to 10 dB below; beds 20 to
   30 dB below. High-pass 150 to 300 Hz on an effect near speech.
   ([levels](../frameworks/levels-ducking-and-bands.md))
6. Add a bed for each place: one room tone per location; crossfade 6 to
   24 frames at a cut; never digital silence under a cut.
7. Remove: mute all effects, add back only the ones the film misses.
   Done when the count has fallen; keep that count.

## Decision points

- An effect that depends on bass: add a mid layer or drop it.
- A generated shot has silent hands or steps: add one Foley layer only
  if the silence reads false on the muted-sound test; a recorded one
  goes through the [foley and ADR request](foley-and-adr-request.md).
- A cue with a sharp attack on a phone speaker: lower 2 dB, soften with
  a 1 to 2 ms fade. [judgment]
- A join that needs a whoosh to work: tell the editor the join is weak.

## Failure modes

- A sound on every cut: more than one transition sound per 10 s.
- The same hit twice in one piece.
- An effect louder than speech anywhere.
- A sound that does not match the picture (a metal whoosh on a soft
  fade).

**Effort:** 30 to 60 minutes for a 30 s film.
