# Isolation, voice changer and effects

Verified: 2026-12-10

None of these is called by the product's adapter today (see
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

`POST /v1/voice-changer/{voice_id}`, multipart [S17]. It turns a
recording into another voice while keeping timing and emotion [S1].

- Model `eleven_voice_changer_v2` (default); v1 models are deprecated
  [S1].
- Fields: `audio` (required), `model_id`, `voice_settings` (a JSON
  string), `seed` (0 to 4,294,967,295), `remove_background_noise` (runs
  the isolation model on the input), `file_format` [S17].
- Price USD 0.12 a minute [S11]; concurrency not listed separately
  (check the response headers) [S1].
- Use it to put a real person's performance into a library or
  consented voice. It needs both the performer's and the target
  voice's consent (see [terms-and-rights.md](terms-and-rights.md)) [S14].
- Best input: a clean take with the intended pacing and emotion; the
  output follows the performance, so a flat read stays flat [S1]
  [judgment].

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

Dubbing exists as a separate product (Dubbing v2 USD 2.20 a minute per
target language) [S11]. Its parameters were not read for this pack;
treat any dubbing job as unsupported until a person scopes it
[unverified].
