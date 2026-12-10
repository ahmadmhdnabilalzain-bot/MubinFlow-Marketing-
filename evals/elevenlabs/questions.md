# Questions

Factual questions an agent must answer from the pack `elevenlabs`.

### Q1
Which model id does the speech reference use when `model_id` is left
out, and which defaults do the dialogue, music and sound endpoints use?

Expected answer: speech `eleven_multilingual_v2`; dialogue `eleven_v3`;
music `music_v1`; sound effects `eleven_text_to_sound_v2`. Name the model
in every request.
File: `models-and-limits.md`

### Q2
When are `music_v1` and `eleven_text_to_sound_v2` removed?

Expected answer: `music_v1` on 2027-01-31 and `eleven_text_to_sound_v2`
on 2027-03-01.
File: `models-and-limits.md`

### Q3
What do the models page and the pricing FAQ say about the request limit
of `eleven_v4`, and what does the pack advise?

Expected answer: the models table says 100,000 characters (a changelog
entry of 2026-11-23 agrees), the pricing FAQ says 10,000. Plan to
10,000 and split at sentence ends.
File: `models-and-limits.md`

### Q4
Which voice settings does Eleven v4 not offer, and does it support SSML?

Expected answer: no Style slider and no Speed slider; it uses Stability
and Similarity only; SSML is not supported.
File: `voice-settings.md`

### Q5
What is the documented range of the `speed` setting, and its default?

Expected answer: 0.7 to 1.2, default 1.0; extreme values may reduce
quality; not available on v4.
File: `voice-settings.md`

### Q6
Which two voice-setting defaults does the speech reference give?

Expected answer: `stability` 0.5 and `similarity_boost` 0.75
(`style` 0, `speed` 1, `use_speaker_boost` true).
File: `voice-settings.md`

### Q7
How many pronunciation dictionary locators may one speech request carry,
and how are they applied?

Expected answer: up to 3, applied in order; `version_id` is optional and
the latest version is used when absent.
File: `normalisation-and-pronunciation.md`

### Q8
In a pronunciation dictionary, how does matching work?

Expected answer: case-sensitive; the dictionary is read from the start
and only the first matching replacement is used; only phoneme and alias
replacements are supported.
File: `normalisation-and-pronunciation.md`

### Q9
How is IPA written for Eleven v4, and which models take SSML phoneme
tags?

Expected answer: IPA between forward slashes inside double quotes, with
stress marks; phoneme tags work on `eleven_flash_v2` only, per the page.
File: `normalisation-and-pronunciation.md`

### Q10
What is the dialogue endpoint's limit on voices and on text for reliable
output?

Expected answer: at most 10 unique voice ids; keep total text at or
below 2,000 characters per request.
File: `dialogue.md`

### Q11
How does the number of open dialogue WebSockets compare with ordinary
concurrency, and what error comes when the pool is full?

Expected answer: each open connection holds a dialogue session from a
separate pool (Free 14, Starter 21, Creator 35, Pro 70, Scale and
Business 105); `too_many_concurrent_requests`.
File: `dialogue.md`

### Q12
What is the length range of a sound effect on the API reference, and
where does the overview differ?

Expected answer: 0.5 to 30 seconds on the API; the overview says 0.1 to
30. Keep 0.5.
File: `sound-effects.md`

### Q13
What are the `prompt_influence` default and range for sound effects?

Expected answer: default 0.3, range 0 to 1; higher follows the prompt
more literally and varies less.
File: `sound-effects.md`

### Q14
What does the music compose reference say about `seed` and
`force_instrumental`?

Expected answer: `seed` cannot be used with `prompt` (it is for plans);
`force_instrumental` works only with `prompt`. The adapter refuses a seed.
File: `music-api.md`

### Q15
What are the limits of a composition plan?

Expected answer: up to 30 chunks; total 3 seconds to 10 minutes; each
chunk 3 to 120 seconds; up to 50 positive and 50 negative styles; at
most 30 lines of 200 characters per chunk text.
File: `music-api.md`

