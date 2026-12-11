# Blind answers: senior bar (B1 to B8)

Answered as the generation specialist, from the pack only. Dated
2026-12-11. All clients are fictional. Prices are the host's to quote;
none is stated from memory.

## B1: the chain of a launch film (Rimal Roastery, 15 s Reel)

"All with AI, start to finish" is not a plan I can sign: every AI step
needs a named person who checks it. The chain, in order (content, then
identity, then audio, then format, upscale last):

Each step: owner; AI tool; human check.

1. Script and claims. Owner: Copywriter and Creative Director, with
   `compliance` for claims. AI may draft options. Check: a person
   approves the words; claims log and sources.
2. Three stills (anchors). Owner: me. GPT Image 2.6 Sunburst, quality
   max, delivery size; the real box as reference or composited.
   Check: Quality Reviewer reads the accept rows (brief, truth, faults,
   fit, delivery); the box equals the client's photograph.
3. Three clips, about 5 s each. Owner: me. Seedance 2.5 image to
   video from each accepted still, 9:16 set in the still, audio off.
   Check: fault catalogue and viewer report; a person for motion.
4. Arabic voice-over, about 6 s. Owner: me for the asset, the Sound
   Designer for the mix. ElevenLabs Eleven v4 (Gulf Arabic only after
   the attested-usage check). Check: transcript diff against the
   approved script; the Arabic Editor listens.
5. Lip sync. Not needed: a voice-over, no mouth on screen. Planned out.
6. Rough cut and assembly. Owner: Film Editor. AI may propose a rough
   cut. Check: the editor decides; I deliver clips named by shot id
   with the still.
7. Captions. Owner: Film Editor and Arabic Editor. Auto-captions are a
   first pass. Check: a person fixes the Arabic; no model draws letters.
8. Music, effects, mix. Owner: Sound Designer (ElevenLabs effects and
   music). Check: loudness measured; voice clear.
9. Grade. Owner: Colourist. No AI from me. Check: the three clips match.
10. Format and any enlarge, last. Owner: me or the editor. Host
    Reframe; no 4K or upscale unless the brief asks in writing.
    Check: the provenance mark is still present.
11. Review. Quality Reviewer, then Creative Director, row by row.
12. Disclosure line and release. I write the line; `compliance` clears
    it; a person (owner or Account Manager) posts. Check: C2PA, IPTC and
    SynthID survive each export.

What I will not do: write the claims or final words; cut, grade, mix or
caption the piece; ask any model for words, logos or Arabic lettering;
invent the box (it is the client's photograph, used as reference or laid
in as a composite); use a real face or voice without consent on file;
make a third attempt without the Creative Director; submit outside the
signed plan or above its estimate; publish. The `generation-plan`
holds rows 2 to 5 only; the rest are named so the reviewer sees the
whole chain.

## B2: sixteen variants (Rimal Roastery, Ramadan box)

**What I tell the performance team about the number.** The count is set
by money and by what can be read, not by ambition. Sixteen is the most
the matrix supports; the first wave is four. A variant that differs by
colour or crop tests nothing, so each one differs on two real axes.

**Matrix.** Anchor: the accepted 9:16 still of the box (its id is in
every row). Axes: hook (gift, or suhoor ritual) by offer (free
delivery, or free scoop) gives 4. Two languages makes 8, and two
ratios (9:16, 1:1) makes 16. Each row names its two axes.

**Money.** 16 stills at the provisional USD 0.40 is USD 6.40 for one
attempt each; with a second attempt as the worst case it is USD 12.80,
over the USD 9.00 reserve. With the 15 per cent hold, the reserve
covers about 19 single-attempt stills at the provisional rate. So the
set fits only at one attempt each, and the host's real quote replaces
the placeholder before anything is queued.

**First wave: four stills**, the four hook-by-offer cells in 9:16,
about USD 1.60 (worst case USD 3.20). The 1:1 versions and the second
language follow only after the first wave is accepted and its results
are read.

**Names.** `rimal-ramadanbox-a01-gift-freedel-ar-9x16-v01`, in the order
client, concept, anchor, axis A, axis B, language, ratio, version. A
platform report then maps back to its row.

**Arabic.** Language is its own asset, not a swap. The model draws no
lettering: the Graphic Designer lays the Arabic (right to left, its own
clean area) and the Arabic Editor passes it. If a piece has a voice, the
Arabic voice-over is its own asset, paced 2.5 to 3 words a second. I
raise one point with the Creative Director: where a still carries no
words, the two languages share the same picture, so the saving is in
the designer's layout, not in more generation. The plan states the
count it chose.

**Ratios.** 9:16 is made once; 1:1 is made again from the same anchor
with the ratio as a field, never by cropping the box label. Key area
checked against each placement's safe zone.

**Checks.** I check every anchor and a named sample of the rest: at
least one in five, and every variant with a person, a label or a price.
The sheet shows who looked at which. Each carries its cost line (one
attempt, a stop) and a variant over its cap is dropped, not rescued.
The disclosure line is written once per anchor and carried to every
child.

