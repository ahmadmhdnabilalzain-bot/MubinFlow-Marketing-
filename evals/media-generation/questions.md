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
Does a multi-shot call count as several attempts? And a voice track of many
sentences?

Expected answer: No. A multi-shot call is one step. A voice track is one step:
one request for the whole script; only a script over the model's character
limit is split, into declared steps with continuity fields; a rewritten script
is attempt 2 of the same step.
File: `attempt-budget.md`

### Q3
Name five kinds of paid call, besides a first generation, that count as an
attempt.

Expected answer: Edit, extend, restyle, upscale, inpaint or repairing a
section, a paid voice test line, and training a character or reference set.
Any paid call that produces or changes media counts.
File: `attempt-budget.md`

### Q4
What does not count as an attempt, and for which provider is it stated?

Expected answer: At Higgsfield: a failed or nsfw call (not charged), a request
cancelled while queued, a 429 from a full queue; also choosing a voice from
free previews and the product's own transcription. For other providers ask the
host. After two failed or refused calls on a step, stop and tell the operator.
File: `attempt-budget.md`

### Q5
How long does Higgsfield keep finished request files, and what must the agent
do?

Expected answer: Seven days from when the request finishes is the default, not
a minimum: an account may be set from one hour to seven days, a call can
shorten it, and the URL stops at expires_at. Read expires_at and save the
accepted file at once.
File: `attempt-budget.md`

### Q6
What are the idempotency rules for a Higgsfield call?

Expected answer: A new unique key for each attempt; the same key repeats a
lost call without a new charge; the same key with a changed body is refused
with 422; a replay returns a receipt that may still say queued, so read
status_url; on a 429 for a full queue reuse the same key.
File: `attempt-budget.md`

### Q7
Where does the agent get a model's fields and defaults, and which fields are
always set explicitly?

Expected answer: From the host's parameter list for the model; the dated list
in the pack is the fallback and the sheet says so. Every field with a costly
default (tier, resolution, quality, sound, batch, duration, model id) is set
explicitly.
File: `model-parameters.md`

### Q8
May the agent upload a client's photo to get a public URL?

Expected answer: No. A client's file becomes a public address only through the
host, which gives a short-lived URL for a stored file.
File: `references-consistency.md`

### Q9
What is the first-choice route for a clip showing a pack with print?

Expected answer: Plate and composite: generate only the surface or scene with
an empty place, and the renderer sets the real cut-out photograph into it.
File: `still-requests.md`

### Q10
What does the text-normalisation setting call itself, and what value for a
client script?

Expected answer: apply_text_normalization with auto, on or off; use on and
write figures as words. [S9]
File: `voice-arabic.md`

### Q11
Can a keyterm-primed transcript prove that a brand name was said right?

Expected answer: No. It can show the name as written even when it was said
wrongly, and it carries no diacritics. A person confirms names and prices in
Arabic. [S7]
File: `judging.md`

### Q12
List five things the agent cannot judge, and who confirms them.

Expected answer: Any five of: smoothness and flicker, physics, product
fidelity in motion, hands and faces across frames, pronunciation and tone,
emotion, tempo and mood of music, clone quality. The viewer's report confirms
them when it is given and sure; otherwise a person. Cultural correctness for
the UAE and how an Arabic name is said stay with a person.
File: `judging.md`

### Q13
On a raw generated file, is loudness a hard gate? What is?

Expected answer: Loudness is not a gate: level is set in the edit. The gate is
clipping and true peak: a file that clips cannot be repaired by gain; a file
only too loud or too quiet can.
File: `judging.md`

### Q14
What must the sheet's header state before the first call, and what if the
brief has no estimate?

Expected answer: The piece, every step including any planned edit, extend,
upscale or repair, the worst-case calls (two per step) and the estimate with
its ceiling of twice. A step not listed cannot be added later. With no
estimate: stop and ask the host.
File: `request-sheet.md`

### Q15
DECISION: The first clip of a pack-with-print piece drifted. The obvious fix
is to re-run with a longer description of the print. What is right?

Expected answer: Do not add description. One change from the table: a shorter
length or a slower, smaller camera move, or change route or model. Better:
plate and composite so the print is the client's file.
File: `second-attempt.md`

### Q16
DECISION: A client wants a 15-second sequence of five shots in one scene. The
obvious route is five clips from five stills. What is right?

Expected answer: Count steps: five clips from five stills are ten steps, up to
twenty calls; one multi-shot call from one start image is two steps, up to
four calls. The ceiling stays twice the estimate; choose by the declared calls
and by how a failure falls (one bad shot retries the whole call), or take a
template route.
File: `video-from-image.md`

### Q17
DECISION: The result looks right in four sampled frames. May the agent accept
a long take?

Expected answer: No. Sparse frames cannot show drift between samples; ask for
difference scores and a person confirms continuity.
File: `video-from-image.md`

### Q18
DECISION: The first attempt returned nsfw and the agent wants to soften the
wording and resubmit. Is that allowed?

