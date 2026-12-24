# Framework: the sonic logo

Advice only: not a service we sell. No agent offers it.

Verified: 2026-12-14

## When to use

Use it when a brand will be heard: a video end card, a radio or
podcast sign-off, an app start, a lobby, a call hold, a voice assistant. A
sonic logo is a short sound that stands for the brand, as the mark
does. The UAE trade mark law lists sound marks among the types that can
be registered [S8305]; a sound logo is a sound that identifies
commercial origin [S8320][S19116]. Whether a given sound can be registered is
the client's agent's question, not ours.

## The method

Rule: the sound is designed to the places it plays, not to the mood.
1. Brief in words: three descriptors from the brand brief, one sentence
   on where it plays (phone speaker, TV, car, hall), and what it must
   not resemble. Done when the descriptors map to musical choices.
2. Map words to sound: tempo or none, major or minor or modal, rising
   or falling last interval, attack soft or hard, timbre (glass, wood,
   voice, oud, synth) [judgment]. An oud or qanun colour says Gulf
   at once, which is the cliché risk; keep it only if the brand is
   heritage ([taste](../../../taste/SKILL.md) holds the clichés).
3. A motif of three to five notes ending on the interval that sounds
   finished. Starting point: 1 to 3 s long [judgment]; a long sting
   stops being a logo. Write two or three motifs and compare.
4. Versions: full (the sting), short (a one-note tag), a loop of a few
   seconds for holds, and a silent version for places that stay quiet.
5. Test on the worst speaker first: a phone speaker has little energy
   below about 300 Hz [judgment], so the motif must work in the mids.
   Tests: hum it back after one hearing; mute-and-play on a phone; over
   speech; against street noise.
6. Loudness to a convention, not by ear. Run here: a synthetic
   three-note sting of 1.9 s (C5, E5, G5, sine) built with FFmpeg 6.1
   measured -28.6 LUFS integrated and -27.1 dBFS peak. `loudnorm` to
   -23 LUFS gave -23.0 and a peak of -21.5 dBFS; to -16 gave -16.0 and
   -14.5 dBFS. -23.0 LUFS is the EBU R 128 programme target [S8308],
   a broadcast convention. A platform or station sets its own: ask it on
   the day; see [platform-specs](../../../platform-specs/SKILL.md).
7. Hand-over: stereo WAV at 48 kHz, 24-bit; a mono fold-down; stems
   for the motif; the notes as a score or MIDI; the loudness reading;
   the licence line for every sound, sample or voice. A sound made
   from a library sample needs a licence that allows a logo use
   [judgment]; the rights are in
   [music and broadcast rights][mr].
   The sound designer agent builds the final audio; the logo designer
   writes the brief, picks the motif and signs the test.

Depart: drop the motif and keep a voice tag where speech runs over the
sound (a call hold, a podcast open); drop the long version for a phone
alert, where 1 s or less is all the place gives [judgment].

## Traps

- A sonic logo borrowed from a known melody. Hum it to the
  look-alike check ([trade mark search](trade-mark-search.md)); a known
  tune is not ours to take.
- A mix with the motif under 2 kHz only: on a phone it disappears.
- Verses or chant: not as a brand sound. See [sacred text][ns].
- AI-generated music without a rights record: see
  [AI marks](ai-marks.md).

## Choosing

- Sonic logo (1 to 3 s): fits video-heavy brands, apps and voice; fails
  a brand with no audio touchpoint, where it is cost without a use.
- Jingle (a song with words): fits radio and a retail run; fails a
  bilingual brand without a plan for both languages.
- Sound palette (a set of related sounds): fits an app or a lobby; fails
  a one-shop brand.
- Silence plus a voice sign-off: fits a small business with a podcast
  or a voice; the cheapest and often right.
Why not the nearest alternative (4gx): a jingle in one language gives
the second-language audience nothing; a motif crosses both.
Run here: the loudness test above, FFmpeg 6.1, 14 Dec 2026. Not run: a
listening panel; a speaker measurement.
Guidance for marketers, not legal advice.

[mr]: ../../../compliance/music-and-broadcast-rights.md
[ns]: ../../../compliance/national-symbols-and-sacred-text.md
