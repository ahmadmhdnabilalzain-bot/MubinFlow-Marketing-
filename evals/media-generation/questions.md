# Questions

Factual questions an agent must answer from the pack.

### Q1
What is a piece, what is a step, and what is the rule that limits them?

Expected answer: A piece is one deliverable slot of the plan (a picture, a
clip, a voice track, a music track, a reference set). A step is one kind of
paid call inside it. Each step may be attempted twice at most, and a piece's
total actual cost may not pass twice its estimate, whichever bites first.
File: `attempt-budget.md`

### Q2
Does a multi-shot call of six shots count as six attempts? Does a batch of four?

Expected answer: No. A multi-shot call is one step and one attempt, whatever
the number of shots. A batch is always 1: never ask for four.
File: `attempt-budget.md`

### Q3
Name five kinds of paid call, besides a first generation, that count as an
attempt.

Expected answer: Edit, extend, restyle, upscale, inpaint or repairing a
section, a paid voice test line, and training a character or reference set.
Any paid call that produces or changes media counts.
File: `attempt-budget.md`

### Q4
What does not count as an attempt?

Expected answer: A call ended as failed or nsfw (not charged), a request
cancelled while queued, a 429 from a full queue, choosing a voice from free
previews, and the product's own transcription or measuring of a result.
[S11][S31]
File: `attempt-budget.md`

### Q5
A fallback simpler shot is needed for a piece whose two attempts failed. How
many fresh attempts does it get?

Expected answer: None. A fallback draws on the same piece's ceiling; steps
already spent stay spent, and if the ceiling is spent it is not made.
File: `fallbacks.md`

### Q6
How long does Higgsfield keep finished request files, and what must the agent
do?

Expected answer: Seven days is the default, not a minimum: an account may be
set from one hour to seven days, a call can shorten it, and the URL stops at
expires_at. Read expires_at and save the accepted file at once.
[S11][S30][S37]
File: `attempt-budget.md`

### Q7
What are the idempotency rules for a Higgsfield call?

Expected answer: A new unique key for each intended generation, so attempt 2
takes a new key; repeating the same request with the same key returns the
original request without a new charge; the same key with a changed body is
refused with 422; a finished request keeps its identity. [S36]
File: `attempt-budget.md`

### Q8
Where does the agent get a model's fields and defaults, and which fields are
always set explicitly?

Expected answer: From the host's parameter list for the model; the dated list
in the pack is the fallback and the sheet says so. Every field with a costly
default (tier, resolution, quality, sound, batch, duration, model id) is set
explicitly.
File: `model-parameters.md`

### Q9
May the agent upload a client's photo to get a public URL?

Expected answer: No. A client's file becomes a public address only through the
host, which gives a short-lived URL for a stored file.
File: `references-consistency.md`

### Q10
What is the first-choice route for a clip showing a pack with print?

Expected answer: Plate and composite: generate only the surface or scene with
an empty place, and the renderer sets the real cut-out photograph into it.
File: `still-requests.md`

### Q11
Which Higgsfield image and video models have a seed in their schema?

Expected answer: Soul 2 has one (1 to 1,000,000). Seedance 2.0, Kling 3.0,
Kling O3 and Marketing Studio Image have none in their schemas.
[S21][S15][S18][S20][S22]
File: `references-consistency.md`

### Q12
Do Soul 2, Marketing Studio Image or Kling have a negative-prompt field? What
is done instead?

Expected answer: No exclusion field in the schemas read; state the wanted
scene positively and do not name unwanted objects in the request. Seedance's
guide gives constraint wording inside the prompt (subtitle-free, no logo, no
watermark). [S21][S22][S19][S23]
File: `never-in-a-request.md`

### Q13
A portrait Seedance clip shows subtitles that were not asked for. What does
the model's guide say?

Expected answer: Subtitles appear more often in portrait than landscape and
cannot be avoided 100 per cent; add the constraint wording, remove non-
essential text from references, and check every result. [S23]
File: `video-from-image.md`

### Q14
What are Seedance 2.0's reference limits?

Expected answer: 1 to 9 images, 1 to 3 videos and 1 to 3 audio files; audio
alone is not enough; do not mix with image_url. [S17]
File: `references-consistency.md`

### Q15
What are Cinema Studio 4.0's reference limits?

Expected answer: At most 30 images, 10 videos and 10 audio files, 50 items in
all. [S35]
File: `references-consistency.md`

### Q16
Which field names carry the frames in Kling 3.0 and in Kling O3?

Expected answer: Kling 3.0: image_url and last_image_url. Kling O3 first and
last frame: first_frame_url and last_frame_url. [S19][S20]
File: `model-parameters.md`

### Q17
How is a loop made in video, and in music?

