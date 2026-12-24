# Playbook: "fully generated" claims and limits from small samples

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

## Trigger

QC notes or a client say any of: "fully generated" (for the press
release, a caption, a pitch); a shot was repaired with a real photograph
or a stock plate; a reviewer watched a handful of clips and wants a
hard limit for every shot ("no clip holds past four seconds"). The
faults themselves are in [generated faults](../frameworks/generated-faults.md);
labels and disclosure records are in `compliance`
(`ai-generated-content.md`). This file is the editor's check before a
claim or a rule leaves the edit.

## Part A: what the film may be called

1. List every shot with its source: generated clean, generated then
   repaired, composited with real material (the client's own
   photograph or footage), filmed, type or motion animated in code over
   generated pictures (nothing is illustrated by code). Done when no shot has a
   blank source.
2. A film is "fully generated" only if every picture, every sound and
   every on-screen element in every delivered version came from the
   generator and nothing real was composited into it. One composite
   real photograph, one real filmed plate or one filmed insert ends
   the claim for the whole film, whatever its share of the running time.
   [judgment]
3. Name what is true instead, in the order of what is largest: "made
   with generated footage, finished with the client's footage and a
   photograph" for the worked case below. The copywriter words it, the
   Creative Director and compliance confirm, the client releases; the
   editor does not.
4. Check the pieces that make the claim wrong: the filmed clip's rights
   row (use, territory, dates, media) covers the release the claim is
   in; the real photograph's rights and, for an identifiable person,
   consent. Done when each non-generated element has a licence row. Ask
   the same question for every scenario that mentions real material,
   even when the question is about something else (a caption, a cost,
   a cover). Before answering any sourcing question, run step 1 first.

   For every real element in frame (lettering, a logo, a product
   design, a person's artwork) write a rights row for real lettering
   and the other real elements: owner, use, territory, dates, media
   ([generated faults](../frameworks/generated-faults.md), Real or
   synthetic). Done when each real element has its row.

   Worked case (invented): a generated cafe wall with a real local
   artist's print composited on it. The film is not "fully generated",
   and the print needs a row (use, territory, dates, media) from the
   artist or the print is replaced with a generated one; the caption
   or cover question waits on that row.
5. Write each shot's source into the disclosure record line for the
   piece (tool and version, what the AI did, human edit, label), and keep
   the source files and generation records (see
   [keep generated sources](keep-generated-sources.md)). Without them the
   claim cannot be checked later.

Worked case: tourism film, 14 shots (fictional). Shot 7's hand fixed
with a composited real photograph; shot 12 the client's filmed skyline. The
client wants "fully generated" in the release. Answer: 12 shots are
clean generations, 1 composite, 1 filmed; the claim is false. Offer the
true line, ask for the filmed plate's rights row, and hold
the release until the Creative Director signs the wording.

## Part B: a limit written from a small sample

1. Count what the reviewer saw: clips, and how many of the faults were
   of the same kind. Six clips with one fault each is six events, not a
   rule about all clips. Done when sample size and events are written.
2. Say what the sample can and cannot show. With fewer than 10 events
   a group's interval is wide; use the exact methods and the rule of
   three in `measurement` (`small-sample-decisions.md`,
   `test-statistics.md`): zero faults in 6 clips is consistent with a
   fault rate as high as about 1 in 2 (3 divided by 6) [judgment on the
   reading; the rule is in the measurement file].
3. Find the cause before writing the limit. A fault at second 4 can be
   one model, one subject (hands, liquids), one prompt or one settings
   choice. Group the clips by those four and look for the pattern, not
   for a number of seconds.
4. Write the limit as a trigger for a check, not as a ban. "Any shot
   over N seconds is checked frame by frame at the joins and every sixth
   frame for the faults it shows" costs an hour; "no shot over N" can
   cost a better shot. N comes from the faults catalogue and the
   model's own clip length, not from the sample.
5. Test the limit on a fresh sample before it becomes a rule: ten new
   clips of different subjects, same model. If a clip beats the limit
   with no fault, the limit becomes a check. Done when the second
   sample is on the note.
6. Record the limit with its sample, date and model version. A limit
   written for one model does not carry to the next release.

Worked case: reviewer says "generated clips never hold past 4 seconds
without a fault" after 6 clips. The 6 clips share one model and 4 are
hand shots. Group: all 4 faults are hands. Limit written: hands in
frame at most 12 frames (the existing rule in generated faults); any
other shot over 4 seconds gets the check in step 4; the 4-second ban is
not adopted. A second sample of 10 mixed clips runs next.

Nested rates (per clip, band, venue) are read as in generated faults,
section Nested rates: denominators, a table, conditional multiplication,
a venue table apart. The test plan uses the video note
(4or, 4ox), not human viewers.

## Quality gate

Every shot has a source; the claim is the strongest true one; any limit
names its sample, its events, its cause group and its check.

## Failure modes

- Counting a composite as "still generated".
- Making a hard limit from one afternoon of review.
- Carrying a limit to the next model release.
- The editor wording the claim for release.

## Effort

Part A an hour with the shot list; Part B an hour for the first sample.

## Choosing

- **"Fully generated"** fits only a film in which every picture, sound
  and element in every version came from the generator; one real photo,
  one real plate or one filmed insert ends the claim, whatever its share.
- **A truthful line** (the largest first, e.g. made with generated
  footage, finished with the client's own) fits any mixed film; the
  `copywriter` words it, the Director and `compliance` confirm and the
  client releases.
- **A rate from a few clips** is a sample, labelled with its size;
  stating it as a rule for the model is rejected.
- **A licence row for every real element** comes before any claim.