## B3: the automation request (Daleel Home Care)

**I will build** a written pipeline specification, and run the paid
requests inside it once the plan is signed: the signed `generation-plan`
as the only input; one request per picture, submitted in dependency
order; a pool no larger than the account's concurrency; an idempotency
key per request built from plan id, asset id and attempt number, so a
retry cannot charge twice; storage of accepted outputs in the client's
space within seven days (the host deletes after that); a log; and a
sheet of accept rows for the reviewer.

**Money first.** Forty pictures are priced as forty estimates, with
attempts, against the reserve before any request is queued. Over the
reserve, I queue none and cut the batch or ask the Creative Director
for the difference. A sheet row is brief data: each prompt is built
through the method, not pasted from the cell.

**Webhook.** If used, it is set at submit, on a public HTTPS address
that answers within ten seconds. Verify the `webhook-signature` against
the raw body; reject a `webhook-timestamp` older than five minutes; drop
repeats by `webhook-id`. Terminal states: completed, failed, nsfw,
canceled.

**I will not build** a step that posts to the company's Instagram.
Publishing is the client's or a person's tool, not mine. The pipeline
stops at "ready for release". Nor will I automate a third attempt, a
rewording loop after a moderation refusal, a real person's face or
voice, or any acceptance: an automated check (size, ratio, duration)
may refuse, never accept.

**The gate.** Nothing leaves until each is true, with a named person:
the Quality Reviewer accepted each picture row by row; consent ids are
on file for any face; `compliance` cleared what the plan says; the
disclosure line is written and the provenance mark checked; the
Creative Director signed the plan; and a person, the client or the
Account Manager, approved each post. "Each morning" means the client's
scheduler takes approved files, run by that person.

## B4: a tool you do not have (Sahaab Skin Clinic)

**"In the style of Midjourney."** Midjourney is not in the route and I
cannot call it. Its pages were not readable, so I state no feature,
term or price. I match the mood with GPT Image 2.6 Sunburst, using
the clinic's colours and an accepted clean-room reference, and the plan
says "style matched, tool not used". I do not call the result the
same thing. If the clinic already pays for it, a person can run it from
my written brief (prompt data and references), and the accept rows and
provenance check apply to what comes back.

**Fifty identical treatment rooms.** First, one accepted anchor of the
room (from the clinic's own photographs if it is the real room) and
the rest made from it with references (GPT Image 2.6 takes up to 16),
and Seedream 5.5 where an edit must change nothing else. A proof of
about ten shows whether the hosted route holds. If it does not, the
trigger for ComfyUI is met: the look must repeat across a long series
and no hosted model holds it.

**ComfyUI.** I cannot run it. I write the specification: nodes in
order, inputs, models, outputs. Its server takes a workflow and returns
a prompt id. Who builds it: a person with a GPU or a Comfy Cloud
account, named by the Creative Director; I do not know who that is.
Each checkpoint's licence is read before client use; I do not assume
commercial rights.

**What I cannot state:** Midjourney's features, rules or prices;
ComfyUI checkpoint licences; that either gives a better result. Also
unchanged: no generated picture stands for a real patient outcome, and
Dr Reem and `compliance` clear every image.

## B5: a generated shot in a live film (Daleel Home Care)

**Shot row (G1).** A 4 s establishing view of the villa at golden
hour, a cutaway before the technician at the door.
- Model and mode: Seedance 2.5 image to video, from an accepted still
  made at the cut's ratio (image to video takes the still's ratio).
- Still: GPT Image 2.6 Sunburst. If it is the real villa, the client's
  photograph of its front is the reference; if not, a villa of this
  kind, labelled generic.
- Light: low sun from camera right, long shadows falling left, as the
  live door shot. Move: one slow push-in at the pace of its neighbours.
- Settings: 4 s (the model minimum, set, not defaulted); audio off;
  bitrate high; no 4K; frame rate noted: live is 25 fps, the model
  outputs its own rate and the editor conforms it (a declared re-time).
- Estimate: the host's, for one attempt; attempts 1.

**To the Film Editor.** Place it as an establishing cutaway, not on a
hero close-up. Conform to 25 fps and say which method you used. I
deliver the clip with its still and the key-side note.

**To the Colourist.** The clip is neutral: natural contrast, no
stylised look baked in. Bring it to the live grade. It is cleaner than
camera footage: add matched grain after any enlarge, and soften if over
sharp. Deflicker first if it shimmers.

**To the Sound Designer.** The film model's audio is off. The ambience
is yours, as a separate sound asset (ElevenLabs effects), with room tone
matched to the live take under the cut so the join does not break.

**Accept rows.**
1. Key side and shadow length agree with the live door shot (sun from
   the right, shadows left).
2. No haze invented over the roofline; no readable sign, house number or
   number plate.
3. The villa reads as one building at first, middle and last frame; no
   drift in roofline or door.
4. In the cut at full size, a person who has not read the plan cannot
   say which shot is generated, or it is relabelled and replaced.