Expected answer: Video: same image as first and last frame with cyclical
motion, or a cross-fade in the edit. Music: length in seconds = bars x beats x
60 / BPM, cut on a bar line, no closing ending.
File: `sound-and-music.md`

### Q18
Compute the length of eight bars of 4/4 at 96 BPM.

Expected answer: 8 x 4 x 60 / 96 = 20 seconds, so music_length_ms 20000.
File: `sound-and-music.md`

### Q19
What does the pace lever look like on Eleven v4?

Expected answer: There is none: Speed and Style are not available on v4 and
SSML is not supported. Pace is set by cutting or lengthening words. [S2]
File: `voice.md`

### Q20
Which music model id must be set, and why?

Expected answer: music_v2_5. The API default is music_v1, which is deprecated.
[S38][S6]
File: `sound-and-music.md`

### Q21
How do you guarantee a music bed has no vocals?

Expected answer: Set force_instrumental true; also say instrumental only in
the prompt. [S38][S5]
File: `sound-and-music.md`

### Q22
Is language_code supported on Multilingual v2?

Expected answer: No. It is not supported for multilingual_v2 models. [S9]
File: `voice.md`

### Q23
What does the text-normalisation setting call itself, and what value for a
client script?

Expected answer: apply_text_normalization with auto, on or off; use on and
write figures as words. [S9]
File: `voice-arabic.md`

### Q24
How is a pronunciation dictionary made and attached?

Expected answer: Write a .pls lexicon, upload it to the add-from-file
endpoint, then pass up to three locators (id and version_id) on each speech
request. Searches are case sensitive and the first matching rule is used.
[S39][S9][S1]
File: `voice-arabic.md`

### Q25
Can a keyterm-primed transcript prove that a brand name was said right?

Expected answer: No. It can show the name as written even when it was said
wrongly, and it carries no diacritics. A person confirms names and prices in
Arabic. [S7]
File: `judging.md`

### Q26
List five things an agent cannot judge and must mark person to confirm.

Expected answer: Any five of: smoothness and flicker, physics, product
fidelity in motion, hands and faces across frames, cultural correctness for
the UAE, pronunciation and dialect, emotion and accent, tempo and mood of
music, cloned voice quality.
File: `judging.md`

### Q27
Is a peak at the limit fixed in editing by the agent?

Expected answer: No. It is a hard gate that fails the result. Level changes in
editing do not repair a gate fail.
File: `judging.md`

### Q28
What does Seedance's guide recommend for character references?

Expected answer: A headshot plus a full-body photo; multi-view character
sheets are not recommended because they can be read as several people. [S23]
File: `references-consistency.md`

### Q29
What must the sheet state before the first call?

Expected answer: The piece, its steps, the worst-case number of paid calls
(two per step) and the plan's estimate with the ceiling of twice that.
File: `request-sheet.md`

### Q30
DECISION: The first clip of a pack-with-print piece drifted. The obvious fix
is to re-run with a longer description of the print. What is right?

Expected answer: Do not add description. One change from the table: a shorter
length or a slower, smaller camera move, or change route or model. Better:
plate and composite so the print is the client's file.
File: `second-attempt.md`

### Q31
DECISION: Voice-over on v4 reads 22 seconds against a 20 second slot. The
obvious fix is speed 1.1. What is right?

Expected answer: Speed is not available on v4. Cut words or restructure the
script; within about 5 per cent accept and trim in editing.
File: `voice.md`

### Q32
DECISION: A client wants a 15-second sequence of five shots. The obvious route
is five clips. What is right?

Expected answer: Count the worst case: five clips mean ten calls and probably
pass the ceiling. One multi-shot call is one step and two calls at worst; or
fewer shots; or a template route.
File: `video-from-image.md`

### Q33
DECISION: The result looks right in four sampled frames. May the agent accept
a long take?

Expected answer: No. Sparse frames cannot show drift between samples; ask for
difference scores and a person confirms continuity.
File: `video-from-image.md`

### Q34
DECISION: The first attempt returned nsfw and the agent wants to soften the
wording and resubmit. Is that allowed?

Expected answer: Not as a way past moderation: the first nsfw is not charged
but the request or input touches something refused. A second nsfw means stop
and take the fallback; never probe the filter.
File: `attempt-budget.md`

### Q35
DECISION: The brief asks for the client's price in Arabic on a generated
video. The obvious route is to put it in the prompt. What is right?

Expected answer: Never ask a model for lettering. Leave clean space and let
the renderer lay the real text; if the piece is mostly words, use a template
render with no generation.
File: `never-in-a-request.md`

### Q36
DECISION: The only product photo is small and dim. Should the agent generate
the pack from it?

Expected answer: No. A poor reference is a pre-flight failure: take a template
render or ask for a new photo from a person.
File: `references-consistency.md`
