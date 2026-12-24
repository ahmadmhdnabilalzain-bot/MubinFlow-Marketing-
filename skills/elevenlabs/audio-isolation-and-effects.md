# Isolation, voice changer and effects

Verified: 2026-12-14

The product's code calls isolation and the voice changer, not
audio effects or dubbing Studio (see
[adapter-and-gaps.md](adapter-and-gaps.md)).

## Audio isolation (voice isolator)

`POST /v1/audio-isolation`, multipart [S16].

- `audio` (required): the file. `file_format`: `pcm_s16le_16` (16-bit,
  16 kHz, mono, little-endian; lower latency) or `other` [S16].
- `preview_b64`: optional preview image for tracking [S16].
- Inputs: WAV, MP3, FLAC, OGG, AAC, up to 500 MB and one hour [S11].
- Price USD 0.12 a minute [S11].
- It removes ambient sound, reverb and interference to leave dialogue
  [S11]. It is meant for speech; the pages do not say it separates music
  or splits a mix into stems, so do not use it for that [S11]. Music
  stems are a different tool in the app, not read here.

Use it when: a client's own phone recording is the voice source; a
founder's testimonial was filmed in a café; a voice-clone sample needs
cleaning before upload [S18][judgment].

Check after: listen for watery or "underwater" artefacts on consonants,
for clipped word endings, and for a changed room tone that makes edits
audible. Keep the original and cut between them; do not process twice
[judgment].

## Voice changer

`POST /v1/voice-changer/{voice_id}`, multipart [S17]. It turns a spoken
or sung recording into another voice, keeping the performance: whispers,
laughs, accents and emotion [S43].

- Models: `eleven_voice_changer_v2` (default, speech and singing, 48 kHz
  render); v1 `eleven_multilingual_sts_v2` and `eleven_english_sts_v2`
  are deprecated [S43][S1].
- Fields: `audio` (required), `model_id`, `voice_settings` (JSON
  string), `seed` (0 to 4,294,967,295), `remove_background_noise`,
  `file_format` [S17]. For 48 kHz output ask for a 48 kHz format such as
  `wav_48000`; the default mp3 is 44.1 kHz [S43].
- v2 controls, v2 model only [S43]:
  - `voice_changer_mode`: `speech` (default) or `singing`.
  - `pitch_shift_semitones`: -24 to 24, singing only.
  - `accent_strength` 0 to 1 with `target_accent` (american, british,
    australian, canadian, indian, nigerian, scottish, south_african);
    no effect in singing. Best between similar accents. No Arabic or
    Gulf accent is on the list [S43].
  - `melody_strength` 0 to 1 (unset keeps the speaker's contour), speech
    only.
  - `cadence_strength` 0 to 1, default 0; it changes the output length;
    speech only.
  - A control in the wrong mode, or on a v1 model, returns an error.
- Limits: 5 minutes a segment; billing at 1,000 credit characters per
  minute of audio; USD 0.12 a minute [S43][S11]. Uploads are checked for
  copyrighted music; a match gives a 400 with status
  `copyrighted_material_detected` [S43].
- Any cloned or designed voice in the library can be the output [S43].
- For singing, upload clean vocals without accompaniment; falsetto and
  some dynamics are not captured, so take several takes [S43].
- Use it to put a real person's performance into a consented voice, or
  to fix words in a recording. It needs both the performer's and the
  voice owner's consent (see
  [terms-and-rights.md](terms-and-rights.md)) [S14]. A flat input stays
  flat [judgment]. It is for finished audio, not live conversation [S43].

## Audio effects on speech

Inside speech and dialogue requests, `audio_effects` adds [S2]:
`filter_preset_id` (such as phone or old radio), `distance` 0 to 1,
`environment_id` (a reverb room such as small room or hall),
`background_noise_id` (such as café or keyboard), `send_level` 0 to 1
and `pan` -1 to 1. List ids with `GET /v1/audio-effects/catalog` [S2].
Reverb and pan make stereo and are refused for ulaw, alaw and pcm
outputs; reverb adds a tail of up to several seconds after the speech
[S2]. Effects do not change the price [S2].

Rules [judgment]:

1. Keep the dry voice and add room in the mix, not in the request, when
   the file goes to an editor; use `audio_effects` only for quick
   deliverables with no edit.
2. A phone-call effect for a scripted call: filter preset phone,
   `distance` 0.2, no reverb.
3. Leave 1 to 3 seconds of tail at the end of a clip with reverb, or the
   cut sounds abrupt.
4. Background noise from the request is hard to remove later; for a
   scene, build noise from sound effects instead.

## Dubbing

See [dubbing.md](dubbing.md).

## Traps

- Isolating a file that is already clean: the process can leave watery
  consonants for nothing. Listen first; isolate only noisy sources.
- Isolating twice, or isolating then changing the voice with
  `remove_background_noise` on: stacked processing; pick one cleaner.
- A voice changer on a flat read hoping for performance: it keeps the
  performance, so a flat input stays flat.
- Uploading a recording with music under it to the changer: the copyright
  check can refuse it with `copyrighted_material_detected`.
- Setting `accent_strength` for an Emirati or Gulf accent: no Arabic
  accent is on the list.
- A 12-minute recording sent whole: the changer takes 5 minutes a
  segment; cut at sentence ends first.

## Choosing

- Noisy testimonial, voice is the right one: isolation, then the edit.
- Right words and timing, wrong voice, both consents held: voice
  changer at defaults; add `accent_strength` only between close
  accents (American to British), never to fake Arabic.
- Singing or a hummed jingle to a brand voice: changer in `singing`
  mode with clean vocals; a second take only for a named cause (the
  vendor suggests several).
- Phone call, radio or room sound on a generated line: `audio_effects`
  for a quick deliverable; the edit's own filters when the file is mixed.
- Not suited: isolation to separate music from speech (it keeps
  speech only), and any use of the changer to imitate a real
  person without consent.
