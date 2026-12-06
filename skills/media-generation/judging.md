# Judging a result

You cannot watch or hear. Judge from what the product's analysis
gives, against the brief, with evidence. The verdict is one of:
accept, change one thing and retry, or stop and take another route.
Judge every completed result before anything else is submitted
(attempt-budget.md).

## Inputs the analysis supplies

- Pictures: technical data (size, ratio, format), a described read
  of the picture, comparison with the reference where one was used.
- Video: sampled frames (first, last and evenly between, at least
  one per second for clips under 6 seconds [judgment]), shot
  boundaries, technical data (duration, ratio, frame rate,
  resolution, audio track present).
- Audio: measured loudness and peaks, duration, silence at the
  ends, and for speech a timed transcript.

Missing input rule: for each check below, if its input is absent
write "cannot judge: <input> missing", never a pass. A result with
a missing input is not accepted. Ask for the analysis; it is not a
reason to spend another attempt. [judgment]

## Step 1: the hard gates (any failure: not accepted)

1. Delivered as asked: size, ratio and length match the request
   (technical data). A clip of 5.0 seconds when 5 were asked is a
   pass; a 4 when 5 was asked is a fail if the edit needs 5.
2. No text, lettering, logo or watermark appears where none was
   asked (frames). Generated writing on a sign or pack is a fail
   even if legible.
3. The real product is the real product: shape, colour family and
   print position match the reference in first, middle and last
   sampled frames. A drift in the last frame only is still a fail.
4. No real person's likeness appears unless consent is on file.
5. No frame shows a refused or risky element (nudity, weapons,
   hateful symbols, cultural error in dress or setting).
6. Speech: the transcript matches the script. Count word errors;
   any wrong name, number, date or price is a fail whatever the
   total.
7. Audio: loudness and peaks are inside the product's limits; no
   clipping; silence at ends within the edit's tolerance.

## Step 2: quality checks against the brief

- Hands: count fingers in frames where a hand is visible; an
  extra or fused finger is a fail for a hero shot, a note for a
  glimpse of 0.5 seconds or less. [judgment]
- Faces: eyes, teeth, symmetry across frames; faces that change
  between frames fail a character piece.
- Motion: consecutive samples show smooth change. Jumps, flicker or
  objects appearing between frames are failures. Shot boundaries
  where none were asked mean the model cut or morphed.
- Physics: liquids, cloth, steam, shadows moving with light.
- Product fidelity in motion: the label region stays stable.
- Clean space: the area reserved for words is empty in every
  sampled frame.
- Light and colour: match the brief's style sentence and the
  series' earlier pieces; exact brand colours are not judged on a
  generated frame, they are set later in the renderer.
- Sound: starts and ends cleanly, consistent level, no stray
  words (transcript), no unwanted music or voices.
- Speech pace: words per minute within the target; a pause
  where the script has an ellipsis.

## Step 3: the verdict

- Accept: all gates pass, quality checks pass or fail only in ways
  editing can fix without the model (trim, crop, level, a covered
  corner). Record what editing must do.
- Retry (attempt 1 only): a gate or a quality check fails, the
  failure has one cause in second-attempt.md, and the single change
  is plausible to fix it. Write cause, change and why.
- Stop: the failure is in the model's weakness list for this shot
  (choosing-models.md), or the first result fails in more than
  one independent way, or this is attempt 2 and it fails. Take the
  fallback (fallbacks.md). Do not request a third attempt: only
  the operator may.

## Evidence format

Write each finding as: check, input used, what it showed, verdict.
Example: "Product fidelity; frames 1, 3, 5; bag print is shifted
leftward in frame 5, label area blurred; fail."

## Worked judgments

1. First result of the coffee bag clip: first and last frames show
   the same bag, steam rises, no shot boundaries, duration 5.0,
   ratio 9:16. Verdict: accept; editing adds the renderer overlay.
2. First result: frame 3 shows the bag's printed band rotated and a
   second smaller bag appears at frame 4. Cause: motion on the
   product and a vague "keep" instruction. Verdict: retry with one
   change (shorter, slower camera move, explicit "no other bag").
3. Voice-over transcript: "three hundred and fifty" where the
   script says "three hundred and fifteen". A number error is a gate
   fail. The script already had words, so the cause is the model:
   retry on Multilingual v2 with the script unchanged (voice.md).
4. Same clip, attempt 2 still fails frame fidelity: stop; the
   product cannot be held by this route; the template render uses
   the real photo with a motion effect (fallbacks.md).

## Failure modes

- Accepting because "it looks fine" without frame evidence.
- Treating a retry as a free look: each retry is paid.
- Retrying a defect that editing would fix.
- Judging brand colour from a generated frame.
