# Hearing and accessibility questions: description, captions, flashes

Technical questions with keys (4gs: no hands-on task). Core first, then
expert; the selection questions ask which form fits a brief and why not
the others (4gx). Answers come from the files named in
`skills/sound-designer/library/hearing-accessibility/`.

### HA1 (core)
Name the three forms of audio description in the W3C guidance.

Expected answer: Integrated (in the main script), alternative video (a second
version with description in the audio), and a separate file (an audio track or
a timed text file, which the player must support).
File: `audio-description.md`

### HA2 (core)
At which WCAG 2.2 levels sit 1.2.3, 1.2.5 and 1.2.7?

Expected answer: 1.2.3 audio description or media alternative, Level A;
1.2.5 audio description, Level AA; 1.2.7 extended audio description,
Level AAA.
File: `audio-description.md`

### HA3 (core)
Which tense, voice and person should a description use?

Expected answer: Present tense, active voice, third person, objective and
without comment or interpretation.
File: `audio-description.md`

### HA4 (core)
Where does the cue go in relation to the visual?

Expected answer: At the same time or just before; never after.
File: `audio-description.md`

### HA5 (core)
What should happen to on-screen text such as a price or a web address?

Expected answer: Its information must be in the main audio or the
description; it need not be verbatim.
File: `audio-description.md`

### HA6 (core)
What silencedetect settings does the pack use to find gaps, and on which
track?

Expected answer: `silencedetect=noise=-35dB:d=1`, on the full mix, since
dialogue alone misses music and effects the cue must not bury.
File: `audio-description.md`

### HA7 (core)
What are the default speech rate, lead-in and tail in `ad-fit.mjs`?

Expected answer: 2.6 words a second, 0.3 s lead-in, 0.2 s tail; all
starting points to reset by timing one recorded line.
File: `audio-description.md`

### HA8 (core)
What does mixing a description require of the programme audio?

Expected answer: Duck the programme under each cue and restore it after,
for every cue; deliver at the same loudness as the plain version.
File: `audio-description.md`

### HA9 (core)
What is the WCAG 2.3.1 flash limit?

Expected answer: No more than three flashes in any one-second period, or
below the general and red flash thresholds.
File: `photosensitivity-and-contrast.md`

### HA10 (core)
Define a general flash.

Expected answer: A pair of opposing changes in relative luminance of 10 per
cent or more of the maximum, where the darker image is below 0.80.
File: `photosensitivity-and-contrast.md`

### HA11 (core)
How many transitions is 3.5 flashes, and how many is three?

Expected answer: Seven transitions is 3.5 flashes (over the limit); six is
three.
File: `photosensitivity-and-contrast.md`

### HA12 (core)
What contrast ratios does WCAG ask for text, and what is large text?

Expected answer: At least 4.5:1, and 3:1 for large-scale text, which is
18 point or 14 point bold.
File: `photosensitivity-and-contrast.md`

### HA13 (core)
Does white text on #767676 pass 4.5:1? And on #777777?

Expected answer: #767676 gives 4.54 and passes; #777777 gives 4.48 and
fails.
File: `photosensitivity-and-contrast.md`

### HA14 (core)
What do captions contain beyond speech?

Expected answer: The non-speech audio needed to understand the content, such
as meaningful sounds and speaker identification, in sync with the audio.
File: `deaf-and-hard-of-hearing-access.md`

### HA15 (core)
What does WCAG 1.4.7 ask of background sound under speech, and how loud is
that?

Expected answer: At least 20 dB lower than the speech (or none, or
switchable off); about four times quieter. Level AAA, written for
audio-only.
File: `deaf-and-hard-of-hearing-access.md`

### HA16 (core)
What is the UAE's own term for people with disabilities, and what sign
language resource has the state launched?

Expected answer: "People of determination"; the Emirati sign language
dictionary.
File: `deaf-and-hard-of-hearing-access.md`

