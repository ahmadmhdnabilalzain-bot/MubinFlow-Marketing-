# D55 questions: gemini

Files raised 2026-12-14. (select) marks selection questions.

### Q1
When must the Files API be used, and for a PDF?

Expected answer: When the whole request passes 100 MB; PDF 50 MB.
File: `files-api.md`

### Q2
(select) A 2 MB logo reference: inline or Files API?

Expected answer: Inline; the Files API adds a poll for nothing.
File: `files-api.md`

### Q3
Can you download a file you uploaded?

Expected answer: No; only files the model generated, and uploads are deleted
  after 48 hours.
File: `files-api.md`

### Q4
What does `store=false` cost you?

Expected answer: Server-side state: previous_interaction_id and background mode
  need the store.
File: `interactions-api.md`

### Q5
(select) Confidential client footage: stateful or stateless?

Expected answer: Stateless with store=false, resending context.
File: `interactions-api.md`

### Q6
Why check output types before chaining models?

Expected answer: A later model must accept the earlier model's output
  modalities.
File: `interactions-api.md`

### Q7
What closes a Live socket after 120 seconds of silence?

Expected answer: Client inactivity: close code 1008, no warning.
File: `live-api.md`

### Q8
(select) A finished ad voice-over: Live or TTS?

Expected answer: TTS or ElevenLabs; Live cannot re-run a take deterministically.
File: `live-api.md`

### Q9
Why not hold a kiosk session open?

Expected answer: Idle time closes it; open one session per visitor.
File: `live-api.md`

### Q10
How many tokens does a Gemini 4 foreground call return at most?

Expected answer: 65,536; more needs background or client hops, to 1,048,576
  minus input.
File: `long-media.md`

### Q11
(select) A 2-hour transcript: one answer or split?

Expected answer: Split by time ranges, then merge.
File: `long-media.md`

### Q12
Why is long decode wrong for latency-bound work?

Expected answer: It can run for several minutes.
File: `long-media.md`

### Q13
How long are Lyria 3 Clip and Lyria 3.5 outputs?

Expected answer: Clip 30 seconds; 3.5 a couple of minutes.
File: `music-guide.md`

### Q14
(select) A cue the client will revise many times: Lyria 3.5?

Expected answer: No; it has no multi-turn editing; use the ElevenLabs music
  route.
File: `music-guide.md`

### Q15
What happens to real-time Lyria on 15 December 2026?

Expected answer: It shuts down with no automatic rerouting.
File: `music-guide.md`

### Q16
What duration range and default does Omni take?

Expected answer: 3 to 15 seconds, default 10.
File: `omni-generate.md`

### Q17
(select) A first and last frame at 12 seconds: allowed?

Expected answer: No; it returns an invalid argument error; keep it to 10
  seconds.
File: `omni-generate.md`

### Q18
How many reference images per request?

Expected answer: Up to 6, up to 3 per character for 2 characters.
File: `omni-generate.md`

### Q19
Is Carbon on the Free tier?

Expected answer: No; and every thinking token is billed.
File: `platform-map.md`

### Q20
(select) Cut cost on a long task: lower thinking or max_output_tokens?

Expected answer: Lower the thinking level; a small cap truncates and still
  bills.
File: `platform-map.md`

### Q21
Which image models reject `max_output_tokens`?

Expected answer: The Nano Banana models.
File: `platform-map.md`

### Q22
What does a unary TTS call return?

Expected answer: A complete WAV, 24 kHz mono 16-bit.
File: `speech-generation.md`

### Q23
(select) Streaming for a live read: what must you add?

Expected answer: A container; chunks are headerless raw PCM.
File: `speech-generation.md`

### Q24
What does a custom voice need?

Expected answer: Reference and consent audio.
File: `speech-generation.md`

### Q25
What is the default level on Neon and Hydrogen?

Expected answer: high; Carbon defaults to medium.
File: `thinking-and-output.md`

### Q26
(select) A caption task: which level?

Expected answer: minimal or low.
File: `thinking-and-output.md`

### Q27
What does a too-small max_output_tokens do?

Expected answer: Truncates with status incomplete and still bills thinking.
File: `thinking-and-output.md`

### Q28
Per what are Gemini rate limits applied?

Expected answer: Per project, not per key.
File: `errors-and-recovery.md`

### Q29
(select) A 429 at 23:00 UAE time on the daily limit: wait until?

Expected answer: Midnight Pacific time, when RPD resets.
File: `errors-and-recovery.md`

### Q30
Which error can mean billing is off?

Expected answer: 400 failed_precondition.
File: `errors-and-recovery.md`

### Q31
What does Carbon cost per million tokens on paid?

Expected answer: USD 4.00 input and 20.00 output, thinking included.
File: `prices-and-quotas.md`

### Q32
(select) Batch for a client waiting on a result?

Expected answer: No; batch saves 50% but is not for waiting work.
File: `prices-and-quotas.md`

### Q33
Does a second API key raise quota?

Expected answer: No; limits are per project.
File: `prices-and-quotas.md`

### Q34
Which model offers 512px and which 8K?

Expected answer: 512px: Gemini 3.1 Flash Image; 8K: Nano Banana 3.
File: `nano-banana.md`

### Q35
(select) Promise a client a watermark-free image?

Expected answer: No; every image carries SynthID.
File: `nano-banana.md`

### Q36
How many reference images?

Expected answer: Up to 14.
File: `nano-banana.md`

### Q37
How much of a video does extension use as context?

Expected answer: The last 10 seconds.
File: `omni-faults.md`

### Q38
(select) A character left before the last 10 seconds: fix?

Expected answer: Name the character again in the extension prompt.
File: `omni-faults.md`

### Q39
Can extension prepend or edit the middle?

Expected answer: No; it appends only.
File: `omni-faults.md`

### Q40
Does the Gemini TTS page name a dialect setting?

Expected answer: Not relevant: Gemini TTS is never given Arabic (4mn).
File: `arabic-and-gulf.md`

### Q41
(select) Brief a track in a singer's voice?

Expected answer: No; artist-voice prompts are blocked.
File: `arabic-and-gulf.md`

### Q42
Who measures Arabic accuracy?

Expected answer: The agency's gulf-reader check; the pages give no figure.
File: `arabic-and-gulf.md`