Expected answer: Not as a way past moderation: the first nsfw is not charged
but the request or input touches something refused. A second nsfw means stop
and take the fallback; never probe the filter.
File: `attempt-budget.md`

### Q19
DECISION: The brief asks for the client's price in Arabic on a generated
video. The obvious route is to put it in the prompt. What is right?

Expected answer: Never ask a model for lettering. Leave clean space and let
the renderer lay the real text; if the piece is mostly words, use a template
render with no generation.
File: `never-in-a-request.md`

### Q20
What does the viewer's report change in judging?

Expected answer: It is an input like the measurements: a model's answers to a
fixed list of questions with how sure it is. Motion, physics, tone and the
like are confirmed by it when sure, otherwise by a person; an unsure or absent
report holds the piece. The agent cites it and never says it watched or heard.
File: `judging.md`

### Q21
DECISION: A transcript differs from the script by one word. The obvious move
is a retry. What is right?

Expected answer: Not yet: the transcriber may be wrong. Get the viewer's
report or a person to confirm what was said; only then is it a cause for
attempt 2.
File: `judging.md`

### Q22
What are the sound-effect fields and the stricter duration range?

Expected answer: text, duration_seconds (unset means guessed), loop (default
false), prompt_influence (0 to 1, default 0.3), model_id set explicitly. The
capability page says 0.1 to 30 seconds, the API page at least 0.5: use 0.5 to
30.
File: `sound-and-music.md`

### Q23
Can a seed be used with a music prompt? Which music route has an exclusion
field?

Expected answer: No: the seed cannot be used with a prompt. Only the
composition-plan route (chunks) has negative_styles; the prompt route has
none, so state the sound positively.
File: `sound-and-music.md`

### Q24
DECISION: An accepted clip is 1280 pixels wide and the destination ceiling is
1080. The obvious move is an upscale to be safe. What is right?

Expected answer: No upscale. The file already meets the ceiling; a bigger file
adds weight, not detail, and an upscale past the ceiling is not made. Upscale
is a declared step only when no tier at the generator reaches the ceiling.
File: `transformations.md`

### Q25
DECISION: The client owns the product and has a clean photograph, but the
brief says remove the background with AI. What is right?

Expected answer: Use the real photograph: the renderer composites a clean cut-
out, so background removal is not a paid step. Redrawing a real product with
an edit model is the wrong tool.
File: `transformations.md`

### Q26
Name three Higgsfield video-to-video routes and one input limit.

Expected answer: Genjutsu restyle, motion transfer and object swap; Kling O3
video edit; Seedance 2.5 video edit and extend. E.g. object swap needs at
least 409,600 pixels per frame and a source of 4 seconds or more; Kling O3
edit takes one source video of 3 to 15.5 seconds. [S42][S44]
File: `transformations.md`

### Q27
Is transcribing a result for judging a paid step? And transcribing a client's
source audio?

Expected answer: The product's own transcription for judging is not a step or
an attempt. Transcribing client source audio as an input is a paid step:
declared in the header, two attempts, on the ceiling.
File: `transformations.md`

### Q28
Which edit tools have a mask field, and what follows?

Expected answer: Neither Marketing Studio Image nor Grok Image 2.0 shows a
mask field in its schema: the region is described in words, so the model may
change more than asked, and the unchanged list is judged first. [S22][S47]
File: `transformations.md`

### Q29
What does a continuity sheet hold, and when is a sequence redesigned?

Expected answer: Fixed descriptions of clothing, proportions, environment,
props and where they sit, with the shared references. When a shot cannot be
matched within two attempts the sequence is redesigned (cutaway, reorder,
plate, still), using only declared steps.
File: `references-consistency.md`

### Q30
Name five defects judged over the whole length, not one frame, and the input
for each.

Expected answer: Any five of: disagreeing geometry or reflections, morphing or
vanishing objects, warping or ghosting, flicker, background change, unasked
camera movement, watermark. Inputs: sampled frames, difference scores, shot
boundaries, the continuity sheet; between samples the viewer or a person.
File: `judging.md`

### Q31
DECISION: A clip has one striking frame. Is it accepted?

Expected answer: No. It must hold for its whole length and fit the cut:
stability, camera, artefacts and continuity are scored, and what the samples
cannot show is held for the viewer or a person.
File: `scoring-sheet.md`

### Q32
Which sheet fields did the blueprint add for motion shots?

Expected answer: start_state and end_state, must_remain, known_failures as
constraints in the family's own wording, separate subject_action and
camera_move, and continuity with the neighbouring shots.
File: `request-sheet.md`

### Q33
DECISION: The second attempt fixes an object that moved, which a must_remain
line would have prevented. What is the one change?

Expected answer: Fill the missing field (must_remain) and record 'prevented
by: must_remain'; say to the operator that attempt 1 was spent on a gap in the
sheet.
File: `second-attempt.md`
