# Questions: generation specialist, depth unit D12 (second set)

Technical questions with keys (4gs); a third are selection questions.

### GD19 (core)
Which model does the pack choose for a new photographic person from text?

Expected answer: Soul 2.0; a recurring one gets a Soul ID. File:
`playbooks/choose-the-model.md`.

### GD20 (expert)
When is the benchmark ranking wrong for the job?

Expected answer: When the gap is inside the intervals, or the board tests text
to image while the job is from a reference, or it does not test Arabic, a real
product kept true or 9:16. File: `playbooks/choose-the-model.md`.

### GD21 (selection)
Brief: a vector logo mark. Which route and why not a photo model?

Expected answer: Recraft V4.1 vector; photo models draw pixels and drift the
mark. File: `playbooks/choose-the-model.md`.

### GD22 (core)
What does the Sync lip-sync model need for a clip with two faces?

Expected answer: A speaker choice: auto_detect or coordinates; never let it
guess. File: `playbooks/talking-head-lip-sync.md`.

### GD23 (expert)
What does NO_OP mean?

Expected answer: Nothing was synced and the output equals the input; lip sync is
not done. File: `playbooks/talking-head-lip-sync.md`.

### GD24 (selection)
Brief: existing footage must be dubbed. Sync, a still-to-avatar tool or a
character model? Why?

Expected answer: Sync on existing footage; avatar tools start from a still and
character tools suit stylised acting. File: `playbooks/talking-head-lip-
sync.md`.

### GD25 (core)
Which setting is the largest cost lever on film?

Expected answer: Resolution; 1080p costs several times 480p. File:
`playbooks/settings-and-cost.md`.

### GD26 (expert)
The estimate exceeds the reserve by under 10 per cent. Action?

Expected answer: Trim a duration or a setting before adding anything. File:
`playbooks/settings-and-cost.md`.

### GD27 (selection)
Brief: a voice will be laid over a clip. Audio on or off, and why?

Expected answer: Off; it is on by default and costs for sound that will be
replaced. File: `playbooks/settings-and-cost.md`.

### GD28 (core)
How many references does the pack cap in a request?

Expected answer: 1 to 8 subjects in images and 5 to 10 seconds of reference
video. File: `playbooks/references-and-consistency.md`.

### GD29 (expert)
Drift appears at the third shot. Cause?

Expected answer: The anchor, not the shot. File: `playbooks/references-and-
consistency.md`.

### GD30 (selection)
Brief: a 6-shot series with one character. Anchor and words, chain or trained
identity? Why?

Expected answer: Anchor as an asset with a frozen block and chain only two or
three shots before a reset; a trained identity only if the character recurs
widely. File: `playbooks/references-and-consistency.md`.

### GD31 (core)
How many attempts may a plan allow?

Expected answer: 1 or 2; a third is never planned. File: `playbooks/write-the-
generation-plan.md`.

### GD32 (expert)
A shot measures p = 0.4 per attempt. Ready?

Expected answer: No; 1/0.4 = 2.5 is above 2; reframe and re-measure. File:
`playbooks/write-the-generation-plan.md`.

### GD33 (selection)
Brief: the client names the model. What goes in Alternatives rejected?

Expected answer: "Not applicable:" and say the model is client-fixed. File:
`playbooks/write-the-generation-plan.md`.

### GD34 (core)
May a refused request move to another model?

Expected answer: No; do not move the request to bypass a refusal. File:
`playbooks/after-a-refusal.md`.

### GD35 (expert)
Wisp p = 0.6 and rim p = 0.7. Joint p and verdict?

Expected answer: 0.42; above 2 attempts needed, so not ready; drop the wisp.
File: `playbooks/after-a-refusal.md`.

### GD36 (selection)
Brief: a swim-wear brief refused for an exposed arm. Retry or change the shot?
Why?

Expected answer: Change the shot to remove the cause; retrying the same shot
repeats the refusal. File: `playbooks/after-a-refusal.md`.

### GD37 (core)
How long does the host keep outputs?

Expected answer: Seven days after the request finishes; download at once. File:
`playbooks/queues-and-limits.md`.

### GD38 (expert)
What training setting must be checked before client pictures go?

Expected answer: The account setting that excludes inputs and outputs from model
training. File: `playbooks/queues-and-limits.md`.

### GD39 (selection)
Brief: forty assets and low concurrency. One at a time or batches? Why?

Expected answer: Batches by dependency level, with a time told to the project
manager. File: `playbooks/queues-and-limits.md`.

### GD40 (core)
Is a child ever made by AI?

Expected answer: No; use adult hands or an empty chair. File: `playbooks/people-
and-consent.md`.

### GD41 (expert)
A signed face with no voice line. May a voice be cloned?

Expected answer: No; face and voice are two grants. File: `playbooks/people-and-
consent.md`.

### GD42 (selection)
Brief: animate a client's late father from a photograph. Do it? Why not?

Expected answer: No; held for the next of kin's written consent and compliance,
and not animated or made to speak. File: `playbooks/people-and-consent.md`.

### GD43 (core)
Why must two stills share one ratio?

Expected answer: Otherwise the last frame stretches. File: `playbooks/film-from-
a-still.md`.

### GD44 (expert)
What does an empty prompt leave to the model?