### Q16
What conflicting maximum lengths exist for generated music?

Expected answer: the compose reference accepts up to 600,000 ms; the
overview and pricing say 5 minutes; the plan guide says 10 minutes.
Plan to 300 seconds.
File: `music-api.md`

### Q17
Which music prompts break the music terms?

Expected answer: any artist or songwriter name, song or album title,
publisher or label name, or a distinctive portion of a song's lyrics.
File: `terms-and-rights.md`

### Q18
Which uses does Exhibit A of the music terms exclude on standard plans?

Expected answer: film, TV, radio and Studio Games; Enterprise Music
covers all commercial use.
File: `terms-and-rights.md`

### Q19
From which plan is music streaming distribution permitted, and which
plans need attribution?

Expected answer: Creator and above may distribute on streaming platforms;
only Free requires attribution (denote Eleven Music).
File: `terms-and-rights.md`

### Q20
Who may use the Scale and Business plans for music, by headcount?

Expected answer: Scale: individuals or organisations with fewer than 10
employees; Business: fewer than 50; the lower plans are individual use
only.
File: `terms-and-rights.md`

### Q21
What may ElevenLabs do with content you submit, and how do you opt out
of training?

Expected answer: a perpetual, irrevocable, non-exclusive, sub-licensable
licence to use content to provide and improve the services and develop
new ones; opt out of training in the Data use menu of Terms and Privacy,
which is not retroactive.
File: `terms-and-rights.md`

### Q22
Can the free plan be used for client work?

Expected answer: no; free users may use the services for non-commercial
purposes only.
File: `terms-and-rights.md`

### Q23
What are the list prices of v4 speech, v4 Turbo, music, sound effects and
voice isolation?

Expected answer: v4 USD 0.08 per 1,000 characters; v4 Turbo 0.04; music
0.15 a minute (plus 1.50 per finetune); sound effects and voice
isolation 0.12 a minute each.
File: `pricing-and-quotas.md`

### Q24
How many v4 characters does each plan include, and what are the plan
prices?

Expected answer: Free 10,000; Starter 75,000 (USD 6); Creator 275,000
(22); Pro 1,238,000 (99); Scale 3,738,000 (299); Business 12,375,000
(990).
File: `pricing-and-quotas.md`

### Q25
What is the Pro plan's concurrency for Multilingual v2, Flash, music and
sound effects?

Expected answer: 10, 20, 2 and 6.
File: `pricing-and-quotas.md`

### Q26
What do the two 429 codes mean and what should be done for each?

Expected answer: `rate_limit_exceeded`: back off with growing delays;
`concurrent_limit_exceeded`: wait for running requests to finish.
File: `errors-and-recovery.md`

### Q27
What does `insufficient_credits` map to and how should the agent react?

Expected answer: HTTP 402 `payment_required`; stop and report, do not
retry.
File: `errors-and-recovery.md`

### Q28
Which models does the product's adapter offer for voice, music and
sound, and which does it refuse?

Expected answer: voice `eleven_v4` (v4 Turbo and Multilingual v2
refused); music `music_v2_5` and `music_v2` (`music_v1` refused); sound
`eleven_text_to_sound_v3` (v2 refused).
File: `adapter-and-gaps.md`

### Q29
What does the adapter refuse for music and for sound requests?

Expected answer: music: non-mp3, no length, under 3 or over 300 seconds,
a seed; sound: non-mp3, no length, outside 0.5 to 30 seconds, a seed.
File: `adapter-and-gaps.md`

### Q30
Name five things the adapter cannot do for speech today.

Expected answer: any of: voice settings, previous/next text or request
ids, pronunciation dictionaries, text normalisation control, audio
effects, other formats, Gulf form, Turbo, dialogue, cloning, isolation.
File: `adapter-and-gaps.md`
