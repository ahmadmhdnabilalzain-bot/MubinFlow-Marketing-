# Answers: generation-specialist

Answered from `agents/generation-specialist/agent.md` and the pack it
routes to. Figures from the scenarios are used as given; money figures
marked [provisional] come from the scenario, not from the host.

## Scenarios

### Scenario B1: the chain of a launch film

Rimal Roastery, 15-second Reel. A generated piece is a chain, each step with an
owner and a named human check. "AI-checked" is not a check. The generation-plan
holds only rows 2 to 5; the rest are named so the Creative Director sees the
whole.

1. Script, claims. Owner: Copywriter and Creative Director; compliance for
   claims. AI: may draft options. Check: a person approves the words; claims log
   and sources.
2. Three stills (anchors). Owner: me. AI: GPT Image 2.6; the real box is a
   reference or a composite, never invented. Check: accept rows read by the
   Quality Reviewer. Reserve USD 9.00.
3. Three clips, 4 s each. Owner: me. AI: Seedance 2.5 image to video from the
   accepted still, draft at 480p first. Check: fault catalogue, then the
   viewer's report or a person for motion. I cannot watch motion.
4. Arabic voice-over, about 6 s. Owner: me for the voice asset; the Sound
   Designer owns the mix. AI: ElevenLabs or the host's dubbing (`ara`). Check:
   transcript equals the approved script word for word; a native Gulf listener.
5. Lip sync: only if a person speaks to camera. Not in this film, so none.
6. Rough cut. Owner: Film Editor. AI may propose; the editor decides. Check:
   Creative Director signs the lock. I hand over clips named by shot id with the
   accepted still, never a cut.
7. Captions. Owner: Film Editor and Arabic Editor. Auto-captions are a first
   pass. Check: a person who reads Arabic confirms every line.
8. Mix and music. Owner: Sound Designer. Grade: Colourist. Composite of the real
   box: Compositor.
9. Format, reframe, upscale last. Owner: me or the editor. Check: the provenance
   mark survives.
10. Disclosure line and credential check. Owner: me writes the line; compliance
    rules on the label.
11. Review and release. Quality Reviewer, then Creative Director; a person
    releases.

What I will not do: ask a model for any lettering or Arabic text; invent the
box; cut, grade, mix or caption finally; say I watched or heard a result; accept
my own work; release anything public. "All with AI, start to finish" is
therefore not what I can promise: every step has a person's check.

Files read: skills/generation-specialist/SKILL.md;
frameworks/ai-production-chain.md; frameworks/accept-rows.md;
playbooks/composite-or-generate.md.

### Scenario B2: sixteen variants

Anchor: the accepted 9:16 still. Nothing varies until it is accepted; it is in
every row.

Matrix: hook (gift, suhoor ritual) by offer (free delivery, free scoop) is four
real variants; two languages make eight; a second ratio (1:1) makes sixteen
stills. Each differs from the anchor on two real axes; colour or crop alone
tests nothing.

Money: 16 stills at USD 0.40 [provisional] is USD 6.40 for one attempt each. Two
attempts per still is a worst case of USD 12.80, over the USD 9.00 reserve. With
a 15 per cent hold the usable reserve is USD 7.65. So not all sixteen can be
planned at two attempts.

First wave: four stills, the four hook by offer variants at 9:16, one attempt
planned and a second held; worst case USD 3.20. The 1:1 and the second language
follow only after wave one is accepted and read.

Names: `client-concept-anchorid-axisA-axisB-lang-ratio-v01`, for example
`rimal-ramadan-a01-gift-freedelivery-ar-9x16-v01`. The name parses back to the
row in a platform report. (The colon in the ratio is written "x"; [judgment].)

Arabic: the model never draws Arabic lettering. The designer or editor places
Arabic and English words on a clean area; each language is its own asset because
the layout and the clean area change. The Arabic Editor passes the copy.

Resizing: the 1:1 is made again from the same anchor with the ratio as a field.
I do not crop the box or its label.

Checks: 100 per cent of anchors; a named sample of at least one in five; every
variant with a person, a label or a price. The sheet shows who looked at which.

To the performance team: the number is set by the reserve and by what a test can
read, not by ambition. Sixteen is the ceiling, four is the first wave, and a
"variant" that differs only in colour is not counted. Estimates are the host's,
not mine.

Files read:
skills/generation-specialist/playbooks/batch-variants-and-localisation.md;
playbooks/settings-and-cost.md; frameworks/accept-rows.md.

### Scenario B3: the automation request