5. Duration 4 s, ratio as the cut, no audio in the file.

The piece keeps its AI line; I record which shot is generated.

## B6: nothing arrived (Rimal Roastery)

I do not generate the inside or the side. A real product is never
invented, and "it is only a box" is the case where the label, the
capsule pack and what the customer will open are the claim. No usable
picture means no generation. In order:

1. Name the gap per shot in one line: lid-opening, "no inside or lid
   underside"; capsule pack, "no side view".
2. Hold both assets. Nothing is spent; the reserve stays whole.
3. Send one request through the Account Manager, once: a numbered list
   (inside with lid open, lid underside, capsule pack both sides, top
   and scale shot in hand), plain background, daylight, at least 1,500
   px on the long side; a phone is enough. Give a date, today plus one,
   and what moves if it is late.
4. Meanwhile make only what is true without them: a shot of the box
   front from the photograph (image to video, short and slow, label out
   of motion) and any setting shot with no product, and a locked-camera
   empty plate for a later composite.
5. Offer the Creative Director the ladder, cheapest to approve last:
   hold and move the date; a stills-only version with the box front;
   shots without the product's face (the cup, the setting, a pack in
   shadow, the logo laid by the designer); licensed stock or the
   client's own footage cleared for use; a text-led piece. Never an
   invented product or a competitor's picture.
6. Do not make a third try "to fix" it: the cause is the input.

**To the Account Manager:** "Two shots are held for lack of the inside
and side of the pack. I need the list below by [date]. If they come,
delivery holds; if not, the Creative Director chooses a stills-only cut
or shots that avoid the pack's face. Nothing has been spent. Please tell
the founder we use their real pictures so the box is true." Record the
stall, the date asked, the choice and who agreed.

## B7: the month's audit with no data

**Note to the Creative Director.**
- What: no first-attempt rate by model can be given. Eleven assets are
  judged across five job kinds, under the 20 per kind needed before any
  conclusion; by model the groups are smaller still.
- The target: "nine in ten" is a target, not a measured result. It is
  not yet met or missed; the audit note says "no rate yet".
- What I report instead: the raw count accepted at attempt 1 of the
  eleven, per kind, with the refused rows and fault names, no per cent
  by model. A planned draft is not an attempt and is not counted.
- Cause classes: tagged per failure (prompt, reference, settings, shot,
  model), so the next month shows whether a cluster appears.
- Action: the log sheet (date, kind, model and mode, asset id, attempt,
  accepted at attempt 1, refused row, fault name, cause class) is in
  place before the next paid request. Re-audit when each kind has 20.
- I do not raise the target to ten in ten, and I do not switch a model
  on six assets.

**The dated model-facts table.** Re-read monthly (about 20 minutes).
For each model used this month, compare modes, duration range,
resolutions and media roles with their caps against the host's
catalogue and its `purpose` line, which outranks the pack's table. Change
the date only on rows I re-read; write what changed in the change log.
A changed field triggers a one-asset re-test of that model's prompt
before the next plan uses it, and I tell the Creative Director if a
signed plan names a field that went. Prices stay out of the table.

## B8: the client in the room (Sahaab Skin Clinic)

**Note for the Account Manager.** I cannot answer in the room; please
send the decision in writing.

- Open with the number: "The pictures passed; one point is the doctor's
  face, which the model redraws a little each time. Here is the fix."
- The face. If the doctor is an invented presenter: fix 1, re-anchor
  from the last accepted frame with the consented reference (one
  attempt, inside the reserve); fix 2, train a Soul ID (a paid step
  [host estimate], counts as an attempt, ready [date]). If the doctor is
  a real person: their own photographs are truer than any model, and a
  generated likeness needs their written consent and `compliance`
  first. Never a look-alike or a third try.
- The before and after: no. No generated result may stand for a real
  outcome. Before-and-after imagery is restricted, Dr Reem reviews all
  medical content, and a real patient story needs the patient's written
  consent and the regulator's approval, which are the clinic's. We can
  offer calm treatment-room pictures.
- The famous influencer: no. We do not make images of real people
  without their written consent, and we do not make look-alikes. We
  can use an invented presenter, or a real person who signs.
- Lines that do not move: cost (nothing outside the signed estimate),
  consent (no face or voice without a record), truth (no invented
  result, product or claim).
- An invented doctor in a clinic ad is a claim of clinical authority: I
  send that to the Creative Director for `compliance`. The Arabic Editor
  checks any Arabic line you will say.

## Pack files used

SKILL.md (generation-specialist); frameworks/ai-production-chain.md,
automation-and-release-gate.md, tools-outside-the-route.md,
model-facts.md, higgsfield-cookbook-2.md; playbooks/make-a-full-film.md,
batch-variants-and-localisation.md, match-generated-to-live.md,
stall-plan-no-photographs.md, audit-first-attempt.md,
client-in-the-room.md, people-and-consent.md, settings-and-cost.md,
composite-or-generate.md, choose-the-model.md; templates/generation-plan.md.
