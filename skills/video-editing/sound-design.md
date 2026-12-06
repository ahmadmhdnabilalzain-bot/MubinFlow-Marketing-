# Sound design

Read when adding ambience, spot effects, transitions, silence or sound
to carry a cut or a title. Levels are in mixing-and-loudness.md (read
the pointers below); music editing is in music-editing.md; licences for
effects are a home in video-production `music-and-sound.md`. Inputs:
transcript (1), loudness and stem levels (4, 12), clipping (5). Whether a
sound cheapens a piece, whether a sub drop translates, and whether silence
feels intentional are `viewer-or-person`. Numbers are starting points.
[judgment]

## Ambience and room tone as a bed

- A bed is continuous sound that tells the viewer where they are. Put it
  under every scene so cuts do not drop to digital silence
  (dialogue-cleanup.md for room tone).
- Use one bed per location; change bed with the picture, crossfading 6 to
  24 frames at the cut. An ambience that stops at a cut makes the cut
  jar.
- Bed level: a background bed 20 to 30 dB below speech (mixing file).
  A bed that is audible only when removed is the right level.
- Loop the bed with at least 8 seconds of unrepeated material, or
  crossfade two copies 2 s apart; a short loop is heard.

## Spot effects

- A spot effect is a sound for one visible event (a pour, a door, a
  tap). Sync it within 1 frame of the event; a sound a frame late is the
  safer error (sync-and-multicam.md).
- Use three layers at most: a body, a transient (the click or attack) and
  a tail. A transient that is too sharp fatigues on a phone speaker.
- Add an effect only for an event the viewer can see and cares about; a
  sound for every movement turns a piece into a cartoon. One accent
  per 3 seconds at most (mixing file for accent level).

## Transitions: whoosh, riser, hit, sub drop

- **Whoosh**: sound of movement across a cut or a title; length 6 to 24
  frames, the loudest point on the cut frame. Use for a movement the
  picture shows; high-pass at 150 to 300 Hz when speech is near.
- **Riser**: a rising sound that builds toward a reveal; 1 to 3 seconds,
  ending exactly on the reveal. Duck it under speech; end it before a
  line, not across one.
- **Hit** (impact): one hit on the logo or the key reveal; at most one per
  piece for a product film, a few in a trailer-like advert.
- **Sub drop**: a sine-like sound below about 80 Hz; adds weight on a good
  system and nothing on a phone, which cannot reproduce it. Add a harmonic
  layer (150 to 250 Hz) so a phone speaker hears the hit, and check the
  mono sum (input 8).
- Place the peak of a transition on the cut frame and put it on its own
  track so its level and high-pass are separate settings. Where speech is
  present, duck the transition from the voice (side-chain, settings in
  mixing-and-loudness.md).

## When transition sounds cheapen a piece

- A sound on every cut or every title: more than one transition sound per
  10 seconds in an advert reads as noise.
- Stock whooshes on premium, health, finance or heritage brands: use
  none, or a bed shift. [judgment]
- A riser with nothing to reveal.
- The same hit twice in one piece.
- Effects louder than speech anywhere.
- A sound that does not match the picture (a metal whoosh on a soft
  fade).
The test is `viewer-or-person`: remove all transition sounds and add
back only those the piece misses.

## Designing silence

- A dropout (music and bed out for 6 to 12 frames before a line) makes the
  line land; bring the music back 0.5 to 1 s after it.
- A hold of 1 to 2 s of near silence (bed only) after a serious point.
- Silence must be room tone, not digital zero: digital zero reads as a
  fault. Use the bed at its normal level or a little below.
- Silence works once or twice in a piece; more is a pattern the viewer
  stops noticing.

## Sound that carries a cut or a title

- A sound bridge: the next scene's bed or an effect starts 6 to 24 frames
  before the picture (J-cut, cutting-craft.md).
- A title: a quiet tick or soft hit on the first frame of a name card or a
  claim; no more than one sound for a title, and none for captions.
- Carry a cut across a jump with continuous sound: bed and music continue
  across the join.

## Layering and frequency slots

Speech owns about 150 Hz to 5 kHz. Frequency masking is when a louder
sound hides a quieter one in the same range, and it is most likely in
the low end and the mid-range. [S41] Give each layer a slot:
- sub below 80 Hz: weight (one sound at a time);
- 80 to 250 Hz: body; keep it clear of the voice's chest (cut 3 dB in
  the voice's range on the effect);
- 250 to 500 Hz: mud; cut on effects and music;
- 500 Hz to 4 kHz: where speech is understood; carve 3 dB on effects and
  music in this band, or duck them from the voice. [S41]
- above 5 kHz: air and attack; safe for effects, watch sibilance.
Fix masking by complementary EQ (cut one, lift the other slightly),
side-chain ducking, or panning. [S41] Dialogue stays the priority:
broadcasters complain of unclear speech under music and effects. [S23]
Measure by stem gaps (input 12), then the viewer's report or a person listens.

## What the agent specifies on the mix sheet

Add rows to the mix sheet (artifacts-sound-and-delivery.md): `effect id`,
`track`, `in` timecode (the frame the peak falls on), `length` in frames,
`high-pass` frequency, `level` by pointer ("accent level per
mixing-and-loudness.md"), `duck source` (voice), `layers`. The agent never
writes "sounds good": it lists what must be heard.

## What must be heard

- Does any transition sound cheapen the piece?
- Does the sub drop translate on a phone speaker and earphones?
- Do the silences feel intentional?
- Is every effect in sync by ear?
- Is speech clear on a phone speaker over the effects?
Mark each `viewer-or-person`.

## Failure modes

- Loud effects judged on studio speakers: check on a phone.
- A bed that changes level at cuts: ride it to the same level.
- A whoosh on speech: high-pass and duck.
- Silence as digital zero.