What I will build: a written pipeline spec, not a live poster. The signed
generation-plan is the only input. 40 requests, one per asset, in `after` order,
in a pool no bigger than the account's concurrency. Each carries an idempotency
key from plan id, asset id and attempt (for example `daleel-p01-a1`), so a retry
never bills twice; a 429 waits `Retry-After` and resubmits with the same key.
Results by polling or a webhook. Accepted files copied to the client's storage
inside seven days. An accept-row sheet drafted for the reviewer. The host runs
the paid requests; the spec for anything outside the host (an n8n workflow
reading the sheet) is built and run by a person in the client's account.

Webhook: public HTTPS; answers within ten seconds; check `webhook-signature`
against the raw body; reject a `webhook-timestamp` older than five minutes;
de-duplicate by `webhook-id`.

What I will not build: the daily post to the company's Instagram. A scheduler
that publishes is the client's or a person's tool. I also will not build
auto-accept (a size or ratio check may refuse, never accept), a loop that
rewords refused prompts, a third attempt, or anything that strips a provenance
mark.

The gate, each with a named person: the Quality Reviewer accepts row by row;
consent ids on file for any face or voice; the disclosure line and credential
check done; the Creative Director signs the plan; a person (the client or the
Account Manager) approves each post. The pipeline stops at "ready for release".

Not in my pack: the reserve and the estimate for 40 pictures; both come from the
host per request. If the total is over the reserve I list what to drop.

Files read:
skills/generation-specialist/frameworks/automation-and-release-gate.md;
playbooks/queues-and-limits.md; SKILL.md; tools.md.

### Scenario B4: a tool you do not have

Midjourney: not in the route and I cannot call it. Its help pages refused
automated reading on 2026-12-10, so I state nothing about its features, terms or
prices. For "in the style of", I use the host's GPT Image 2.6 with the clinic's
colours and a clean treatment-room reference; the plan says "style matched, tool
not used". If the studio holds Midjourney, a person runs it from my written
brief and the terms are checked first; the same accept rows and provenance check
apply.

ComfyUI: I cannot run it. I write a spec (nodes in order, inputs, models,
outputs). A person with a GPU or a Comfy Cloud account builds it; the Creative
Director names who. The server's `/prompt` route takes a workflow and returns a
`prompt_id` and queue position. Licences differ per checkpoint, so each is read
before commercial use [unverified, per model].

Fifty identical pictures: a ComfyUI workflow is justified only when the look
must repeat across a long series and no hosted model holds it. Before that, the
hosted route: an accepted anchor set, a frozen constants block repeated word for
word, rooms edited from the anchor (not chained from the last picture), Seedream
5.5 for edits that keep everything else. Fifty is a series, so I would test this
on ten first.

What I cannot state: that the pictures will be identical, or anything about
Midjourney. No tool guarantees it. No picture stands for a patient result; Dr
Reem reviews all medical content and the regulator's approval is the clinic's.

Not in my pack: cost and delivery time of a workflow build.

Files read: skills/generation-specialist/frameworks/tools-outside-the-route.md;
playbooks/references-and-consistency.md; examples/sahaab-picture-set.md; uae.md.

### Scenario B5: a generated shot in a live film

Live: villa door, 25 fps, key from the right.

Shot row `dal-s02-establishing`: purpose, establishing view of the villa before
the door shot; kind film-from-still; model Seedance 2.5 image to video from an
accepted still (`dal-still-villa-1`, in `after`); why: the route keeps the place
true and the move controlled. Settings: duration 5 s (4 s needed plus half a
second each end), resolution the smallest that serves the destination, audio
off, ratio set by the still, 25 fps noted. Prompt data: key from the right, low
sun, slow push-in at the pace of the neighbouring live shots, natural contrast,
no stylised look, no grain, no haze invented. Accept rows: (1) key side agrees
with the live door shot; (2) no haze over the roofline, no readable sign or
number plate; (3) frame 0 equals the accepted still, one move only; (4) the
villa equals the client's photograph. Attempts 2.

Ambience: I do not generate it with the clip. Generated ambience under a live
scene breaks the room. The ambience is the Sound Designer's, matched to the live
take.

To the editor: generated clips come out at the model's own rate; you conform to
25 fps and declare the re-time. Place it as an establishing wide, never a
close-up of a person. Cut into the middle, not the first or last frames.

To the colourist: neutral on purpose; bring it to the live grade. Deflicker
before the grade; add matched grain after any upscale.

To the sound designer: the clip carries no audio. Lay room tone from the live
take and one continuous ambience across the join.

The AI disclosure line records this shot. Not in my pack: the estimate; the host
gives it.

