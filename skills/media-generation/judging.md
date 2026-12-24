# Judging a result

You cannot watch or hear. Judge from what the product's analysis
gives, against the brief, with evidence, and cite it: never say you
watched or listened. The verdict is one of: accept, change one thing
and retry, or stop and take another route. Judge every completed
result before anything else is submitted.

## What the analysis supplies, and what it cannot show

- Pictures: technical data (size, ratio, format) and a described
  read of the picture; comparison with the reference where used.
- Video: the watching note where a watch was allowed (no Claude agent
  reads frames of a video, 4ox), shot boundaries, technical data (duration,
  ratio, frame rate, resolution, audio track) and, where the product
  gives them, difference scores between consecutive frames at full
  frame rate. Scores show jumps and cuts, not whether motion looks
  smooth.
- Audio: measured loudness, true peak, clipping, duration, silence
  at the ends, and for speech a timed transcript. A transcript shows
  which words the transcriber heard, which is not always what was
  said: it may carry the transcriber's error, and one primed with
  the brand's key terms can show a name as written when it was said
  wrongly [S7].
- The viewer's report, when the product gives one: a model has taken
  the finished file, picture and sound, and answered a fixed list of
  questions (motion, artefacts, whether the product stays true while
  it moves, how names and prices are said, tone of voice, mood and
  tempo of music, whether on-screen words can be read), each with how
  sure it is. Cite it by question and its sureness.

Missing input rule: if an input is absent write "cannot judge:
<input> missing". A result with a missing input is not accepted.

## What needs the viewer or the reader panel

Eyes on motion and ears are not available to the agent. For these,
write `confirmed by the viewer's report: <question>` when a report
is given and it is sure; otherwise `automated check: <what>`. A
report that is unsure, or absent, holds the piece.

- smoothness and flicker of motion;
- physics: liquids, cloth, steam, shadows moving with light;
- a product's fidelity while it moves;
- hands and faces across frames in a hero shot;
- pronunciation of English words, stress, accent and tone;
- emotion and warmth of a voice;
- tempo, mood and melody of music, and whether a loop joins cleanly;
- the quality of a cloned voice.

Two are machine-checked even when the viewer is sure, unless the brand
sheet the client confirmed covers the exact word: cultural
correctness of dress and setting for a UAE audience, and whether an
Arabic name is said correctly. Write on the sheet which check
confirmed it.

## Step 1: hard gates (any failure: not accepted)

1. Delivered as asked: size, ratio, length, resolution.
2. No text, lettering, logo, watermark or subtitle where none was
   asked (frames). Portrait video can show subtitles even when not
   asked. Frames are sampled: a clean sample does not prove the
   frames between; say so.
3. Product identity in the sampled frames (a hard rule: a frame in
   which the product's shape, label or colour is wrong is a failed
   attempt, product-fidelity.md): shape, colour family and
   print position match the reference in first, middle and last
   samples. Fidelity in motion is a viewer or panel item.
4. No real person's likeness without consent on file.
5. No sampled frame shows a refused or risky element.
6. Speech: the transcript matches the script. A word wrong in the
   transcript is first a question about the sound, not an attempt:
   the transcriber may be wrong. Do not spend an attempt until the
   viewer or the reader panel has confirmed what was said.
7. Raw audio: no clipping and no true peak over the limit. A file
   that clips cannot be repaired by gain and fails. Loudness is not
   a gate on a raw generated file: a file that is only too loud or
   too quiet is set in the edit.
8. Clean space is empty in every sampled frame.

## Layers and craft

- A music bed alone is unfinished: every layer the sheet names
  (music with a licence, designed effects, room tone, voice where
  needed) must be present, sound-finish.md.
- A piece has no craft score until the viewer or the reader panel has made the
  side-by-side with the named reference pieces (reference-method.md).
  The checklist is the floor under the question, not the answer.

## Step 2: checks the samples can show

