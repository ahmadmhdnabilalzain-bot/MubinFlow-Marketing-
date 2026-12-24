# Questions: film-editor, unit D30 (depth, continuation)

Technical questions only (4gs). Keys give the file and source. Tags:
(expert) is interviewer depth; (selection) asks which approach and why
not the others.

### D1 (expert) You write an AAF from an OTIO cut built by hand, with file
  paths as media. What happens in the run here, and why?
The writer fails with "Cannot find mob ID for clip": the adapter expects
media that came from an AAF, and a path-only clip has no mob id. Ask the
NLE for its own AAF.
`film-editor/library/h9/interchange-reference.md` [S14901]

### D2 (selection) A colourist needs picture only, a mixer needs Pro Tools,
  a compositor needs a range. Which format each, and why not one for all?
EDL plus a reference render; the NLE's own AAF; an image sequence or clip
with a frame list. One format cannot serve all: EDL drops audio, OTIO does
not reach Pro Tools, AAF drops effects.
`film-editor/library/h9/interchange-reference.md` [S14900][S14901]

### D3 What does the FCPXML adapter not support?
Transitions, audio and video effects, and speed effects.
`film-editor/library/h9/interchange-reference.md` [S14902]

### D4 (expert) Why are narration lines sent to ElevenLabs one by one with
  the text before and after?
Separate takes join with the same pace and breath only when
`previous_text` and `next_text` are given; one long file cannot be moved
line by line after a change.
`film-editor/frameworks/voice-handover-elevenlabs.md` [S14903]

### D5 Can a seed be relied on to regenerate the same line?
No. The vendor says it is a best effort and determinism is not
guaranteed; keep the accepted file.
`film-editor/frameworks/voice-handover-elevenlabs.md` [S14903]

### D6 (selection) A director's scratch read has the right timing; the
  client wants another voice. Text to speech or voice changer?
Voice changer: it keeps timing and emotion. Text to speech fits a locked
script with a free pace. A noisy recording is re-recorded first.
`film-editor/frameworks/voice-handover-elevenlabs.md` [S14904]

### D7 What does a client voice need before the voice changer, if the
  history must not be kept?
`enable_logging` false (zero retention) is for Enterprise plans only;
otherwise say the history is kept and get the client's consent first.
`film-editor/frameworks/voice-handover-elevenlabs.md` [S14904]

### D8 (selection) Fifty clips need the same lower third with new names.
  Timeline or code?
Code (HyperFrames) when the layout is fixed and versions
exceed about ten; a timeline when footage is chosen by eye or versions are
few. Judgment, not measured.
`film-editor/frameworks/code-rendered-video.md` [S14906]

### D9 (expert) A code-rendered animation drifts between two renders. Cause?
It is driven by wall-clock time, not the frame number; drive every
animation from the frame so the same input gives the same video.
`film-editor/frameworks/code-rendered-video.md` [S14906]

### D10 What does HyperFrames need to render, and what is its licence?
Node.js 22.19 or later and FFmpeg; Apache 2.0.
`film-editor/frameworks/code-rendered-video.md` [S14906]

### D11 (selection) A sequence has speech to camera with music under it.
  Which driver, and what moves with the music?
Speech drives; the music moves in the mix, not by cuts. Beat as driver
would split a spoken claim.
`film-editor/frameworks/cut-point-rule.md`

### D12 (expert) Three cuts of ten land 3 to 6 frames off the beat. What do
  you do?
Move each to the beat or to the action; never leave between. Close enough
to look like a mistake, far enough to miss.
`film-editor/frameworks/cut-point-rule.md`

### D13 (expert) Name the order of tests for a cut and what drops out on
  generated shots with no shared space.
Emotion, story, rhythm, eye trace, plane of the screen, space. Space drops
out and eye trace carries it. Judgment; the book is not in sources.
`film-editor/frameworks/cut-point-rule.md`

### D14 (selection) A generated shot pair of two scenes: dissolve, hard cut
  or match cut?
Match cut or hard cut. A dissolve holds two frames at once and doubles a
morph or ghosting.
`film-editor/frameworks/cuts-and-joins.md`

### D15 A 16-frame dissolve joins a 62-frame and a 78-frame window. How long
  is the result?
124 frames: the overlap is paid for twice.
`film-editor/frameworks/cuts-and-joins.md`

### D16 What are the Netflix limits for characters a line, reading speed and
  event length?
42 characters a line, two lines, 20 characters a second adults and 17
children, 5/6 s minimum and 7 s maximum.
`film-editor/frameworks/reading-time.md` [S12701][S12702]

### D17 (selection) A short vertical Arabic film: use the 20 characters a
  second ceiling?
No: it is a television ceiling. On a phone aim at 14 characters a
second and never pass 17.
`film-editor/frameworks/reading-time.md` [S12701]

### D18 (expert) A crop of a generated clip made at 720 pixels, delivered at
  1080. What is the ratio and the right move?
0.67 before any crop: an upscale. Ask for the shot at the right size;
enlargement is not connected.
`film-editor/frameworks/reframing.md`

### D19 (selection) A shot has a fault in the middle of its only usable
  window. Hide, expose or return?