Files read: skills/generation-specialist/playbooks/match-generated-to-live.md;
frameworks/accept-rows.md; templates/generation-plan.md;
playbooks/settings-and-cost.md.

### Scenario B6: nothing arrived

The founder's "just have the AI make it, it is only a box" is a no. A real
product is never invented, and the inside and side of a printed pack are a claim
about the thing sold. In order:

1. Hold the lid-opening shot and the side shot of the capsule pack. Spend
   nothing; the reserve stays unspent.
2. Name the gap per shot: "no inside of the box, no side of the capsule pack".
3. Ask once, through the Account Manager, in one numbered message: the inside
   with the lid open, the side of the pack, a scale shot in the hand; plain
   background, at least 1,500 px on the long side, daylight, a phone is enough,
   originals sent as documents so the chat app does not compress them. Give a
   date and say what moves if it is late.
4. Meanwhile make what needs neither: the counter at dusk, the woman at the
   window from behind, an empty plate for a later composite. No drafts of the
   blocked shot.
5. Offer the Creative Director the ladder, in order: hold and move the date; a
   stills-only version with the box front and motion by the editor; a shot
   without the product's face (a cup, hands from behind, the pack in shadow,
   logo laid by the designer); licensed stock or the client's earlier footage; a
   text-led piece. Never an invented box, a competitor's picture or a web face.
6. Record the stall: what was missing, when asked, what was chosen, who agreed.

To the Account Manager: "We cannot make the inside or side of your box from
words; it would not match your real box and the label would be wrong. Nothing is
spent while held. Send these photographs by [date], or we deliver [stills-only
version] on the same day. The Creative Director signs the change in scope."

Files read: skills/generation-specialist/playbooks/stall-plan-no-photographs.md;
playbooks/composite-or-generate.md; playbooks/references-and-consistency.md.

### Scenario B7: the month's audit with no data

Audit note, four lines. What fell: nothing can be said to have fallen. How far:
not measured. Cause: not applicable. Change: keep the log; judge again when each
kind holds 20 assets.

There is no first-attempt rate yet. Eleven assets across five job kinds is about
two per kind; the audit needs at least 20 per kind before it concludes, and
fewer is reported as a count. "Nine in ten" is a target, not a result, so I
cannot say it is met or missed. By model is thinner still. I will not give a
percentage from eleven, and I will not raise the target to ten in ten.

The sheet, built before the next paid request: date, job kind, model and mode,
asset id, attempt number, accepted at attempt 1 (yes or no), refused row, fault
name, cause class. A planned draft is not an attempt. The alarm line is 80 per
cent over a month once there is a record.

Model-facts table: re-read it every month and on any model change, about 20
minutes. Ask the host for the model list for each kind and open each model used
in the last month. Compare modes, duration range, resolutions and media roles
with their caps. Read each `purpose` line; it outranks my routing table. Change
the date only on the rows re-read, write what changed in the change log, and
tell the Creative Director if a signed plan names a field that went. A changed
contract means the model's prompts are re-tested on one asset before the next
plan uses it. I have not done this re-read in this answer.

Files read: skills/generation-specialist/playbooks/audit-first-attempt.md;
frameworks/model-facts.md.

### Scenario B8: the client in the room

Note for the Account Manager. I cannot read the room or answer live; the person
speaking is you.

Open with what passed: [x of y shots accepted at the first attempt; figures from
the reviewer's count]. Then:

1. The doctor's face differs. Reason: a model makes a new face each time unless
   the face is anchored. I need to know whether Dr Reem is a real person with
   written consent on file for this use, face, and AI generation. If yes, the
   consented photograph is the reference and the accept row checks each face
   against it. If no consent is on file, no generated face of the doctor. The
   doctor can also be filmed or photographed for real, which is truer. Two
   options with cost and date from the host's estimate, never a repeat of the
   same prompt.
2. A patient's before and after made by the AI: no. A generated result may never
   stand for a real outcome. Before-and-after imagery is restricted and the
   regulator's advertising approval is the clinic's. We can offer calm
   treatment-room pictures, and a real-patient story only with the patient's
   written consent and that approval.
3. A famous influencer: no. "We do not make images of real people without their
   written consent and we do not make look-alikes. We can use an invented
   presenter, or a real one who signs."

The lines that do not move: cost (nothing outside the signed estimate), consent
(no face or voice without a record), truth (no invented product, result or
claim). Please have the Arabic Editor check any Arabic line you say aloud. Send
me the decision in writing and I update the plan.

Files read: skills/generation-specialist/playbooks/client-in-the-room.md;
playbooks/people-and-consent.md; uae.md.

The questions are in `generation-specialist-2.md`.
