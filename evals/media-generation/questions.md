# Questions

Factual questions an agent must answer from the pack.

### Q1
How many attempts may one generated component have, and who may allow more?

Expected answer: Two at most. A third is the operator's decision, never the
agent's; the engine refuses it. [judgment]
File: `attempt-budget.md`

### Q2
A call ends with status nsfw. Is it a charged attempt, and what do you do
after a second one?

Expected answer: Not charged (failed and nsfw are not billed), but record it.
After a second, stop: do not reword to slip past moderation; take the
fallback. [S11][S29]
File: `attempt-budget.md`

### Q3
What header prevents a repeated network call becoming a second paid job at
Higgsfield?

Expected answer: An Idempotency-Key header on each submission; also read the
first request's status before resubmitting. [S10]
File: `attempt-budget.md`

### Q4
How long does Higgsfield keep result files, and what must be done?

Expected answer: Seven days after the request finishes; save the accepted file
to the product's store at once. [S11]
File: `attempt-budget.md`

### Q5
May an agent ask a model to draw the client's logo or a price on a pack? What
is done instead?

Expected answer: No. Words, logos, prices and Arabic lettering are laid on
later by the template renderer from the client's files; leave clean space in
the request. [judgment]
File: `never-in-a-request.md`

### Q6
A brief asks for a clip of the client's real coffee bag. Which route?

Expected answer: Start from the client's photo: make and accept a still, then
animate it with an image-to-video mode. Text to video is not used for a real
product. [judgment]
File: `video-from-image.md`

### Q7
What is the order of fields in Seedance 2.0's advanced prompt formula?

Expected answer: Precise subject, action details, scene and environment,
lighting and colour tone, camera movement, visual style, image quality,
constraints. [S23]
File: `video-from-text.md`

### Q8
What does the Seedance guide say about timings such as 0 to 3 seconds inside a
prompt?

Expected answer: Precise timing is unstable and may cause abnormal generation;
set length in the field and let pacing follow the plot. [S23]
File: `video-from-text.md`

### Q9
What is Kling's text-to-video prompt formula?

Expected answer: Subject (with description) plus subject movement plus scene,
with optional camera language, lighting and atmosphere. [S26]
File: `video-from-text.md`

### Q10
Why does Google's guide advise a colon, not quotation marks, before spoken
words in a video prompt?

Expected answer: Quotation marks can make the model render the words as text
in the video. [S25]
File: `video-from-text.md`

### Q11
How should exclusions be phrased for Veo?

Expected answer: As a list of what not to see (for example wall, frame), not
instructions such as no walls or don't show walls. [S24]
File: `still-requests.md`

### Q12
What is the duration range of Seedance 2.0 video, and what is the Kling 3.0
range?

Expected answer: Seedance 2.0: 4 to 15 seconds. Kling 3.0: 3 to 15 seconds.
[S15][S18]
File: `video-from-text.md`

### Q13
How are multi-shot sequences set in Kling 3.0?

Expected answer: multi_shots true with 1 to 6 shot prompts, each up to 512
characters and 1 to 15 seconds; shot lengths are summed and billed. [S18]
File: `video-from-text.md`

### Q14
Which field names differ between Kling 3.0 and Kling O3 for frames?

Expected answer: Kling 3.0: image_url and last_image_url. Kling O3 first and
last frame: first_frame_url and last_frame_url. Copy from the page. [S19][S20]
File: `video-from-image.md`

### Q15
What are the reference limits of Seedance 2.0 reference to video?

Expected answer: 1 to 9 images, 1 to 3 videos, 1 to 3 audio files; audio alone
is not enough; do not mix with image_url. [S17]
File: `references-consistency.md`

### Q16
How many reference images does Marketing Studio Image take for editing?

Expected answer: Up to 16 URLs when prompt enhancement is off; with
enhancement on, a preset and one or two images, product first. [S22]
File: `still-requests.md`

### Q17
Does a seed guarantee an identical result?

Expected answer: No. ElevenLabs says determinism is not guaranteed; Soul 2
takes a seed of 1 to 1,000,000. Never promise an identical result. [S9][S21]
File: `references-consistency.md`

### Q18
Which Eleven model should a client voice-over use by default, and why might
you switch?

Expected answer: Eleven v4 by default. Switch to Multilingual v2 when v4 fails
on numbers or long-form steadiness; Flash v2.5 reads numbers worse. [S1][S6]
File: `voice.md`

### Q19
Do Eleven v4 and v3 accept SSML break tags?

Expected answer: No. Control pauses with audio tags, ellipses and text
structure. Break tags suit other models and many of them cause instability.
[S1]
File: `voice.md`

### Q20
What is the speed setting range for ElevenLabs speech?

Expected answer: 0.7 to 1.2, default 1.0; extreme values may harm quality. The
pack keeps to 0.9 to 1.1. [S1]
File: `voice.md`

### Q21
How is a brand name pronunciation fixed on Eleven v4, and how on other models?

Expected answer: On v4 write IPA inside forward slashes; phoneme tags work
only on eleven_flash_v2; otherwise alias tags or a pronunciation dictionary
(case sensitive, first match used). [S1]
File: `voice-arabic.md`

### Q22
How must prices, dates and times appear in a speech script?

Expected answer: Written as words in the language of the sentence, never
digits or numeric dates; do not leave number reading to the model.
[S1][judgment]
File: `voice-arabic.md`

### Q23
Does the provider let you select a Gulf dialect for speech?

Expected answer: Not on the pages read: Arabic (Saudi Arabia, UAE) is listed
for Multilingual v2, but no dialect selector was found. Test with a native
speaker; use MSA when unverified. [S6][judgment]
File: `voice-arabic.md`

### Q24
What happens to a clone's accent when v4 generates a different language?

Expected answer: It produces fluent speech in the target language and does not
carry over the source accent. [S2]
File: `voice.md`

### Q25
What is the length range of an ElevenLabs sound effect, and the looping option?

Expected answer: 0.1 to 30 seconds; a seamless loop option exists. [S3]
File: `sound-and-music.md`

### Q26
What five questions does an ElevenLabs music prompt answer?

Expected answer: Genre, mood, instrumentation, tempo and production era; leave
one open and the model picks the most average. [S5]
File: `sound-and-music.md`

### Q27
How do you get music with no vocals, and what is the music length range?

Expected answer: Add instrumental only to the prompt; length 3 seconds to 5
minutes. [S4][S5]
File: `sound-and-music.md`

### Q28
What does the agent do when the analysis gives no timed transcript of
generated speech?

Expected answer: Write 'speech not checked' (cannot judge) and do not accept.
[judgment]
File: `judging.md`

### Q29
What are the three fallbacks, in order of cost?

Expected answer: A template render from the client's own pictures; a simpler
shot; dropping the piece with the client told in plain words. [judgment]
File: `fallbacks.md`

### Q30
When the failure cause is the model, what is the one change?

Expected answer: Change the model, not the wording; keep everything else
identical. [judgment]
File: `second-attempt.md`

