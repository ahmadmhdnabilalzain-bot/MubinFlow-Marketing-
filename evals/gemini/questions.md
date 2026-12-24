# Questions

Factual questions an agent must answer from the pack.

### Q1
Which model writes the film note, and where is it changed?

Expected answer: `gemini-3.8-flash`, set in `tools/lib/motion-gemini.mjs`;
change it
there, not by hand.
File: `platform-map.md`

### Q2
Does Gemini make films for a client?

Expected answer: No. Gemini watches and describes a finished film. Film is Muse
Video
2.0 or Happy Wan (4pa).
File: `boundaries.md`

### Q3
What must the video note hold?

Expected answer: Every fixed section: opening, timeline, people and objects,
camera
and motion, on-screen text, sound and speech, ending; plus each
archetype by time range with its sheet, or the code refuses it.
File: `note-recipe.md`

### Q4
What length and timeline must a note meet?

Expected answer: At least 300 words, plus 150 for every 10 seconds after the
first 20,
and no timeline gap over 2 seconds (4os).
File: `note-recipe.md`

### Q5
A note says "the shot is good". What is wrong?

Expected answer: A note describes and never judges: discard the sentence and
keep the
description.
File: `note-recipe.md`

### Q6
Who reads an Arabic caption shown in the film?

Expected answer: Claude, from a cropped still. The note lists on-screen text
with its
time and never translates or corrects it (4ox, 4mn).
File: `note-recipe.md`

### Q7
The note and the code disagree on a cut's time. Which stands?

Expected answer: The code's figure; the note's claim is marked "not matched".
File: `figures-in-code.md`

### Q8
Should the note be asked how many cuts a film has?

Expected answer: No. Counts, durations and loudness come from the figures the
code
measures; the note describes content.
File: `figures-in-code.md`

### Q9
May frames be sent to Claude to double check a note?

Expected answer: No. Claude never receives frames cut from the film (4ox).
File: `figures-in-code.md`

### Q10
When is a note made again?

Expected answer: Only when the film changes; an unchanged file reuses its note.
File: `reference-notes.md`

### Q11
What is stored with a note?

Expected answer: The model string, the date and the usage fields, under the
film's id,
with the code's figures beside it.
File: `reference-notes.md`

### Q12
The client's record does not allow the film to leave. What now?

Expected answer: No note is made, and the agent says so.
File: `reference-notes.md`

### Q13
A note falls short of the minimum. What happens?

Expected answer: Redo it once with the missing sections named; a second miss is
reported.
File: `note-recipe.md`

### Q14
Is a note shown to a client as a verdict?

Expected answer: No. It is the agency's working file and never reaches a public
file.
File: `reference-notes.md`

### Q15
May Gemini make the music or the voice of a film?

Expected answer: No. Sound stays with ElevenLabs (4be).
File: `boundaries.md`

### Q16
May Arabic text be pasted into a Gemini call?

Expected answer: No. Remove it and send the crop to Claude (4mn).
File: `boundaries.md`

### Q17
What are the three Gemini 4 reading models and their prices per million tokens?

Expected answer: Carbon USD 4 in and 20 out; Neon 3 and 15; Hydrogen 1.50 and
7.50. Carbon and Neon have no free tier.
File: `platform-map.md`

### Q18
What happens to gemini-4-argon?

Expected answer: Deprecated; from 15 December 2026 requests route to Carbon at
Carbon rates.
File: `platform-map.md`

### Q19
How is a film sampled and tokenised in static mode?

Expected answer: 1 frame a second, audio at 1 kbps, a timestamp each second;
about 100 tokens a second at default resolution, about 300 at high.
File: `watch-and-hear.md`

### Q20
What fps range and clip settings can a static film part carry?

Expected answer: `processing` with `fps` in (0, 24], `start_offset` and
`end_offset` as second strings, `content_layers` of frames, audio, transcript.
File: `watch-and-hear.md`

### Q21
When is agentic video understanding right?

