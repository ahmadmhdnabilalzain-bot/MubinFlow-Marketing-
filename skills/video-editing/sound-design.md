# Sound design

Read when adding ambience, spot effects, transitions, silence or sound
to carry a cut or a title. Levels are in mixing-and-loudness.md (read
the pointers below); music editing is in music-editing.md; licences for
effects are a home in video-production `music-and-sound.md`. Inputs:
transcript (1), loudness and stem levels (4, 12), clipping (5). Whether a
sound cheapens a piece, whether a sub drop translates, and whether silence
feels intentional are `viewer-or-check`. Numbers are starting points.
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
  layer (about 300 to 800 Hz, which a phone speaker reaches) so the hit
  is heard there, and check the mono sum (input 8). [judgment]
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
The test is `viewer-or-check`: remove all transition sounds and add
back only those the piece misses.

## Designing silence

- A dropout (the music out for 6 to 12 frames before a line, the bed
  staying) makes the line land; bring the music back 0.5 to 1 s after
  it.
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

Speech owns about 150 Hz to 5 kHz. Frequency masking is when sounds
compete for the same range and one hides the other. [S41] The bands
below and the 3 dB figures are judgement, not from S41. [judgment] Give
each layer a slot:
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
Measure by stem gaps (input 12), then the viewer's report or speech-to-text
read-back confirms.

## Habits that keep effects believable

- Vary a repeated sample: alternate two or three variants and shift pitch
  by up to 3 per cent, so the same click is not heard twice. [judgment]
- Place effects in the room's space: send them to the scene's reverb at
  10 to 20 per cent and pan them to the object's screen position, so
  they belong to the picture. [judgment]
- The piece must work with sound off: a viewer may have it muted, so the
  message, the claim and the call to action live in picture and text; sound
  adds, never carries alone (video-production `captions.md`). [judgment]

## What the agent specifies on the mix sheet
 Add rows to the mix sheet (artifacts-sound-and-delivery.md): `effect id`,
`track`, `in` timecode (the frame the peak falls on), `length` in frames,
`high-pass` frequency, `level` in dB against the voice stem (the value comes
from mixing-and-loudness.md), `duck source` (voice), `layers`. The agent never
writes "sounds good": it lists what must be heard.

## What must be heard

- Does any transition sound cheapen the piece?
- Does the sub drop translate on a phone speaker and earphones?
- Do the silences feel intentional?
- Is every effect in sync by ear?
- Is speech clear on a phone speaker over the effects?
Mark each `viewer-or-check`.

## Failure modes

- Loud effects judged on studio speakers: check on a phone.
- A bed that changes level at cuts: ride it to the same level.
- A whoosh on speech: high-pass and duck.
- Silence as digital zero.

## Generator defaults and a level check, run here (2026-12-14)

FFmpeg's `anoisesrc`, `sine`, `aecho` [S14510]; FFmpeg 6.1.1 on synthetic
sounds, measured with `ebur128` in true-peak mode.

- `anoisesrc`: amplitude default 1.0, colours white, pink, brown, blue,
  violet, velvet (default white), rate 48000. Run: a pink noise at default
  amplitude read -14.7 LUFS with a -2.3 dBFS peak: a full-level bed by
  default. Always set `a=`.
- `sine`: amplitude fixed at 1/8, rate default 44100 (not 48000): a
  default tone read -21.8 LUFS, -18.1 dBFS peak. Write `r=48000`.
- A filtered whoosh (pink noise, 400 to 4000 Hz band, 0.8 s quarter-sine
  fade in, 0.3 s out, -6 dB) read -33.2 LUFS: about 18 dB under a -15 LUFS
  voice, a bed level; an accent should sit 6 to 10 dB under speech (the
  mix file), so this needs 10 dB more.
- A 55 Hz sine hit at +18 dB with an exponential decay read -16.9 LUFS and
  a -0.1 dBFS peak: louder than the speech it sits near. Level an accent
  from its short-term loudness, not its peak, and re-measure after setting.
- `aecho=0.8:0.88:60:0.4` (60 ms, decay 0.4) is a metallic doubling, not a
  room; a room needs delays above about 20 ms in several taps and lower
  decays [judgment].

## Choosing

Craft practice [judgment]; confirm against the brief.

- A logo or transition accent: a short synthetic hit or whoosh, set 6 to 10 dB
  under speech by short-term loudness.
- A bed or room tone: filtered pink or brown noise at very low level, not
  white.
- Sound with a body (an impact, a drop): layers of low sine and noise,
  limited; check small speakers lose the 55 Hz part.
- A client who wants a branded sound: licence or compose; synthesised
  accents are for polish, not identity.