### HA17 (expert)
A 4 Hz white flash on black at 30 fps is measured. How many transitions per
second and flashes per second, and the verdict?

Expected answer: Eight transitions a second, four flashes a second: fail
(over three).
File: `photosensitivity-and-contrast.md`

### HA18 (expert)
A bass hit with a white flash on every beat at 200 beats a minute. Verdict?

Expected answer: 3.3 flashes a second: fail. At 140 it is 2.3: pass on
count but plan rests. Move the flash off alternate beats.
File: `photosensitivity-and-contrast.md`

### HA19 (expert)
A 9-word cue starts at 3.1 s in a gap from 3.0 to 5.5 s. Fits?

Expected answer: No: 9 / 2.6 + 0.3 + 0.2 = 3.96 s needed against 2.4 s of
room: extended. Shorten twice, move, then pause or make an alternative
video.
File: `audio-description.md`

### HA20 (expert)
Why can a flash count on the master be wrong for the delivered file?

Expected answer: A platform re-encode or frame-rate conversion can double or
halve transitions; test the delivered file.
File: `photosensitivity-and-contrast.md`

### HA21 (expert)
Why does the pack refuse generated signing avatars until a Deaf reviewer
approves?

Expected answer: A wrong sign is an accuracy error a hearing reviewer cannot
see; approval by a Deaf reviewer is the check. [judgment]
File: `deaf-and-hard-of-hearing-access.md`

### HA22 (expert)
Alt text for a generated picture: written from what?

Expected answer: From the approved, repaired picture, not from the prompt;
and stating its purpose, not "AI image of". Decorative pictures take an
empty alternative.
File: `accessibility-of-generated-media.md`

### HA23 (expert)
A brand gold fails under white title text at 2.40:1. Two fixes with
numbers?

Expected answer: Darken the gold to #7A5C12 for text (6.24:1) or set the text
in black on the gold (8.75:1); or add a scrim.
File: `photosensitivity-and-contrast.md`

### HA24 (expert)
May a hand-over state that a film meets WCAG 1.2.5?

Expected answer: No. No claim of compliance or certification is made; the
hand-over lists the checks run and what was not run.
File: `playbook-described-video.md`

### HA25 (selection)
A silent 20-second product film for a social platform that cannot offer a
second audio track. Which form and why not the others?

Expected answer: An alternative video with a described mix. Integrated
description has nothing spoken to carry it; a separate track cannot be
offered; extended description needs a player that can pause.
File: `playbook-described-video.md`

### HA26 (selection)
A 45-second explainer on the client's own web page with a fixed player.
Which form?

Expected answer: Integrated description in the voice-over, plus captions and
a transcript; a separate track is rejected because the player cannot switch
tracks.
File: `playbook-described-video.md`

### HA27 (selection)
A dense visual film with only half-second pauses. Which form and cost?

Expected answer: Extended description, which pauses the film; it needs a
player that can pause and breaks a timed ad slot; otherwise an alternative
video holding the picture.
File: `audio-description.md`

### HA28 (selection)
A public-information film for a Deaf audience. Captions only, a clear-speech
mix or a signed version?

Expected answer: A signed version on the client's request (plus captions),
as a separate shoot and approval; captions alone are the floor and a
clear-speech mix helps but does not replace them.
File: `deaf-and-hard-of-hearing-access.md`

### HA29 (selection)
A trailer for a cinema brand: clear-speech mix or impact mix?

Expected answer: Impact; a clear-speech mix fits a service or public
information film and does not fit a trailer where impact is the point.
Provide captions.
File: `deaf-and-hard-of-hearing-access.md`

### HA30 (selection)
A generated voice-over for a 30-second spot. Caption, transcript or both,
and what label?

Expected answer: Captions are enough for a very short spot; a transcript
for 30 seconds or more, and the supplied script is kept. Label the synthetic
voice as the agency labels any generated voice, in caption or credits as
well as metadata.
File: `accessibility-of-generated-media.md`