Expected answer: Long films (over 5 to 10 minutes) and targeted queries; up to
88 percent fewer tokens. Short films and broad questions should stay static.
File: `watch-and-hear.md`

### Q22
How do you make the viewer's answer follow a schema?

Expected answer: Use `response_format` with type text, mime_type
application/json and a schema; some constraints such as minLength are ignored,
minItems and maxItems are enforced.
File: `interactions-api.md`

### Q23
How long are interactions stored and how are they removed?

Expected answer: Paid tier 55 days (project can set 7, 14, 28), free tier 1
day; use the delete method or AI Studio logs; `store=false` stops storage.
File: `interactions-api.md`

### Q24
What are Files API storage limits?

Expected answer: Files kept 48 hours, 20 GB a project, 2 GB a file on the
Files page; you cannot download uploaded files but can download model-made
ones.
File: `files-api.md`

### Q25
Which errors must never be retried?

Expected answer: 400, 402 (prepay depleted) and 403. Retry 408, 429 and 5xx
with exponential backoff and jitter.
File: `errors-and-recovery.md`

### Q26
What does a 429 from quota_exceeded differ from rate_limit_exceeded?

Expected answer: quota_exceeded is the daily quota (resets at midnight
Pacific); rate_limit_exceeded is a per-minute or per-second limit.
File: `errors-and-recovery.md`

### Q27
How does Google treat paid and free content?

Expected answer: Paid: not used to improve products, logged briefly for abuse
detection. Free: used to improve products and human reviewers may read it.
File: `terms-and-rights.md`

### Q28
Who owns generated content under the terms?

Expected answer: Google does not claim ownership; it may generate the same or
similar content for others, so no exclusivity can be promised.
File: `terms-and-rights.md`

### Q29
What watermark do outputs carry?

Expected answer: SynthID, an invisible mark on Google-made media; no
API call to check it was found (`synthid.md`).
File: `terms-and-rights.md`

### Q30
What does Nano Banana 3 add and when was it released?

Expected answer: Native alpha, layer decomposition, segmentation, 8K,
upsampling, layered SVG, mask editing; released 8 December 2026.
File: `nano-banana.md`

### Q31
What does an image cost at 1K, 2K, 4K and 8K on Nano Banana 3?

Expected answer: USD 0.0336, 0.0504, 0.113 and 0.3402 (1,120; 1,680; 3,780;
11,340 tokens at USD 30 per million).
File: `nano-banana.md`

### Q32
What does `background: transparent` do with JPEG?

Expected answer: It forces a transparent PNG; JPEG returns 400
INVALID_ARGUMENT. Avoid 'white background' wording to prevent fringes.
File: `nano-banana.md`

### Q33
Which fields does the product's viewer not use that the platform documents?

Expected answer: response_format JSON schema, system_instruction, reported
usage, processing settings, thinking_level and max_output_tokens,
service_tier, retries.
File: `adapters-today.md`

### Q34
A client asks for a short film from Gemini. What is the answer?

Expected answer: Gemini makes no film: say which rule and route it to Muse Video
2.0
or Happy Wan (4pa).
File: `boundaries.md`

### Q35
When does the viewer's price table go stale?

Expected answer: Read 2026-12-06 with a 30-day limit: it refuses to call after
5 January 2027.
File: `adapters-today.md`

### Q36
What can a 1 fps viewer not judge?

Expected answer: Frame rate, judder, strobing and flicker, loudness, flashing
safety: measure these with computed tools.
File: `watch-and-hear.md`

### Q37
What is the price of a Lyria 3.5 song and when does lyria-realtime-exp shut
down?

Expected answer: USD 0.08 a song; the realtime model shuts down 15 December
2026 with no rerouting.
File: `audio-models.md`


### Q38
What are Gemini 4 Hydrogen's default thinking level and the levels Carbon
supports?

Expected answer: Hydrogen and Neon default to `high` (low, medium, high,
xhigh). Carbon defaults to `medium` (low, medium, high). `minimal` is not
supported on Gemini 4.
File: `platform-map.md`