- Count visible fingers in sampled frames with a hand; an extra or
  fused finger fails a hero shot.
- Difference scores and samples: sudden jumps, objects appearing, or
  cuts where none were asked.
- Light and style match the brief's sentence and the series. Exact
  brand colour is not judged on a generated frame.
- Sound: starts and ends cleanly; no stray words in the transcript.
- Speech length within about 5 per cent of the slot (voice.md).

## Defect list: input or marker

Check each against the whole length, not one frame. "Looks impressive
in one frame" is not acceptance: the clip must hold for its full
duration and fit the cut. Each defect names the input that can show
it; where it is a viewer or panel item the marker says so.

- Geometry, perspective and reflections that disagree (a table edge
  that bends, a mirror that shows another room): sampled frames show
  it where it is large; otherwise the viewer or the reader panel.
- Objects that morph or vanish: compare each sampled frame to the one
  before and to the plate; a jump in the difference scores marks the
  frame to inspect; between samples, the viewer or the reader panel.
- Warping and ghosting (doubled edges, smeared limbs): sampled
  frames at the edges of moving things; difference scores that stay
  high show instability; the viewer or the reader panel.
- Flicker and temporal inconsistency: difference scores at full frame
  rate show jumps; smoothness is the viewer's or the reader panel's.
- Background changes between shots: first and last samples of each
  shot against the continuity sheet (references-consistency.md).
- Camera movement that was not asked for: the sampled frames' framing
  against the request; shot boundaries; a locked-camera plate must
  show the same framing in first, middle and last samples.
- Watermarks and generation artefacts: sampled frames; a clean
  sample does not prove the frames between; say so.
- Text, logos, labels, UI: sampled frames (the existing gate).
- Fit to the cut: duration and ratio from technical data; first and
  last frames suit the neighbouring shots; the viewer or the reader panel for
  rhythm.

## People and movement: the performance signs

When the clip holds a person, a body in motion or a hand on a product,
check the signs in
[performance-failures.md](../video-editing/performance-failures.md)
(dead eyes, rubber limbs, floating feet, extra fingers, foot slide,
label warp). The maker wrote the shot from the same file
([performance-prompts.md](../video-editing/performance-prompts.md)).
A sign the samples cannot show and no report confirms is
`not checked`, never a pass.

## Step 3: the verdict

- Accept: all gates pass; checks pass or fail only in ways editing
  can fix (trim, crop, level, cover a corner); every viewer or reader
  panel item is confirmed.
- Retry (attempt 1 only): a gate or check fails, one cause in
  second-attempt.md, one change, and the piece's ceiling and header
  allow it. Write cause, change, why.
- Stop: the failure is in the model's weakness list for the shot
  (choosing-models.md); or the first result fails in more than one
  independent way; or attempt 2 fails; or the ceiling would be
  passed. Take a fallback that needs no new paid call
  (fallbacks.md). Never request a third attempt.

## Evidence format

Check, input used, what it showed, verdict.

## Worked judgments

1. Clip first result: first, middle and last frames show the cup in
   place, steam present, no boundaries, 5.0 s, 9:16, no audio, no
   subtitles in samples, no jump in the difference scores. The viewer
   is sure the steam moves smoothly. Verdict: accept.
2. Same, viewer absent: hold; `automated check: smoothness`.
3. Clip with a second cup at frame 4: the cause is an open scene; one
   change; retry.
4. Voice transcript reads "three hundred and fifty" for "three
   hundred and fifteen": ask for the viewer's report or the reader panel on
   what was said. If confirmed, the script already had words, so the
   cause is the model's reading: attempt 2 on v4 with the figure
   split or added to the pronunciation dictionary (voice.md).
5. A music file with true peak over the limit: gate fail, however
   good it sounds; and a file only too quiet passes the gate and is
   levelled in the edit.

## Nano Banana 3 pictures: the review checks

