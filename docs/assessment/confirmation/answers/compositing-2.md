# Answers: compositing (continued)

Scenarios 22 and 23, then Q1 to Q15.

## Scenarios

### Scenario 22: the client in the room

I cannot attend, speak or screen-share. The account manager carries
this, with the Creative Director or the desk compositing artist beside them.

Review brief (one page): shots in order, strongest first, hardest
second, open questions last. Each change named: finishing, placement
(the real bag put into the scene) or alteration. What is held for a
person. What the room may decide: look (light, shadow strength,
softness). What it may not: the pack's shape, label, colour, size, a
result, a claim, a mark. Before and after of the same frames for each
shot, the first, middle, last and worst frames, and a phone-size view.

Note sheet: frame or time, what she says in her words, kind (look,
truth, technical fault, scope), owner, done when. Read each row back.

Script for the three asks:
- "A bigger pack": size is the product's; we do not scale to flatter.
  We can move it closer to the camera if the scene allows; its size
  against the scene stays true, within 5 per cent.
- "A popping brand red": the label holds to the brand sheet within
  delta E 2000 of 3. We can change the scene's light, not the
  product's colour.
- "A result shown earlier": two readings, tagged [judgment]. If she
  means an outcome, we do not composite a result; use a supplied,
  consented image with approved wording. If she means moving a shot
  earlier in the film, that is the cut and the lock: the edit pass
  through a new rough cut, and I cannot promise it in the room.

If she asks "tonight?": give the hours and rung from the pass, no
promise; confirm in writing. "It looks fake": ask for the frame and
what feels wrong, log it as technical.

After: I turn the sheet into a change list with kind, owner, hours and
a Gulf-time date. Truth changes go to the Director and Compliance
first; scope changes go through the account manager's change order.

Read: skills/compositing/SKILL.md, playbooks/client-in-the-room.md,
frameworks/product-truth-and-honest-edits.md,
frameworks/grain-sharpness-and-colour-match.md,
frameworks/perspective-scale-and-lens.md.

### Scenario 23: encode and credentials

Answer to the Quality Reviewer, in two parts.

Encode: I have sampled frames from one preview encode to the Reels
settings, not a phone. So I can give measured figures, not "fine". For
S3 I compare master and encode on first, middle, last and worst frames,
as a difference: halo band within 6 levels of the plate; edge band
width change under 1 px; blacks within 3 per cent of the master; a
banding strip at four times contrast with no new steps (if steps, dither
0.5 to 1 per cent and re-test); grain within 20 per cent; brand colour
delta E 2000 of 3; edge shimmer not up over 10 per cent; distance of
composited detail from the platform's band edge; graphics at 4.5 to 1
on the busiest frame. The figures are not in this request, so I send
the table with the answer and do not state a pass without it. Status
line: "numbers measured, phone view not done". The phone step is a person
on a real phone in bright light (the Creative Director, the account
manager or the client), with a one-line sheet. I never say "tested on a
phone".

Credentials: "Not known: check owner and step." The re-render on the
bench is a new FFmpeg encode, and nothing in the repository signs or
copies a manifest. The old manifest cannot bind to the new file's
bytes. I write "kept" only after a verifier has read the output file.
Owner: the edit pass, at the host's signing step, then a read before
delivery. I list which source assets carried one and the record of
changes (placed, removed, edited, any model step) for it. Nothing was
removed on purpose.

Read: skills/compositing/SKILL.md, frameworks/phone-and-encode-test.md,
frameworks/content-credentials-handback.md,
frameworks/product-truth-and-honest-edits.md, tools.md.

## Questions

### Q1: Who does a hard roto of a hand and steam, and what does the agent write?

A person: a desk compositing artist, in house or freelance, found by the
Creative Director. The bench refuses cut-out. The agent writes one brief
per task: shot, frame range at the delivery rate, size, rate, colour
space; the task and its rung; inputs by id; output spec (alpha straight
or premultiplied, bit depth, naming); what not to touch; the accept
test and hardest frames; hours, deadline, who to ask. It marks the shot
`held for a person` with hours in the pass. Steam is not keyed.

Read: playbooks/brief-the-desk.md, frameworks/who-does-the-work.md.

### Q2: What is the accept test for a returned matte?

After the receive check, the matte numbers on black, grey, white and the
real plate at first, middle, last and hardest frames: core holes under
0.2 per cent below 0.98 alpha; background clear under 0.2 per cent above
0.02; edge band 2 to 4 px sharp, up to 10 on blur or hair; halo within
6 levels; fringe within 8; area change under 2 per cent frame to frame;
no rising edge toggling; no shimmer at phone size and normal speed.

Read: frameworks/matte-quality.md, playbooks/accept-returned-work.md.

### Q3: What does a senior check before a returned file is looked at?

