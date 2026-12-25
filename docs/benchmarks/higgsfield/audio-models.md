# Higgsfield audio models and tools

Dated 2026-12-10. Facts from the read-only catalogue schema (free). No
audio sample files are public on the model pages, so entries carry no
sample marks; every voice claim needs our own listening test, and Gulf
Arabic stays judgment (no Arabic sample is shown anywhere).

## Speech

- Eleven v4 (`elevenlabs_v4`): dialogue turns, each with a preset or
  element voice; up to 10 voices; 10,000 characters in all; stability
  and similarity 0 to 1; batch 1 to 4. Turbo: one voice only. Pick
  when: multi-speaker dialogue with exact turn order. Never for: a
  brand voice with pronunciation control (call ElevenLabs direct;
  CC1 item 6).
- Text to Speech V2 (`text2speech_v2`): one entry point, `variant`
  elevenlabs, minimax, seed_speech, vibe_voice or cozy_voice; preset or
  element voice. Pick when: trying engines on one script.
- Seed Audio 1.0: wav, mp3, pcm or ogg; 8 to 48 kHz; speech, loudness
  and pitch adjustments; up to 3 audio references (`@Audio 1`). Seed
  Audio 1.5: `generate`, `video_translation` (30 target languages
  incl. Arabic `ar`, glossaries, custom SRT, subtitle files back,
  dialogue enhancement off to high), `stem_separation`. Pick 1.5 when:
  stems (CC1 item 6, isolation) or translating a video's speech.
- Qwen Audio 3.0 TTS Flash: an instruction of up to 128 characters
  (emotion, dialect, speed); 13 languages; seed. Pick when: a dialect
  or emotion note. Never for: Arabic (not in its list).
- Audio Dubbing (ElevenLabs): one audio into a target language as WAV;
  key terms to keep; an Enterprise transcript option. Video dubbing
  (`dubbing`): ElevenLabs or Seed Audio 1.5, 30 languages incl. `ara`.

## Music and effects

- ElevenLabs Music v2 and v2.5: a prompt or custom lyrics; 3 to 600 s
  (lyrics up to 120 s); instrumental switch; four variations. Pick
  when: a bed with no vocals (set `force_instrumental`).
- Sonilo Music, Mirelo Text to Audio (effects), Inworld Text to Speech
  (about 100 voices; Arabic: Nour, Omar): the game pipeline only.
- Sound effects: search and download tools exist in the connector.

## Choice

No generated music goes in a client piece until the ElevenLabs plan that
covers agency use is in place.
| Job | Use |
|---|---|
| English or Arabic voice-over, brand | ElevenLabs direct, our code |
| Several speakers, one pass | Eleven v4 dialogue |
| Strip music from a clip | Seed Audio 1.5 stems |
| Translate a spoken video | Seed Audio 1.5 or Dubbing, then listen |
| Music bed, no vocals | Music v2.5, instrumental |