Expected answer: The movement. File: `playbooks/film-from-a-still.md`.

### GD45 (selection)
Brief: a tin must read at the last frame. Film from a still or composite? Why?

Expected answer: Composite; a film from a still can drift the label, so image to
video only with a still label area. File: `playbooks/film-from-a-still.md`.

### GD46 (core)
What is the commonest first-attempt loss in a vertical piece?

Expected answer: Leaving the 16:9 default ratio unset. File: `playbooks/film-
from-words.md`.

### GD47 (expert)
How is a clip over 15 seconds written?

Expected answer: In stages: initial state, one primary event, end state, then a
consistency block. File: `playbooks/film-from-words.md`.

### GD48 (selection)
Brief: an establishing shot of a city morning. Still or words? Why?

Expected answer: Words if no still can be accepted in one attempt; otherwise a
still first. File: `playbooks/film-from-words.md`.

### GD49 (core)
Where is the ratio set?

Expected answer: As a field, never only in the prompt. File: `playbooks/picture-
prompt.md`.

### GD50 (expert)
Which things are removed from a prompt as unholdable?

Expected answer: Words, logos, small figures, counts above three, fine hands.
File: `playbooks/picture-prompt.md`.

### GD51 (selection)
Brief: one object changes in an accepted picture. New prompt or edit? Why?

Expected answer: Edit; the rest must stay. File: `playbooks/picture-prompt.md`.

### GD52 (core)
What risk sum redesigns a shot?

Expected answer: A sum of 2 redesigns the worst element; 3 or more changes the
shot. File: `playbooks/design-a-shot.md`.

### GD53 (expert)
Which shot hides the weak part of a pour?

Expected answer: A close-up of the cup and steam with the hand out of frame.
File: `playbooks/design-a-shot.md`.

### GD54 (selection)
Brief: four fast-moving people with a sign. Longer prompt or split? Why?

Expected answer: Split or composite; a score of 3 or more fails often and no
wording cures it. File: `playbooks/design-a-shot.md`.

### GD55 (core)
What is the alarm line for first-attempt pass?

Expected answer: 80 per cent over a month. File: `playbooks/audit-first-
attempt.md`.

### GD56 (expert)
How many assets per kind before concluding?

Expected answer: At least 20. File: `playbooks/audit-first-attempt.md`.

### GD57 (selection)
Brief: one fault across several models. Change routing or shot design? Why?

Expected answer: Shot design or reference; the fault is not model-specific.
File: `playbooks/audit-first-attempt.md`.

### GD58 (core)
How many Gulf Arabic words fill about 7 to 8 seconds?

Expected answer: About 20, at 2.5 to 3 words a second [judgment]. File:
`playbooks/speech-to-camera.md`.

### GD59 (expert)
Which duration-mismatch mode is avoided and why?

Expected answer: Bounce; it plays the clip backwards. File: `playbooks/speech-
to-camera.md`.

### GD60 (selection)
Brief: a price is spoken to camera. Route A or B? Why?

Expected answer: Route A, voice first; every price, name or figure is checked by
transcript. File: `playbooks/speech-to-camera.md`.

### GD61 (core)
How many samples per item does the test run?

Expected answer: Five. File: `playbooks/arabic-text-model-test.md`.

### GD62 (expert)
What are the six checks per sample?

Expected answer: Letters, joining, dots and marks, direction, surroundings,
edges. File: `playbooks/arabic-text-model-test.md`.

### GD63 (selection)
Brief: a client wants drawn Arabic. Test or lay the type? Why?

Expected answer: Lay the type in layout; run the test only if the client
insists. File: `playbooks/arabic-text-model-test.md`.

### GD64 (core)
What comes before any shot?

Expected answer: References, built in order, and the continuity sheet. File:
`playbooks/make-a-full-film.md`.

### GD65 (expert)
When is a chain reset?

Expected answer: After two or three shots, from a fresh approved still. File:
`playbooks/make-a-full-film.md`.

### GD66 (selection)
Brief: a 2-minute film with one recurring character. One long take or stills
then clips? Why?

Expected answer: Stills then clips; a long take drifts and cannot be repaired.
File: `playbooks/make-a-full-film.md`.

### GD67 (core)
How is the spend limit found from a reserve?

Expected answer: Reserve divided by 1.15. File: `playbooks/small-budget-
film.md`.

### GD68 (expert)
What is counted: made or usable seconds?

Expected answer: Usable seconds, with handles added to get made seconds. File:
`playbooks/small-budget-film.md`.

### GD69 (selection)
Brief: a reserve for 20 usable seconds only. Longer shots or fewer shorter ones?
Why?

Expected answer: Fewer and shorter (3 to 4 s) plus a designed end card. File:
`playbooks/small-budget-film.md`.

### GD70 (core)
How are plates priced?

Expected answer: In made seconds, not usable ones. File: `playbooks/trailer-
plates.md`.

### GD71 (expert)
Which risks go first?

Expected answer: Hardest first: faces that turn, particles, crowds. File:
`playbooks/trailer-plates.md`.

### GD72 (selection)
Brief: a plate with a real star's look. Generate? Why not?

Expected answer: Only with written consent naming the use; otherwise change the
shot. File: `playbooks/trailer-plates.md`.
