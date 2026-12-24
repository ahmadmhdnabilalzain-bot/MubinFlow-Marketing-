# Framework: sound, music and voice direction

Verified: 2026-12-14

## When to use

Use it when a piece needs a sound idea: a sonic logo, music, a voice, a
mix. It extends [Ramadan sound](../../frameworks/ramadan-sound.md) to the
whole year. The sound designer agent builds it; this file is how the
creative director briefs and judges. The channel's delivery sheet
overrides every level here.

## Method: five sound calls

1. **Role of sound.** Carry the idea, set the mood, or stay out. Say it
   in a line: "music carries the film; voice only at the end".
2. **Voice.** Pick by job: warm and close for care, level and clear for
   information, energetic for retail. Say age band, accent band (formal Arabic
   by default, a dialect only if the client asks, 4rh; no generated
   Emirati voice in an ad; English with a UAE
   listener in mind), pace in words per minute, and what to avoid. Hear the
   read with the listening tool
   ([Arabic](../../frameworks/typography-arabic-latin.md) is a separate craft;
   the Arabic editor checks the script).
3. **Music.** Brief by feeling, tempo (beats per minute), instrument
   palette and what it must not sound like. Decide the rights route
   first: commissioned, library or generated; each has a different
   buyout and a different timeline.
4. **Sound effects and ambience.** Real sounds that sell the place or
   product; leave room under speech.
5. **Mix and delivery.** Loudness to the channel's target; speech
   clear on a phone at low volume.

## Numbers that matter

- Broadcast loudness practice: programme loudness −23.0 LUFS, with
  ±1.0 LU allowed only where that is not practical (live) and ±0.2 LU
  for meter error in QC, and true peak no higher than −1 dBTP [S7700], measured
  with an algorithm like ITU-R BS.1770 [S7702]. Use it as the method
  for a TV or cinema delivery; the channel's own sheet wins.
- Spots, promos and stingers (up to about 2 minutes) also carry a
  maximum short-term limit of -18.0 LUFS: read
  [short-form loudness](../../frameworks/short-form-loudness.md).
- Streaming normalisation: one large music service sets tracks to
  −14 LUFS, and leaves 1 dB headroom for lossy encodings [S7701]. A
  louder master is turned down, not rewarded.
- Social film: −14 LUFS integrated, true peak −1 dBTP, within 2 LU
  (our own choice, no platform states a target); an audio ad −16.
  Check the platform sheet in [specs](../../../platform-specs/SKILL.md).
- Accessibility: captions for prerecorded audio [S7707] and, for
  important visual action, an audio description [S7706].
- `scripts/craft-checks.mjs loudness` returns the gain needed and
  whether the peak limits it.

## Starting points

- Sonic logo: 1 to 3 seconds, one idea, works on one instrument and on
  a phone speaker; test with sound off too (a visual cue).
- Voice-over: 2.5 words per second in English, a little less in
  Arabic for long vowels; a generated shot never above 2.5 [judgment];
  time a script by measuring the generated read.
- Music sits 12 to 18 dB under speech, never less than 12; measure it
  and hear it with the listening tool [judgment].
- Library music for a social cut: licences are per use, per territory
  and per term; read all three before use.

## Run here

`ffmpeg` with the `ebur128` filter measured a 10-second 440 Hz test
tone: −21.8 LUFS integrated, true peak −18.1 dBFS; `loudness -21.8
-12` then gave the gain to −23 (−1.2 dB). See the
[ffmpeg](../../../ffmpeg/SKILL.md) pack. A real mix is measured by code
and heard by the listening tool.

## Trap

Approving a mix for one kind of speaker only. Most of the audience hears
it through a phone or a mall TV in noise; hear a phone-like, noisy copy
with the listening tool.

## When to depart

Depart from loudness targets when the platform normalises anyway: a
loud master gains nothing and loses dynamics. Depart from "sound with
the idea" for sound-off social, where the picture and captions carry.

## Choosing

- **Commissioned score.** Fits a hero film, an ownable theme; not a
  week-long social run. Nearest alternative: library.
- **Library track.** Fits fast, cheap, many cuts; not a distinctive
  asset, because another brand can license it.
- **Generated music.** No client piece carries it before the agency
  has ElevenLabs' Scale plan (terms read 24 December 2026: Free to Pro
  are for individual use); film, TV and radio need enterprise terms.
- **Client's own voice file.** Fits a real accent; we hire no voice
  actor. **Synthetic voice** (designed
  or library) fits quick variants; no real voice is cloned.
- **No music.** Fits intimacy, a serious message; not a retail sale.