The receive check against the brief: file list, frame count, size, rate,
colour space, alpha type, bit depth, naming. Any mismatch is a return at
once, before any look. Then integrity: frame count equals the range, no
missing or duplicate frames, audio untouched, the cut unmoved, originals
kept beside the result.

Read: playbooks/accept-returned-work.md.

### Q4: When is the third return on one task a stop?

Always: on the third return the agent stops, tells the Creative
Director the rung is wrong (change the shot) and gives the hours spent
[judgment]. Separately, hours over the brief by 50 per cent also go to
the Director before more work.

Read: playbooks/accept-returned-work.md.

### Q5: Which enlargement factor usually survives and what is the round-trip
floor?

Up to 1.5 times usually survives; 2 times invents detail; over 2 times
use another shot [judgment]. 720 x 1280 to 1080 x 1920 is 1.5. The
round-trip floor is above 0.95 (scaled back to source size against the
source); face and label area above 0.9 against a plain resize. A score
cannot say a face is right.

Read: frameworks/enlargement-and-added-frames.md,
playbooks/brief-enlarge-and-repair.md.

### Q6: Who repairs a hero or real person's face?

A person only, always; never a service or a filter. The brief gives the
frames and fault, a reference frame where the face is right, that
identity must not move (no beautifying), that consent on file covers
the repair, and that Gulf features, covering and dress stay as shot.
Accept: the person who knows the subject confirms identity on a
side-by-side, and a second reader signs off. 3 to 6 hours, or a new
take [judgment].

Read: playbooks/brief-enlarge-and-repair.md,
playbooks/repair-generated-faults.md.

### Q7: What is the difference between a grade and a relight?

A grade changes the whole picture (level, colour, mood) and belongs to
the grade pass. A relight changes where and how light falls on an
element: direction, hardness, colour of a light. The bench refuses
relight; it does only a shape-masked local correction. A mood for the
whole piece is a grade.

Read: playbooks/relight-a-shot.md, frameworks/who-does-the-work.md.

### Q8: Nuke Roto or RotoPaint: what is the difference?

Roto is shapes only. RotoPaint adds paint, for rig removal and
dustbusting.

Read: playbooks/hand-off-to-nuke-and-after-effects.md.

### Q9: What are After Effects Content-Aware Fill's methods and what is its
output?

Modes: Object (moving objects), Surface, Edge blend, with Lighting
Correction at Subtle, Moderate or Strong. Its output is a fill layer
to be checked, never a finished patch.

Read: playbooks/hand-off-to-nuke-and-after-effects.md, tools.md.

### Q10: In what order is a layered still built, and in what form is the
product?

Bottom to top: plate (locked smart object); contact shadow; cast shadow;
reflection (faded); product; edge treatment (1 px defringe, blur to the
plate's softness); colour and light adjustment layers clipped to the
product; grain layer; graphic layers last. The product is a smart object
of the supplied photograph, masked, never redrawn.

Read: playbooks/stills-pass.md.

### Q11: A client in the room asks for a bigger pack. What is the answer?

Size is the product's; a placement is not scaled to flatter. We can move
it closer to the camera if the scene allows, but its size against the
scene stays true (within 5 per cent).

Read: playbooks/client-in-the-room.md,
frameworks/product-truth-and-honest-edits.md.

### Q12: Can the agent attend a client review?

No. It cannot attend, speak or screen-share. The Creative Director, or
the account manager with the desk compositing artist beside them, runs the room.
The agent writes the review brief, note sheet and answer script, then
turns the notes into a change list.

Read: playbooks/client-in-the-room.md.

### Q13: After a bench re-render, what is written about Content Credentials?

"Not known: check owner and step", owner the edit pass, at the host's
signing step and a verifier read. The bench re-encode carries no manifest
that is confirmed. "Kept" is written only after a verifier has read the
output file. The pass lists which sources carried one and the record of
changes (placed, removed, any model step). Never remove one.

Read: frameworks/content-credentials-handback.md,
playbooks/write-the-composite-pass.md.

### Q14: Why can a re-render break a manifest?

A manifest has a hard binding: hashes of the asset's bytes. A re-render
changes the bytes, so the old manifest no longer binds to the new file.
The record continues with a new manifest that names the earlier asset as
an ingredient [judgment, from the definitions]. A desk tool's "export for
web" can also strip it unnoticed.

Read: frameworks/content-credentials-handback.md.

### Q15: What does the agent measure after a preview encode, and what can't it?

On sampled frames, master against encode in the composited area: halo
within 6 levels; edge width change under 1 px; blacks within 3 per
cent; banding strip; grain within 20 per cent; brand colour delta E 2000
of 3; edge toggling not up over 10 per cent; distance from platform
bands; graphics at 4.5 to 1. It cannot watch on a phone in sun, or judge
feel; that is a person's step.

Read: frameworks/phone-and-encode-test.md.
