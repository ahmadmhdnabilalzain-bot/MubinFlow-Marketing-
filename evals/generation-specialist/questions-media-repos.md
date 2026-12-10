# Questions (media repositories): generation-specialist

Factual questions an agent must answer from the cookbook parts. The
expected answer and the file that holds it follow each question.

### QM1
Which Seedance 2.5 field exists only for one mode, what are its values,
and what happens to duration and ratio in the edit mode?

Expected answer: `extension_mode`, forward or backward, required for
`video_extension` and not allowed elsewhere. `video_edit` ignores duration
and ratio and bills the length of the source video [S83].
File: `frameworks/higgsfield-cookbook-2.md`

### QM2
What does Seedance 2.5's text-to-video mode take as media, and where may
start and end frames go?

Expected answer: No media at all. Start and end frames are allowed only in
the reference mode (`omni_reference`) [S83].
File: `frameworks/higgsfield-cookbook-2.md`

### QM3
You write "animated GIF" into a GPT Image 2.6 prompt. What comes back and
what is the fix?

Expected answer: A PNG. Set `output_format` to gif before the first job
(size, frame count and frame time are optional). SVG takes no reference
image [S80].
File: `frameworks/higgsfield-cookbook.md`

### QM4
Which Marketing Studio modes accept a hook and a setting, and what cannot
be combined with them?

Expected answer: `ugc`, `ugc_how_to`, `ugc_unboxing`, `product_review`
and `ugc_virtual_try_on`. Not with an ad reference, and weak without a
product [S80].
File: `frameworks/higgsfield-cookbook-3.md`

### QM5
How many photos train a Soul and what makes a set weak?

Expected answer: Five to twenty, eight to twelve best, varied angle, light
and expression. Weak: groups, sunglasses, hats, heavy filters, one pose
repeated, fewer than five [S80][S81].
File: `frameworks/higgsfield-cookbook-3.md`

### QM6
What are Seed Audio's reference rules and its prompt shape for a scene?

Expected answer: Up to three audio clips (30 s and 10 MB each) or one
image, never both; voice type and voice id travel together. A scene prompt
has a place header, speaker labels with an emotion word, bracketed sound
cues and music by mood [S83].
File: `frameworks/higgsfield-cookbook-3.md`

### QM7
A shot failed twice with the same flaw and no budget was declared. What
does the ladder say?

Expected answer: Do not send the same prompt again; the second failure is
evidence the shot is over-packed, so shorten or split it, or switch the
model for that shot; after three paid attempts stop and give the Director
named options (accept the best, re-scope, defer, ship a marked gap)
[S83].
File: `frameworks/higgsfield-cookbook-4.md`

### QM8
Which statuses does a request have and which can be cancelled?

Expected answer: Queued, in progress, completed, failed, nsfw, cancelled.
Only a queued request can be cancelled [S82].
File: `frameworks/higgsfield-cookbook-4.md`

### QM9
What are the marketplace card scopes?

Expected answer: `main` is one main image; `product-images` is main plus
five; `aplus` is main plus seven modules; `full-set` is all [S81].
File: `frameworks/higgsfield-cookbook-3.md`

### QM10
What goes in a clip that has a short spoken line to avoid invented
speech, and what is the lip-sync clip length?

Expected answer: Fill the window with about eight words or cut the clip to
the line, and say the mouth state of every face in view. Lip-sync clips
run three to eight seconds, close framing, one speaking face, locked
camera, no head-motion or music words [S83].
File: `frameworks/higgsfield-cookbook-2.md`

### QM11
When do two sources disagree on Seedance 2.5 and 4K, and which wins?

Expected answer: The vendor's skills (2026-11-05) say 2.5 has no 4K and
route 4K to Seedance 2.0; our model facts record 4K in the app from
2026-11-11. The live model page and its purpose line win [S80][S42].
File: `frameworks/higgsfield-cookbook.md`

### QM12
What is the rule for a take in the soft timing window of a narrated block
film?

Expected answer: A take slightly over its window is accepted only after
one retry and is named in the receipt; speech is never sped up; stop after
three tries per line [S81].
File: `frameworks/higgsfield-cookbook-3.md`