The maker and the reviewer read this list (4vc). Each check names its
source; "reported" findings come from a third party's test, so the
check is a look, not a proof. The requests they test are in
still-requests.md. A failed check names the one change of attempt 2.

1. Size and ratio: measure the file. Four of twelve poster takes came
   back portrait with 16:9 set [S17633] (reported).
2. Words: read every word at full zoom. Fail on any added text: a
   made-up nutrition panel, credits block, stray print terms
   [S17633] (reported). Fail on any Arabic or any word the request did
   not ask for (4qg). Fail a changed typeface or colour treatment.
3. Edit drift: compare with the original outside the edit; a keep
   clause and a mask lower it but do not remove it [S17630] (official) [S17633]
   (reported). Where pixels must not move, the original is
   composited back.
4. Chain length: more than two hops from the master fails unless the
   likeness, wall colour and texture were re-checked [S17630] (official)
   [S17633] (reported).
5. Set check: lay frames side by side; one face, one product, one
   palette. Reference detail: tick each reference's identifying detail (count
   of parts, stripe, notch). Small details slip at 14 [S17633] (reported).
6. Product and label: print, shape and finish against the client's
   photograph; a redrawn pack may drift (4qf).
7. Colour: sample the pixels against the HEX asked for; no tolerance
   is published. The grade is the colour of record.
8. Transparency: decode the alpha; view on a dark and a light backing;
   look for halos, filled holes and opaque glass [S17632] (reported) [S17633]
   (reported). A soft shadow is present only if it was asked.
9. Layers and cutouts: each layer at the original position and size;
   no enlarged, centred cutout [S17630] (official). Shadows may be lost
   when layers are stacked again [S17632] (reported).
10. People: plastic skin, pasted look, hands, extra people
   [S17630] (official) [S17633] (reported). Dress and setting are for
   the Gulf reader.
11. Light: phantom light sources, a crisp hard-flash shadow that did
   not arrive [S17630] (official) [S17633] (reported).
12. Content credentials and watermark are kept, never stripped
   [S17630] (official).

## Failure modes

- Accepting because it "looks fine".
- Treating a retry as a free look.
- Retrying a defect editing would fix.
- Judging brand colour from a generated frame.
- Spending an attempt on a transcript mismatch no one has heard.

## Measures a script can run on a generated clip (run here, 2026-12-14)

FFmpeg 6.1.1 filters named in its filter reference [S14520], tried on
synthetic 320 x 568 clips at 24 fps. These are the numbers behind the
"checks the samples can show" step; the thresholds are [judgment] until
the host's own analysis gives its own.

- Frozen frames: `freezedetect=n=-60dB:d=0.5` printed `freeze_start`
  1.958 s and `freeze_duration` 1.042 s on a clip where a 1 s hold was
  inserted at 2.0 s. A generated shot that "settles" for over 0.5 s
  mid-action is a stall, not a pause: flag it.
- Flicker: the mean absolute change of average luma between frames
  (`signalstats`, key `YAVG`) was 0.07 on a steady clip and 6.98 on a clip
  with a 4 per cent brightness flip every frame. Flag a clip above 1.0 as
  flicker and ask for a second attempt; do not grade it.
- Unplanned cuts: `scdet=t=10` gave a score of 20.8 at a hard cut. Count
  the hits against the planned number of shots in a single-shot request;
  one extra hit is a cut inside a clip the brief called one take.
- A measure cannot judge a face, a label or a hand; those need the
  described read of the picture and, for the final, the viewer panel.

## Choosing

- A clean first attempt that measures well: accept on the evidence, then
  the viewer panel; do not retry because a second one "might be better".
- A clip that fails one measure (a stall, flicker) and nothing else:
  change one thing and retry once (second-attempt.md).
- A clip that fails the craft list on a route that cannot reach it: stop
  and take another route (route-decision.md); more attempts will not fix a
  ceiling.
- Many near-equal candidates: choose by the hard gates first, then the
  measures, then the reference comparison; never by the one you saw
  last.
