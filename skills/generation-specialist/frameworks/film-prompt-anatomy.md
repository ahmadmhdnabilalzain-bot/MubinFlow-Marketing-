# Film prompt anatomy: Seedance 2.5, mode by mode

Verified: 2026-12-06

Use when writing the `promptData` of a film asset. The maker's guide says
to choose the mode before the prompt, because each mode has its own input
and output contract [S23][S7]. Not for pictures
([picture prompt anatomy](picture-prompt-anatomy.md)).

See also: [film lessons](film-lessons.md).

## The core formula

Subject + action or event + scene and environment + visual style + camera
movement or cut + audio; every part after the first two is optional [S7].
Runware's reading of the same model: five layers, the shot, the subject, the
action, the light and the audio; each clause becomes a directive, and
dropping a layer hands that decision to the model's default [S8].

- Name the shot first. A shot clause up front reserves motion for the
  camera; without it the model animates the subject to avoid a static
  frame [S8].
- Camera and subject are two axes: one clause for the move, one for the
  action. Keep to one dominant action arc per clip [S8].
- Length: detail drops out past a few hundred well-chosen words; cut what
  does not carry the shot [S8][judgment].
- Audio is a real input: say what is heard, or the model fills it in [S8].
  When a separate sound bed will be laid, set the audio field off; do not
  write "no sound" in the prompt [S23]. (A third-party guide says the
  blunt mute works; the platform's own guide is followed here [S8][S23].)
- No subtitles: the model may caption dialogue on its own, so end the
  prompt with "no subtitles, no on-screen text" [S8].
- Generation parameters (ratio, length, resolution) are fields, not words
  in the prompt [S7]. The plan block lists the ratio as a setting; the
  prompt never carries it (one rule: [method N6](prompt-method.md)).
- Speech: every spoken line is in quotes with its language, and for
  Arabic the dialect named in the same line (Khaleeji or
  standard) [judgment; `scores-hs-method.md` PM3].
- The guide's marks, when sound must be told apart from picture: music in
  round brackets, a sound effect in angle brackets, dialogue in braces,
  an on-screen caption in square corner brackets [S7]. Use the brackets
  for audio only; the caption mark is never used here (no words on
  screen).

## Words do not set the output

Read 2026-12-11 from `docs/benchmarks/makers/video-kling.md`.

- Ratio, length, resolution, HDR and "4K" written in the prompt change
  nothing: a set field beats the prompt, and Kling 4.0 reads "4K" or
  "HDR" in words as no instruction. Set the field; leave the words out.
- Ratio is a field (or the still's own shape); the prompt never
  carries it. With `adaptive` on Kling 4.0 a ratio named in the prompt
  does win, so use a real ratio value instead.
- On-screen words, dates and names are not asked of the model: the
  designer sets them in post over the finished clip.
- Name every input by `@id` and give it a job: "keep the room of
  @image_1", "pace of @video_1, not its background". For keyframes,
  state the order in the plan and keep it in the `contents[]` order.

## Mode 1: image to video

The picture sets framing, subject and look; the prompt says only what
moves and how the camera behaves. The prompt is optional [S11]; write one
anyway, short. Pattern: "Keep the framing and the product unchanged. The
camera slowly pushes in. Steam rises from the cup. No other movement."
End frame: `end_image_url` (API; on the host `end_image`, in
`omni_reference` only) fixes the ending; both frames share one aspect
ratio or the last frame stretches; the first frame sets the ratio [S7][S11].
Describe each anchor separately, never "images 1 and 2 are first and last"
as one sentence [S7].

## Mode 2: reference to video

Every reference gets a role in the prompt, and a statement of what not to
take from it (people, background) [S7]. Bind each subject to its
reference one by one, group by type (characters, props, scenes, motion and
audio), add a profile for a subject used in several scenes, and select
references by scene instead of loading all at once [S7]. Do not write "images
1 to 4 define four characters"; state which image is which [S7]. Prefer
1 to 8 distinct subjects in images; 5 to 10 seconds per subject video
[S7]. See [reference roles](reference-roles.md).

## Mode 3: text to video

A nonblank prompt is required; no media inputs [S10]. Use only where no
still can exist; all of the look is left to the model [judgment]. Write the
five layers, one action arc, a duration that counts the beats [S8].

## Longer clips: stages and end states

Divide the story into consecutive stages; give each stage one primary state
change and say what is visible at its end; then a block "maintain
consistency" for identity, number of characters, clothing, prop ownership
and direction [S7]. Time ranges allocate pacing, one-second granularity,
continuous, no overlaps; they are budgets, not edit points; too little in a
range leaves the model free, too much cuts hard or drops a beat [S7][S8].
Do not ask for "three actions in one second" [S7]. For a stage with a
high point, state the peak frame and the final image as two lines, so
the model has a target and a stop [to test; RP1, RP4].

## Edit and extend

- Edit: one sole editing master, the edit scope, the target, the content
  to keep; give no duration; the aspect ratio and length (within about 0.3
  seconds) follow the source [S13][S7]. Frame-level overlap is not
  guaranteed [S7].
- Extend forward: describe the last frame's state first, then what happens
  next; the new first frame continues the old last frame [S7][S14].
- Extend backward: describe what happened before, then fix the source's
  first frame as the explicit end state of the new part; materials that
  should appear only later are named as "must not appear early" [S7].
- Extending an extension drifts: extend once or twice, then re-anchor
  with a fresh start frame [S23].
- Keep each subject "the same continuous instance": do not duplicate or
  split it [S7].

## Emotion and performance

Give two to four visible or audible cues: eyes, brows, mouth, breathing,
gaze, hands, not only the word "tense" [S7].

## Keyframes, storyboards, blockouts

A multi-keyframe sequence ("use image 1 to N as keyframes in this order")
controls stage order, not every frame; independent keyframe images align
better than a collage [S7]. A storyboard grid shares order and rough
composition, at most 15 panels, clean line art, few labels [S7]. A coarse
blockout gives paths and cuts only; a fine blockout is re-rendered in new
materials; remove path lines and axes from either [S7].

## When the standard prompt is wrong

- Timestamps for a frame-accurate beat: not possible; cut it in the edit
  [S7].
- A sign, a price, a figure or a pack's lettering in motion: never
  generated; the renderer or a composite lays it on [S7].
- A prompt that worked on Seedance 2.0 pasted into 2.5: re-test; the
  contracts differ [S23].

## Choosing

Pick the mode before the prompt:

- You hold the first frame and it must stay (a product, a place): image
  to video. The still fixes the look; the prompt gives only motion.
- You hold several references with roles (a person, a place, a
  motion): reference to video; each reference needs a role and a
  "do not take" line.
- Nothing is held and the idea is open: text to video, short, as a
  look test only; it carries the most drift.
- A film longer than one clip: stages with end states, then cut cues
  ([cut cues](cut-cues-and-carry-over.md)).
- Near alternative: edit or extend an existing clip. Right when most
  of it is good; wrong when its fault is the subject.

## Decision rule

If the product or place must be true, never choose text to video.
If the brief names a camera move the mode cannot hold, simplify the
move in the brief before spending on attempts.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Veo 3.1 preview models (veo-3.1-generate-preview and the fast and lite ones)
  were shut down on 22 October 2026 in the Gemini API; Google points to Gemini
  Omni Flash (gemini-omni-1.2-flash), 3 to 15 s with native audio [S16406].
- Kling 3.0 image to video: prompt shots as shot n, seconds, words; 1 to 6
  shots, each at least 1 s, summing to the total, 512 characters a shot; up to
  3 Elements written @name, no name inside another; first frame at least 300
  px, up to 50 MB, ratio 1:2.5 to 2.5:1; a last frame needs a first; 720p,
  1080p or 4k, 3 to 15 s, audio native or off [S16410].
- Runway lists 78 models by id, among them kling_4 (3 to 30 s, 720p or 1080p)
  and gemini_omni_flash_1.2 (360p to 4K) [S16409]; per-second credits include
  kling3.0_pro 12 (17 with audio), veo3.1 20 (40 with audio), seedance2_5 480p
  20 [S16408].
