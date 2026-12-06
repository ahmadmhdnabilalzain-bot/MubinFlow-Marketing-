# Judging a result

You cannot watch or hear. Judge from what the product's analysis
gives, against the brief, with evidence. The verdict is one of:
accept, change one thing and retry, or stop and take another route.
Judge every completed result before anything else is submitted.

## What the analysis supplies, and what it cannot show

- Pictures: technical data (size, ratio, format) and a described
  read of the picture; comparison with the reference where used.
- Video: sampled frames, shot boundaries, technical data (duration,
  ratio, frame rate, resolution, audio track), and, where the
  product gives them, difference scores between consecutive frames
  at full frame rate. Scores show jumps and cuts; they do not show
  whether motion looks smooth or natural.
- Audio: measured loudness and peaks, duration, silence at the
  ends, and for speech a timed transcript. A transcript shows which
  words were said; it carries no diacritics and cannot show
  stress, accent, warmth or a mispronounced name, and a transcript
  primed with the brand's key terms can show a name as written
  even when it was said wrongly [S7].

Missing input rule: if an input is absent write "cannot judge:
<input> missing". A result with a missing input is not accepted.
Ask for the analysis; it is not a reason to spend an attempt.

## Person to confirm

An agent cannot judge these. At the step, not in a footnote, write
`person to confirm: <what>` and the result is not accepted until a
person has confirmed:

- smoothness and flicker of motion;
- physics: liquids, cloth, steam, shadows moving with light;
- a product's fidelity while it moves;
- hands and faces across frames in a hero shot;
- cultural correctness of dress and setting for a UAE audience;
- pronunciation: names, stress, Modern Standard Arabic correctness,
  dialect;
- emotion and warmth of a voice, and accent;
- tempo and mood of music, and whether a loop joins cleanly;
- the quality of a cloned voice.

Where a measure exists, name it and what it cannot show (above).
A person's confirmation is written on the sheet with their role.

## Step 1: hard gates (any failure: not accepted)

1. Delivered as asked: size, ratio, length, resolution (technical
   data).
2. No text, lettering, logo, watermark or subtitle where none was
   asked (frames). Portrait video can show subtitles even when not
   asked [S23]: look at every sampled frame. Frames are sampled, so
   a clean sample is not proof for the frames between: say so.
3. Product identity: shape, colour family and print position match
   the reference in first, middle and last sampled frames. This is
   an agent-checkable gate only for what the samples show; fidelity
   in motion is `person to confirm`.
4. No real person's likeness without consent on file.
5. No sampled frame shows a refused or risky element.
6. Speech: the transcript matches the script. Any wrong number,
   date, price or word is a fail. Names and Arabic correctness are
   `person to confirm`.
7. Audio: loudness and peaks inside the product's limits; no
   clipping. A peak at the limit is a fail: it is not fixed in
   editing by the agent, it is a gate.
8. Clean space is empty in every sampled frame.

## Step 2: quality checks the samples can show

- Count visible fingers in sampled frames with a hand; an extra or
  fused finger in a sample fails a hero shot. Hands and faces across
  frames: person to confirm for a hero shot.
- Consecutive samples and difference scores: sudden jumps, new
  objects appearing between samples, or cuts where none were asked
  are failures.
- Light and style match the brief's style sentence and the series.
  Exact brand colour is not judged on a generated frame.
- Sound: starts and ends cleanly; no stray words in the transcript.
- Speech pace: read length within about 5 per cent of the slot.

## Step 3: the verdict

- Accept: all gates pass; quality checks pass or fail only in ways
  editing can fix (trim, crop, level within limits, cover a corner);
  every `person to confirm` item is confirmed. Record what editing
  must do.
- Retry (attempt 1 only): a gate or check fails, the failure has one
  cause in second-attempt.md, one change plausibly fixes it, and the
  piece's ceiling allows the call. Write cause, change, why.
- Stop: the failure is in the model's weakness list for this shot
  (choosing-models.md); or the first result fails in more than one
  independent way; or this is attempt 2 and it fails; or the ceiling
  would be passed. Take the fallback. Never request a third attempt:
  only the operator may.

## Evidence format

Check, input used, what it showed, verdict. Example: "Product
identity; frames 1, 3, 5; print band shifted left in frame 5; fail."

## Worked judgments

1. Clip first result: first, middle and last frames show the cup in
   place, steam wisp present, no cuts, 5.0 s, 9:16, 1080p, no audio
   track, no subtitles in samples; difference scores show no jump.
   Smoothness: person to confirm. Verdict: hold; accept once a person
   confirms. Editing adds the renderer's bag and price.
2. Clip first result: a second cup appears at frame 4. One cause:
   the request left the scene open. One change: restate what stays
   ("one cup only, stay exactly as in the picture"). Retry.
3. Voice-over transcript reads "three hundred and fifty" where the
   script says "three hundred and fifteen": gate fail. The script
   already had words, so the cause is the model: retry on
   Multilingual v2, script unchanged (voice.md).
4. Same clip, attempt 2 still shows a second cup: stop. Fallback
   (fallbacks.md): the plate step is accepted; the renderer puts the
   real bag on the plate still with a slow zoom.

## Failure modes

- Accepting because it "looks fine" without frame evidence.
- Treating a retry as a free look.
- Retrying a defect editing would fix.
- Judging brand colour from a generated frame.
- Trusting a primed transcript for a name.