Return it. Hiding fits small faults at the ends; exposing needs the
director's sign-off for a stylised film.
`film-editor/frameworks/generated-faults.md`

### D20 (selection) Two takes tie; one has a better look, one has the longer
  window and matches the grade. Which?
The one that matches the grade and has the longer window; ask the
colourist before spending an attempt.
`film-editor/playbooks/choose-takes.md`

### D21 Why is thinning every shot by a few frames rejected when a cut is 20
  frames long?
All shots become rushed and the grid moves; drop the weakest shot.
`film-editor/playbooks/build-the-rough-cut.md`

### D22 (expert) The final from the finishing engine differs from the draft.
  Which wins and what do you do?
The final is the truth; look at the joins again.
`film-editor/playbooks/drive-the-edit-suite.md`

### D23 (selection) A client says "fully AI-generated" but one shot has a
  licensed stock plate. Is the claim true?
No: one real photograph, stock plate or filmed insert ends the claim for
the whole film. Word what is true; the client releases.
`film-editor/playbooks/review-claims-and-samples.md`

### D24 (expert) A generated wall shows invented calligraphy. Order of fixes?
An accepted attempt without script; a reframe with no blur; another shot of
the same length; a request via the Director. Never new generated
calligraphy; never say it is approved.
`film-editor/playbooks/sacred-script-in-frame.md`

### D25 (selection) Two stakeholders disagree on price and language. One
  film, a merge, or two?
Two named versions; the end card has two separable ends (with and without
price) so the decision costs one swap. No merge, one language per version.
`film-editor/playbooks/split-a-two-language-brief.md`

### D26 (expert) A 90 second recitation must become 75 seconds. Speed up the
  voice?
No: 110 per cent gives 81.8 s, and the voice is never changed. Tighten the
gaps and lead-in down to the minimums (24 frames each) and say the
shortest length that holds them.
`film-editor/playbooks/cut-a-recitation.md`

### D27 (selection) 216 versions of one layout, or 8? Timeline or code?
216: code-rendered with data from a sheet; 8 with footage: a template in
the editor. Judgment, ten is a rough line.
`film-editor/playbooks/batch-from-a-template.md`

### D28 (expert) A sale row has was_price equal to price. What does the batch
  do?
No saving badge; a saving is computed as 1 - price / was_price, never
typed; price above was_price is a data error and the row is held.
`film-editor/playbooks/batch-from-a-template.md`

### D29 (selection) A pass needs a longer shot. What now?
A change after lock: a new version, with cost said first; the pass does not
move the picture.
`film-editor/playbooks/take-in-the-passes.md`

### D30 (expert) A realistic generated person speaks in the first person
  for a regulated client. Allowed?
No. An obvious character with no claim to be real is allowed and labelled.
`film-editor/playbooks/cut-creator-style.md`

### D31 (selection) A 16:9 master goes to a cinema flat container. Pillarbox
  or fill, and what does each cost?
Pillarbox: 39 black columns a side, no scaling, no loss. Fill: a 4 per cent
upscale and 3.9 per cent of the height cropped; titles must stay inside.
`film-editor/frameworks/cinema-master-route.md`

### D32 (expert) A signed Arabic film is dubbed with a real doctor's face on
  screen and a generated voice. First move?
Stop: a real person's face with a voice they did not speak is a likeness
question. Ask the Creative Director to rule with compliance; written
consent first; cut nothing until the answer.
`film-editor/frameworks/picture-side-of-a-dub.md`

### D33 (selection) A visible mouth in a dubbed cut: what order of fixes?
Hide the mouth, match key mouth shapes, then ask for the shot to be made
again with the speech in it. No lip-sync tool moves a mouth on a clip.
`film-editor/frameworks/picture-side-of-a-dub.md`

### D34 (selection) Who builds a custom logo reveal, and what comes back?
Our agents, from the `motion-design` pack's numbers; the agency has no
After Effects seat and no step waits for a person. A render with alpha,
named and probed.
`film-editor/frameworks/after-effects-and-capcut-routes.md`

### D35 (expert) A generated clip arrives with no attempt number. Take it in?
No: send it back to the Creative Director with the missing item named.
`film-editor/playbooks/take-in-from-generation.md`

### D36 (selection) A film has Arabic burned in and a sidecar file. Which
  checklist parts run?
All "Do these first (Arabic)", timing, text, shaping, and the sidecar and
sign-off items; a burned-in-only film skips the sidecar items.
`film-editor/checklists/caption-check.md`

### D37 (expert) Why does a worked-example file still carry a "Choosing"
  note when its numbers are one film's?
It says which near alternative was rejected and why, so the method
transfers and the numbers do not.
`film-editor/examples/reference-the-fall-cut.md`

### D38 (selection) A recitation film: the social lead asks for 1 second cuts.
  Answer?
Refuse with the reason; the film is judged by its lines and the voice is
never altered. Offer a separate short film that is not the poem.
`film-editor/examples/sidr-recitation-cut.md`

### D39 (expert) A sheet row says 40 per cent saving; price and was-price
  compute 25. What does the batch do?
Use the computed 25 per cent and hold the row for the client's
reference-price evidence through compliance.
`film-editor/examples/wahat-batch-plan.md`
