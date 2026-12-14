# Music guide (Lyria)

Verified: 2026-12-10. Pages: [S39][S40][S3][S2][S15]. Lyria makes
original music from a text or image prompt. Read this before briefing,
costing or judging a track made through Gemini. The product's music
route is ElevenLabs unless a brief names Lyria (`audio-models.md`).

## Models, length, price

- `lyria-3.5`: a full song, "a couple of minutes", steered by the prompt
  ("a 2-minute song") or by timestamps. USD 0.08 a song [S39][S3].
- `lyria-3-clip-preview`: always 30 s, MP3. USD 0.04 [S39][S3].
- `lyria-3-pro-preview`: the earlier full-song model, USD 0.08 [S3].
- `lyria-realtime-exp` and the Live Music API shut down on 15 December
  2026 with no rerouting. Do not build on them [S39][S15].
- Output is 44.1 kHz stereo; MP3 by default, WAV when
  `response_format` sets `mime_type` to `audio/wav` on Lyria 3.5 [S39].
- No free tier. Paid-tier prompts are not used to improve Google's
  products (`terms-and-rights.md`) [S3].

## What goes in

- Text; or up to 10 images with the text, and the music is composed
  from what the pictures show [S39].
- The answer carries the lyrics and structure as text beside the audio.
  Read `interaction.output_text` as well as `output_audio` [S39].
- Language of the lyrics follows the language of the prompt: write the
  prompt in the language you want sung [S39].

## Limits

- One turn only: no "make the chorus louder" follow-up. Change the
  prompt and generate again, and count it as a new paid attempt [S39].
- Results vary between calls, even for the same prompt. Keep every
  take you may want [S39].
- Safety filters block requests for a named artist's voice and for
  copyrighted lyrics [S39].
- Every track carries an inaudible SynthID audio watermark (`synthid.md`)
  [S39].
- No stems, no tempo map, no loop points are returned. For a bed under
  a film, cut and loop in the edit [judgment].

## Writing the prompt [S40]

Order that works: genre and era, then mood, tempo and key, then
instruments, then structure, then vocals or "instrumental".

- Genre first, hybrids allowed: "1980s post-punk and new wave",
  "modern EDM mixed with Europop".
- Numbers: `120 BPM`, `in D minor`. A fixed tempo helps cut to picture.
- Structure by tag or arrow: `[Intro] -> [Verse 1] -> [Chorus] ->
  [Bridge] -> [Outro]`.
- Timing in words: "beat drop at 12 seconds", "chorus at 22 seconds".
- Own lyrics go under a `Lyrics:` heading, one tag per section;
  brackets or parentheses mark backing vocals. Keep lyrics apart from
  the musical direction.
- Instrumental bed: say "instrumental, no vocals" in the first line.
- Vocal profile: gender, range, timbre (for example "male baritone,
  velvet chest voice").
- Iterate on the 30 s clip model first, then run the song model once
  the prompt is stable [S39].

## Recipes for a campaign [judgment]

- 15 s social ad bed: Clip model, instrumental, fixed BPM, "ends on a
  clean final beat". Trim to length in the edit.
- 30 s TV or pre-roll bed: Clip model, say "builds for 20 seconds then
  resolves"; check the tail for a fade the cut cannot use.
- Brand anthem: song model, own lyrics, one chorus hook of at most
  eight words; read every line aloud.
- Ramadan or Eid mood: name the feel ("warm, family, unhurried, oud and
  frame drum, no vocals") and do not claim a regional style by name
  unless a UAE music editor has listened; the pages do not list Arabic
  maqam or Khaleeji styles [S40][judgment].

## Checks before it goes to a client

1. Listen to the whole track, including the last 5 seconds.
2. Read the returned lyrics against the brief and the compliance rules
   (`../compliance/SKILL.md`).
3. Search a distinctive phrase of the lyrics and a short listen for a
   resemblance to a known song; Google's filters do not promise
   originality [judgment].
4. Measure loudness and true peak, and hand the track to the person
   mixing the film with its measured levels.
5. Keep the interaction ID, model string, prompt and file as provenance.
6. Rights: the pages read give only the general output terms. Clear use
   in a paid ad with the client before release (`terms-and-rights.md`)
   [S12][judgment].

## Failure modes [judgment]

- Song ends abruptly: no ending was asked for; add "final chord rings
  out".
- Vocal mispronounces Arabic: English prompt with Arabic lyrics; write
  the whole prompt in Arabic or keep the track instrumental.
- A different tempo each take: BPM missing from the prompt.
- Real singer asked for by name: blocked by design.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

Re-read 2026-12-14 [S17412]: Lyria 3 Clip makes 30-second clips;
Lyria 3.5 makes a song of a couple of minutes, MP3 or WAV; no
multi-turn editing; results vary between calls with one prompt.

- A 30-second reel bed or loop: Clip.
- A full jingle with verse and chorus: Lyria 3.5 with section tags
  and lyrics separate from direction.
- A cue that must be edited or exact: not Gemini; use
  [ElevenLabs music](../elevenlabs/music-api.md).
- Artist-voice or copyrighted-lyrics prompts are blocked by the
  safety filters [S17412].
- Real-time Lyria shuts down on 15 December 2026; start no work on
  it [S17412].
