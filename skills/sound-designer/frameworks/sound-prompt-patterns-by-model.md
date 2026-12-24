# Sound prompt patterns by model

Verified: 2026-12-21

Read when writing the request for a sound effect, a music bed, or a
picture shot whose sound will be added or kept. One section per door.
Fields, limits and prices are in the media-generation and elevenlabs
packs; this file holds the wording that works and the wording that
fails. Lines carry ids (`PRM1`). [judgment]

## The effect door (text to sound effect)

- PRM1. Always set the model explicitly (`eleven_text_to_sound_v3`);
  the default is the older, deprecated one.
- PRM2. Pattern: `<action> <material or object>, <place>, <distance>,
  <dryness>, <length>`. Example: "a hinged velvet jewellery box
  closing softly on a marble counter, close, dry, 0.8 seconds".
- PRM3. Name a distance (close, mid, far) and a dryness (dry, small
  room, large hall). A close dry effect can be placed in any room
  later; a wet one cannot be dried.
- PRM4. One event per request. Ask for the hit alone, the tail alone,
  the whoosh alone, and layer. "Whoosh, then impact, then tail" in
  one request returns a mush.
- PRM5. Counts and exact times are not always obeyed. Ask for one,
  repeat in the edit; set the duration to the event's length and
  trim, never ask for 30 s for a 2 s need.
- PRM6. Transitions: "a fast airy whoosh, rising in brightness, left
  to right, 0.4 seconds, no music, no voices". Risers: "a rising
  tonal swell, pitch and brightness rising for 1.5 seconds, ending
  abruptly, dry". Impacts: "a short low cinematic impact, dry, no
  reverb tail, 0.6 seconds, one hit".
- PRM7. Negatives do not exist as a field. Say what the sound is
  and add what it has none of in plain words ("no music, no voices,
  no reverb"); then have the listening tool check the first 3 s
  for the thing you excluded.
- PRM8. Seed and repeat: ask for 3 variants of an event and keep one
  sound per client as its signature; a remake must reuse the file,
  not a new prompt.

## The music door (text to music)

No generated music goes into a client piece until the plan covering agency
use is in place (ElevenLabs Scale for under 10 staff, read 2026-12-24).

- PRM9. Pattern: `<mood>, <genre or instruments>, <bpm>, <key if it
  matters>, <arrangement in order>, instrumental only, <length>`.
  Example: "Warm modern pop, soft plucks and a muted bass, 100 BPM, in
  A minor, starts with drums alone for one bar, then bass, a soft
  pad enters at bar 3, ends on a clean stop at 15 seconds,
  instrumental only".
- PRM10. Set the instrumental flag as well as writing "instrumental"
  (a prompt alone does not guarantee it). Check the result with the
  voice-free check.
- PRM11. State the tempo, then measure the tempo of the file; use
  the measured one for the grid (beat grid file).
- PRM12. Narrate the arrangement in order and mark the end: "ends on
  a clean stop". Silence not asked for is filled.
- PRM13. Leave room for a voice: "sparse, steady, no lead melody in
  the middle range". For a music-led piece ask for the lead.
- PRM14. UAE feel: name the instruments, not the culture: "soft oud
  and frame drum, 80 BPM, instrumental only, warm". Never name an
  artist, a song, a label or a film.
- PRM15. Length: ask for the film's length plus 1 to 2 s so the end
  can be cut on a beat; count the film in whole beats at the tempo
  chosen (MUS4).
- PRM16. To change a good result: edit the plan, not the prompt; a
  new prompt gives a new piece. Keep the seed or the file for
  variants.

## The picture models (Muse Video 2.0, Happy Wan)

- PRM17. Both can make native sound. Decide per shot: set the sound
  flag off when the shot will be re-voiced, re-scored or given a spot
  kit; set it on only when the native room and events are wanted as
  a guide, and never for speech that the voice door makes.
- PRM18. Write the picture so that sound can be spotted: one clear
  contact event per shot (a hand sets a cup; a door closes), with
  the event in the middle third of the shot, not on the first or last
  frame.
- PRM19. Say what makes a sound: "a spoon taps a saucer", not "a
  nice café". The event gives the spotter its frame; a mood gives
  nothing.
- PRM20. Keep the shot free of things that carry sound you cannot
  place: a crowd talking, a screen playing, a person singing, a
  radio. If they are in the picture they should be silent in the
  edit; do not put them in unless they are needed.
- PRM21. Lengths: a shot is 2 to 8 s; place one event per 2 s at
  most so each can have its own sound.
- PRM22. A spoken shot is made from the speaker's reference and the
  voice; do not add a second voice or music to the same call. The
  bed goes under the joined film (the score step).
- PRM23. Picture prompts say "no text on screen" and never describe
  a subtitle; captions are made by the captions step.

## The sound steps of the product

- PRM24. The score step takes `film.score.prompt`: the mood of an
  instrumental bed in English words, under 200 characters. Fit PRM9
  into that: mood, instruments, bpm, "instrumental only". Example:
  "Warm modern pop, soft plucks, 100 BPM, instrumental only, builds
  to a clean stop".
- PRM25. The joined film is loudness-measured and set to -14 LUFS
  within 2 LU, true peak -1 dBTP. Do not compensate in the prompt.
- PRM26. A plan that asks for more than the engine's cues and a
  few generated effects should say why: the cheapest honest sound is
  the engine's free cue.

## Choosing

- An interface or motion cue: the engine's seven cues (free). A
  physical event: the effect door. A bed: the music door. A voice:
  the voice door, never the picture model.
- One request per sound, one prompt per intent, one measured result
  per file.

## Failure modes

- A prompt "cinematic epic trailer" for a clinic: wrong brand; use
  the brand's kit and mood words.
- "Instrumental" in the text, vocals in the file: use the flag and
  the voice-free check.
- Native sound kept: the shot has a muffled murmur that seems a
  voice; replace it. Run the voice-free check on native tracks.
- A prompt names a song or an artist: the music door refuses it. Say
  the instruments, the tempo and the mood.

Source: fields and limits from the media-generation and elevenlabs
packs read 2026-12-21; wording patterns are own synthesis of
practice. Not audited by ear: the agent cannot hear.
