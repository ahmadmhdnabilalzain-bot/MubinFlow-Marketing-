# D27 questions: elevenlabs

Files deepened on 2026-12-14. Q7 to Q12 are expert; (select) marks
selection questions.

### Q1
Which `quality_preset` of a Studio project is lossless, and at what
bitrate?

Expected answer: `ultra_lossless`, 705.6 kbps at 44.1 kHz; `standard`
is 128, `high` and `ultra` 192. Left out, it takes the highest your
tier allows.
File: `studio-and-agents.md`

### Q2 (select)
A 30-second reel voice-over and a 10-minute explainer revised by
section: speech call or Studio project?

Expected answer: reel: one speech call. Explainer: a Studio project
with chapters, so a change re-renders a chapter, with a callback URL
and `auto_convert` off until the script is approved.
File: `studio-and-agents.md`

### Q3
Why not use `auto_assign_voices` on a client job?

Expected answer: the reference marks it alpha.
File: `studio-and-agents.md`

### Q4
How many characters per dialogue request, and how many voices?

Expected answer: reliable up to 2,000 characters in total; at most 10
unique voice ids.
File: `dialogue.md`

### Q5 (select)
A 20-second phone-call ad with two voices versus a 6-minute staged
conversation: approach for each?

Expected answer: one dialogue call with the `phone` filter preset;
the long one in scenes of whole exchanges stitched with request ids.
File: `dialogue.md`

### Q6
What does a design preview need before it can be used in a speech
request?

Expected answer: `POST /v1/text-to-voice` with `voice_name`,
`voice_description` and `generated_voice_id`; until then it is not a
voice.
File: `voice-design.md`

### Q7 (expert)
Reverb is added to a dialogue with `output_format: pcm_24000`. Result?

Expected answer: 400; reverb with `send_level` above 0, or any
non-zero `pan`, makes stereo, which `ulaw_*`, `alaw_*` and `pcm_*`
refuse. Use mp3 or wav.
File: `dialogue.md`

### Q8 (expert)
Re-taking exchange 2 of 3 so the join keeps its pace: which ids?

Expected answer: `previous_request_ids` with the take before
(closest last) and `next_request_ids` with the take after (closest
first), up to 3 each.
File: `dialogue.md`

### Q9 (expert)
A professional clone sounds like its own noisy training audio. First
fix?

Expected answer: `clone_strength` 0 (0.5 as the fall-back); applies
only to clones tuned for v4.
File: `voice-settings.md`

### Q10 (expert)
A voice reads fast. Order of causes to check?

Expected answer: the sample the voice was made from (long continuous
audio gives even pace); punctuation; `<break>` pauses up to 3 s (too
many destabilise); then `speed` 0.7 to 1.2; `speed` is absent on v4.
File: `voice-settings.md`

### Q11 (expert)
A designer wants a reference clip of a famous voice in
`reference_audio_base64`. Answer?

Expected answer: refuse; it is a clone by another route, with the
impersonation and consent rules; only a clip with recorded consent.
File: `voice-design.md`

### Q12 (select)
A near-right designed voice: new design, or remix?

Expected answer: remix, one change at a time, at its default guidance
of 2; a fresh design only when casting by listening failed twice.
File: `voice-design.md`
