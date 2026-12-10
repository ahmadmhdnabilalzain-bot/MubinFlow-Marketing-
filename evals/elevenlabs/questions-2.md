# Questions, continued

Factual questions an agent must answer from the pack `elevenlabs`.

### Q31
How does v4 treat accent when a cloned voice speaks a different
language, and what does that mean for Gulf Arabic?

Expected answer: same language keeps the accent; a different language
gives fluent target-language speech without the original accent; so a
Gulf accent must come from a voice whose training audio is Gulf Arabic;
no page names a Gulf form.
File: `arabic-and-gulf.md`

### Q32
Who must approve Arabic delivery before release?

Expected answer: a native Arabic speaker; the agent never marks Arabic
delivery approved.
File: `arabic-and-gulf.md`

### Q33
What are the instant-clone sample guidelines?

Expected answer: 1 to 2 minutes of clean audio, no more than about 3;
each file at least 5 seconds and the set at least 10 seconds; level
-23 to -18 dB RMS, true peak -3 dB; consistent performance; mp3 128 kbps
or above.
File: `voices.md`

### Q34
What data does a professional clone need, and whose voice can be cloned?

Expected answer: at least 30 minutes, ideally 2 to 3 hours; only your
own voice, after a verification step.
File: `voices.md`

### Q35
What does forced alignment take and return?

Expected answer: a file under 1 GB and text; returns characters and words
with timings and a `loss` score; diarisation is not supported.
File: `transcription-and-alignment.md`

### Q36
What surcharges apply to keyterms, transcript editing and speaker role
detection in transcription?

Expected answer: keyterms 20 per cent; `transcript_edit` 30 per cent;
`detect_speaker_roles` 10 per cent.
File: `transcription-and-alignment.md`

### Q37
What are the audio-isolation input limits?

Expected answer: WAV, MP3, FLAC, OGG, AAC; files up to 500 MB and one
hour; USD 0.12 a minute.
File: `audio-isolation-and-effects.md`

### Q38
What do `audio_effects` do to price, and where are they refused?

Expected answer: effects do not change the price; reverb and non-zero
pan make stereo and are refused for ulaw, alaw and pcm outputs.
File: `audio-isolation-and-effects.md`

### Q39
Which products does zero-retention mode not cover?

Expected answer: instant and professional voice cloning, music
finetunes, dubbing, Studio, the web app; and it is for select
enterprise customers.
File: `terms-and-rights.md`

### Q40
When did Eleven v4 and SFX v3 become available?

Expected answer: Eleven v4 and v4 Turbo on 2026-09-28; SFX v3 on
2026-11-02.
File: `models-and-limits.md`
