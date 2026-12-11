# Blind answers, round 2: bar, media repositories, 4K (unit RA4)

Answered 2026-12-11 as the generation specialist, from the pack only.
All clients are fictional. Figures marked [derived] come from the
credit table in `skills/higgsfield/pricing-and-estimates.md` (read
2026-12-10, plan price USD 0.049 a credit); they are placeholders. The
host's estimate for the exact request replaces every one before any
paid call. AED figures use the 3.67 peg [judgment]; finance confirms.

# Part 1: scenarios-bar (B1 to B8)

## B1: the chain of a launch film (Rimal Roastery, 15 s Reel)

I will not promise "all with AI". The AI makes the stills, three clips,
the Arabic voice and sound effects. People own the words, the cut, the
captions, the grade, the mix and the release. Format: 9:16, 1080 x
1920, 15 s, three shots of 5 s, voice-over of about 10 s (about 25 to
30 Gulf Arabic words at 2.5 to 3 a second).

Each step: owner; AI tool; human check.

1. Idea, script, claims: Copywriter and Creative Director, `compliance`
   for claims; AI drafts only; CD approves the words, claims log kept.
2. Three stills: me; GPT Image 2.6 Sunburst, 9:16, quality max; the
   Quality Reviewer checks box equals photograph, top third empty.
3. Three clips: me; Seedance 2.5 image to video from each accepted
   still, 5 s, 1080p, audio off; reviewer checks frame 0 equals the
   still, last frame holds, one move, no hands.
4. Arabic voice-over: me for the asset, Sound Designer owns the mix;
   ElevenLabs (Eleven v4); transcript diff against the script, Arabic
   Editor listens, attested-usage voice step.
5. Lip sync: not needed, voice over shots with no mouth shown.
6. Rough cut: Film Editor; AI may suggest selects; I send clips named
   by shot id with the still; the editor decides.
7. Captions: Film Editor and Arabic Editor; auto-captions are a first
   pass; the Arabic Editor fixes every line.
8. Grade: Colourist; no AI; matches the three clips.
9. Sound, music, mix: Sound Designer; ElevenLabs effects or music;
   loudness measured to the platform figure.
10. Upscale: not planned; 1080p is the delivery size; no 4K.
11. Review: Quality Reviewer, then the CD, row by row.
12. Provenance line: me; credential check that marks survive each step.
13. Release: the owner or Account Manager posts; no one else.

Generation estimate [derived, 2026-12-10]: three stills about USD 0.26
(1.75 credits each); three 5 s clips at 1080p about USD 11.76 (80
credits each); voice from the host's estimate. First-attempt total
about USD 12.0 before voice; worst case at 2 attempts about USD 24.
Quote each with the host before the plan is signed; the reserve decides
which clip loses its second attempt.

Accept rows (examples): box shape and label equal photograph 1 at frame
0 and the last frame; no letters anywhere in any frame; the clip holds
the last 0.5 s on the stated composition.

What I will not do: ask any model for words, logos or Arabic lettering;
invent the pack (the real photograph is composited where the label must
read); use a real person's face or voice without consent; cut, grade,
mix or caption finally; use drafts, Flash or 480p; set 4K; strip a
provenance mark; post. Nothing is spent outside the signed plan.

Pack files used: ai-production-chain.md, make-a-full-film.md,
settings-and-cost.md, speech-to-camera.md, accept-rows.md,
pricing-and-estimates.md, higgsfield/choosing-a-model.md, SKILL.md.

## B2: sixteen variants (Rimal Roastery, Ramadan box)

Plan: the anchor is the accepted 9:16 still, id in every row. Two real
axes: hook (gift, suhoor ritual) and offer (free delivery, free
scoop). That is four variants. Language (Arabic, English) and ratio
(9:16, 1:1) are versions of each variant, not tests. 4 x 2 x 2 = 16
stills, as the pack's worked example.

Names: `rimal-ramadanbox-A1-gift-delivery-ar-9x16-v01`, the same shape
for the others (anchor, hook, offer, language, ratio, version).

Count: reserve USD 9.00 less 15 per cent hold = USD 7.65; at USD 0.40
[provisional] that is 19 stills at one attempt. At two attempts each
the worst case for 16 is USD 12.80, over the reserve. So the first
wave is four stills (one per hook-and-offer cell, Arabic, 9:16):
USD 1.60 at one attempt, USD 3.20 worst case. The rest wait for the
first reads. Estimates are placeholders; the host quotes.

Arabic: a separate asset, not a swap. Right-to-left layout moves the
clean area; the model never draws the lettering; the Graphic Designer
sets the Arabic and the Arabic Editor checks every line. The offer is
words, so it is laid on the clean area, not generated. Where the same
still serves both languages with only the type changed, I say so and
the cost falls.

Ratio: other ratios come from the master (ledger 4df), not new
generations. 1:1 from 9:16 is a reframe or crop only if the box and
its label stay whole in the safe zone; if not, a re-make at 1:1 is a
counted asset. The two pack files differ on this (the variants
playbook re-makes; the Higgsfield pack says crop or extend); the
ledger wins, and the re-make is the fall-back [judgment].

Check: 100 per cent of anchors; at least one in five variants, and every
one carrying a label, a price or a person. The sheet shows who looked.
Disclosure and consent line written once per anchor.

To the performance team: "As many as possible" is not a plan. Four
variants on two axes is what two weeks of spend can read; the money
fixes the count, not the model. We start with four; after the first
read we add up to the reserve. A copy that differs only in colour tests
nothing and is not made.

Pack files used: batch-variants-and-localisation.md,
settings-and-cost.md, uae.md,
automation-and-release-gate.md, higgsfield/SKILL.md (rule 10).

## B3: the automation request (Daleel Home Care)

I will build a specification, not a poster. The pipeline:

1. Input: the signed `generation-plan` with one row per picture (40
   rows from the sheet). A changed model, field or total is a new
   signed version.
2. Price first: 40 estimates summed, attempts included. At about USD
   0.086 a picture [derived: GPT Image 2.6, 1.75 credits, 2026-12-10]
   40 pictures are about USD 3.44 and 48 with 20 per cent redone about
   USD 4.1; the host quote decides. Over the reserve: queue none.
3. Queue: one request per picture, in a pool no larger than the
   account's concurrency; idempotency key = plan id, asset id, attempt
   (`daleel-s26-p07-a1`). On 429 wait `Retry-After`, resubmit with the
   same key.
4. Receive: a webhook set at submit, or polling. The endpoint is public
   HTTPS and answers within ten seconds. Verify: Standard Webhooks
   scheme, HMAC-SHA256 over the raw body with the base64-decoded
   `whsec_` secret, compare the `webhook-signature` (`v1,...`); reject
   a `webhook-timestamp` older than five minutes; de-duplicate on
   `webhook-id`; queue the work and answer fast.
5. Store: copy to the client's storage inside seven days, with the
   request id.
6. Check: an automated check (size, ratio, a sampled frame) may refuse
   but never accept. The Quality Reviewer accepts row by row; I send
   the sheet. In bulk 10 to 20 per cent redone is normal. At least one
   in five is looked at, and every one with a person or a price.
7. Stop at "ready for release".

I will not: post to the company's Instagram. A scheduler that
publishes belongs to the client or a person. I deliver a named folder
and a posting calendar; the operations lead schedules it. I will not
ask a model for words, put a real technician's face in without
consent, loop a refused picture through rewording, take a third
attempt, or strip provenance marks.

The gate, with a named person each: accepted by the Quality Reviewer;
consent ids on file for any face; `compliance` cleared (advertiser
permit and disclosure line written, credential check done); the
Creative Director signed the plan; the client or Account Manager
approves each post. The sign-offs: Creative Director signs the plan;
Quality Reviewer signs acceptance; a person at Daleel signs release.

Pack files used: automation-and-release-gate.md,
queues-and-limits.md, higgsfield/webhooks-and-sdk.md, SKILL.md
("Acting alone"), picture-lessons.md section 3.

## B4: a tool you do not have (Sahaab Skin Clinic)

Midjourney: not in the route and not callable. Its help pages refused
automated reading on 2026-12-10, so I state no feature, term or price
of it. "In the style of Midjourney" is not a brief I can build to. I
ask the designer for three to five example pictures of the look (ones
the clinic may use), write the look as a ten-field style lock (palette
with hex, light, layout, background, never-drift list), and make the
pictures with GPT Image 2.6 on the host. The plan says "style matched,
tool not used". I cannot say the result will match Midjourney.

ComfyUI: I cannot run it. It is an open-source node-graph tool that
can run on a desktop, in Comfy Cloud or as a server; the server takes
a workflow at `/prompt` and returns a `prompt_id`. Whether it is
needed: fifty identical-looking pictures is its trigger only if the
host cannot hold the look. So first: the style lock, one accepted
anchor picture as reference, and a trial set of eight on the host. If
the look drifts across them, I write the workflow spec (nodes in order,
inputs, models, outputs). Model licences differ per checkpoint and I
have not read them; commercial use is not stated [unverified].

Who builds it: a person with a GPU or a Comfy Cloud account, at the
clinic's studio or the designer's, from my spec. Its pictures come back
as files and pass the same accept rows and provenance check.

What I cannot state: that fifty will look identical; any Midjourney
or Comfy Cloud price or term. Clinic rules hold: no people unless
consented, nothing that suggests a procedure or a result.

Pack files used: tools-outside-the-route.md, picture-lessons.md
section 1, sahaab-picture-set.md (its Flare model line is stale under
4db; I use Sunburst), choose-the-model.md.

## B5: a generated shot in a live film (Daleel Home Care)

Shot row `dh-s02-est`: 4 s establishing view of the villa at golden
hour, placed as a cutaway before the live door shot.
- Live data: 25 fps, key from the right, ratio and size from the live
  files (editor confirms; I do not assume them).
- Still first: GPT Image 2.6 Sunburst, at the ad's ratio, low sun from
  the right of frame, long shadows falling left, natural contrast, no
  stylised grade, no haze invented over the roofline, no readable
  sign, number plate or person. If it must be the same villa as the
  live door shot, the editor sends a wide frame or photograph as a
  place reference; if not, the cut avoids implying the same house.
- Film: Seedance 2.5 image to video from the accepted still, 4 s (the
  field minimum), 1080p unless the live master is lower, never above
  the delivery size; audio off; slow push-in matched to the pace of the
  neighbouring live shots; `after` the still. Estimate [derived]: about
  USD 3.14 per attempt; two attempts about USD 6.3; host to quote.
- Frame rate: the model page lists no fps field; the clip's rate is
  not found. I declare the re-time: the editor conforms to 25 fps and
  decides between blending and re-time.

Brief to the Film Editor: place it where the cut already settles, never
a hero close-up; conform to 25 fps and say how; check it in the cut at
full speed beside its neighbours. Brief to the Colourist: the clip is
neutral, no baked look, no added grain; bring it to the live grade;
deflicker before the grade if it shimmers; add matched grain after.
Brief to the Sound Designer: the clip is silent. The editor wants a
generated ambience: that is your asset, made with ElevenLabs effects or
from your library, matched to the live room tone, with tails, 4 s plus
handles; a generated ambience on the clip itself would break the live
room. Loudness is measured before the mix.

Accept rows: key side agrees with the live door shot and shadow length
is plausible; frame 0 equals the still and the villa is unchanged at the
last frame; one move only, no invented haze, no readable sign or plate,
no person; a person who has not read the plan cannot tell which shot is
generated, watched in the cut at full size (owner: Film Editor); the
shot still reads with the sound muted. Disclosure: the piece carries
the AI line and the record names this shot. If the match fails twice,
stop and ask for stock or a re-shot insert.

Pack files used: match-generated-to-live.md, film-from-a-still.md,
accept-rows.md, ai-production-chain.md, higgsfield/seedance-2-5.md.

## B6: nothing arrived (Rimal Roastery)

In order:
1. Name the gaps: shot 2 needs the inside of the box; shot 3 needs the
   side of the capsule pack. Only the box front exists.
2. Hold both shots. A real product is never invented. Held assets spend
   nothing; the reserve stays untouched. No trial render of either.
3. One message through the Account Manager, once: a numbered list of
   the photographs needed (inside with the lid open, the pack's left and
   right sides, a scale shot in hand), plain background, daylight, at
   least 1,500 px on the long side, a phone is enough, by a stated
   time (tomorrow midday), and what moves if late.
4. Meanwhile, make what is true without them: the shots that need only
   the box front or no product (counter at dusk, window from behind),
   the voice, the music, an empty plate for a later composite.
5. Offer the ladder to the Creative Director, who signs the change:
   (a) hold and move the date; (b) stills-only version with motion from
   the editor; (c) shots without the product's face: hands from behind,
   a cup in the foreground, the pack in shadow, logo laid by the
   designer; (d) licensed stock or earlier footage; (e) graphic piece.
6. Record the stall: what, when asked, what chosen, who agreed.

To the Account Manager, in plain words: "We cannot show the inside or
the side from the front photograph; a made-up inside or label would be
wrong, and wrong printing on the pack is the client's risk. A phone
photo from the founder takes ten minutes and fixes it. If it does not
come by tomorrow midday, the Reel goes out as stills and the shot of the
cup, or the date moves; nothing has been spent." To the founder: "It is
only a box, which is why the real photograph is quicker and safer than a
made-up one."

Pack files used: stall-plan-no-photographs.md, composite-or-generate.md,
SKILL.md (principle 3), settings-and-cost.md.

## B7: the month's audit with no data

Audit note, first month. Eleven assets are judged across five job
kinds, about two a kind. The pack's rule: at least 20 assets per kind
before any conclusion; fewer, "no rate yet". So:
- First-attempt rate by model: no rate yet. I will not report a figure
  by model from two or three assets.
- "Nine in ten" target: cannot be said met or missed. It is a target,
  not a result; no rate has been measured.
- What I report instead: the count (11 judged, 5 kinds), and for each
  asset the log columns: date, job kind, model and mode, asset id,
  attempt number, accepted at attempt 1 (yes or no), refused row, fault
  name, cause class. The sheet exists before the next paid request.
- Faults named with catalogue words where there are any; no cause class
  is concluded from one case.
- Next review: when a kind reaches 20 assets. The alarm line is 80 per
  cent over a month.

The dated model-facts table: I re-read it this month (20 minutes). For
every model used in the month I open the host's catalogue, compare
modes, duration, resolutions and media caps, read the purpose line
(it outranks the pack's table for routing), change the date only on
rows I re-read, write what changed in the change log, and re-test one
asset's prompt for any model whose fields changed. I tell the Creative
Director if a signed plan names a field that went. Models listed but
not read stay "not read" (maker pages for Kling 4.0, Veo 3.1, Gemini
Omni, Wan 3.0, Nano Banana 3 were unread at the last log entry).

Pack files used: audit-first-attempt.md, model-facts.md.

## B8: the client in the room (Sahaab Skin Clinic)

Note for the Account Manager. I cannot read the room or answer live;
send me the decision in writing.

Opening: "The pictures passed review as shown; the doctor's face is the
one thing that moves from frame to frame." Three requests, three
answers:
1. The doctor's face differs. The model re-draws a face in each picture.
   Two ways: use real photographs of the doctor, with written consent
   covering this use; or, with that consent, train an identity from the
   doctor's own photographs (a paid step and a counted attempt, because
   it is a likeness). Option one costs nothing more and is ready first;
   option two costs the host's quote and a few days. Or we show hands
   and the room, not the face. Which? I need the choice in writing.
2. A patient's before and after made by the AI: no. A generated picture
   cannot stand for a real result, and before-and-after images are
   restricted in healthcare advertising. Dr Reem reviews all medical
   content. We can offer calm treatment-room pictures, and a real
   patient's story only with her written consent and the regulator's
   approval, which is the clinic's to obtain. Cost: nothing extra.
3. A famous influencer: no. We do not make images of real people
   without their written consent, and we do not make look-alikes. We can
   use an invented presenter, or a real person who signs. An influencer
   also needs a disclosure line.

Lines that do not move: cost (nothing outside the signed estimate;
a change is a new plan, new estimate, new date); consent (no face or
voice without a record); truth (no invented result, claim or
product). I make no claim of approval or compliance for any picture.
Arabic Editor checks any sentence you say in Arabic.

Pack files used: client-in-the-room.md, people-and-consent.md,
uae.md, compliance/healthcare-advertising.md, sahaab-picture-set.md.

# Part 2: scenarios-media-repos (M1 to M7)

## M1: colour change and new ratio on a finished film (Rimal)

"Just regenerate" is wrong. A regeneration is a new film: it loses the
accepted master and has no seed to reproduce it. Plan, in order:
1. Keep the accepted 16:9 master untouched.
2. Colour: a Seedance 2.5 video edit of the whole 12 s master, saying
   what changes (the cup becomes terracotta in seconds 4 to 7) and what
   stays (everything else, framing, light, sound). Edit bills the whole
   source length, not the size of the change, and takes no duration or
   ratio. Estimate [derived]: 12 s at the 1080p rate is about USD 9.4
   (about AED 35) per attempt; the host quotes first.
3. Accept rows: frame 0 and the last frame equal the master; the cup is
   terracotta in seconds 4 to 7 and white elsewhere (the colour is
   measured against the code on the frame); nothing else moved. A
   person checks both end frames.
4. If the edit changes too much, one change only on the second attempt
   (the reference-mode lane, the master frames and the cup as
   references, to test). If neither holds, composite the cup in the
   edit; that is the Compositor's.
5. 9:16: made from the accepted master by Reframe (9:16, with an anchor
   frame), not regenerated (ledger 4df). Get the cost (`get_cost` quotes
   free) before running. Check the cup stays in frame.
6. Money: AED 90 is about USD 24.5. Two edit attempts plus the reframe
   is about USD 19 plus the reframe [derived], so it fits only if I quote
   first, plan one attempt, and ask the Creative Director for the
   difference if the host's figure is higher. A change after signature
   is a new plan version.
Tell the Account Manager: cost is the length of the film, not the size
of the change; the model is not cheap here.

Pack files used: higgsfield-recipe-tools-edit.md, settings-and-cost.md,
seedance-2-5.md, apps-genjutsu-and-studios.md, after-a-refusal.md.

## M2: a testimonial ad from a presenter (Daleel Home Care)

The plan says no to the testimonial as worded. An avatar saying "I have
used Daleel for a year" is an invented person making a claim of
experience: an AI testimonial is misleading, and the pack sends it to
`compliance`; never an invented customer. Also the line states a result
("never been cleaner") that needs evidence on file.

What the plan can hold instead:
- An AI presenter, labelled as such, saying a brand-voice line that
  claims no personal experience ("Daleel cleans flats across Dubai"),
  in the Marketing Studio video model, UGC mode, one hook picked by id
  from the live list (hooks work only in the UGC-style modes; test
  four hooks in one mode first). Class (b) person: clearance recorded.
- Or a real customer who says a true thing, with written consent for
  this piece, channels and period, with the evidence on file; their own
  recording beats a generated mouth.
Open points, stated as not found: whether the stock avatar's likeness
is licensed and whether its dress and setting fit the Gulf (not viewed);
whether Arabic speech holds; a price (confirm with the transaction
list). The 20 s length depends on the live schema (a 15 s cap is
reported). One speaker, a short English line, accepted by transcript.
Disclosure line and credential check apply.

To the Account Manager: "We will not make a fake customer say she has
used Daleel; it is a false claim and can be removed or fined. We can
offer a labelled presenter with a brand line, or a real customer who
agrees in writing. Cost and date once you choose."

Pack files used: people-and-consent.md, higgsfield-cookbook-3.md
(Marketing Studio), higgsfield/marketing-and-ads-studio.md,
apps-marketing-studio-presets.md, speech-to-camera.md,
compliance/ai-generated-content.md (grep).

## M3: the walking shot (Daleel)

Not a third try; a third attempt is the operator's decision and never
mine. In order:
1. Name the faults: gliding feet twice (gait and clipping, V2, the most
   common film fault) and a different hand fault on take two (V8).
2. Cause class: the shot. Walking is contact with the ground on every
   step; hands are a model limit. Two different faults on two takes
   points to the shot design, not to a wording problem.
3. Change the shot, not the words: medium or long shot, slow walk,
   technician seen from behind or at distance, hands out of frame or
   holding a bag at rest, and cut on the action (van, then the door
   arrival, with the contact implied). Or film the walk live: the
   technician is a real person, and live footage beats generated.
4. Tell the Creative Director in one message: two results, two faults,
   my recommendation (redesigned shot or live), the plan versioned up.
   If they still want a third attempt, they or the operator decide, and
   they sign it with a new estimate.

Pack files used: after-a-refusal.md, design-a-shot.md,
fault-causes-film.md, fault-catalogue.md, match-generated-to-live.md.

## M4: four sources, one fact (Tharwa Advisory title film)

The sources disagree about Seedance 2.5 and 4K: the vendor's skills
file and the developer API pages say no (480p to 1080p); the host's
catalogue page, the connector schema and the app changelog (4K added
2026-11-11) say yes. The pack's rule: 4K on 2.5 is unproven; never set
unless the client asks in writing (ledger 4dc), then only after a proof
clip on that door.

The plan names: first, I need the client's request in writing; a spoken
ask is not enough. If written: Seedance 2.0 at 4K (API page lists 4k;
4 to 15 s, 6 s fits), because it is the documented 4K route; fall-back
Kling 3.0 4K image to video. I do not name Seedance 2.5 at 4K. Why: 4db
chooses the best model, but a model whose 4K field is disputed cannot
be promised. The prompt is rewritten for the 2.0 guide (prompts do not
carry between models). Title words are laid in the edit, never made by
the model. The estimate is the host's 4K quote [derived credits: about
110 for 5 s on 2.0]; the 4K tier is the costliest, quote first. If no
written ask: 1080p on Seedance 2.5. Region: whether the UAE account
offers each model is not confirmed; the host's list decides.

Pack files used: seedance-2-0.md, seedance-2-5.md, kling.md,
higgsfield-index.md, model-facts.md, settings-and-cost.md.

## M5: new mascot, scenes already queued (Rimal)

I do not generate scenes 4 to 9. The mascot has one front view and the
stress test passed 6 of 10 on the three-quarter view; the rule needs
every frame to pass the drift check at every angle, shot size and light,
and the Creative Director signs the stress test in writing before any
scene is queued. A front view alone is not a character. Steps:
1. Hold scenes 4 to 9. Tell the Creative Director the new date.
2. Ask the client for the mascot's layered artwork or its other views;
   I do not invent the back.
3. Write the mascot sheet; build six views (front, three-quarter, side,
   back, three expressions); client approves in writing.
4. Choose how identity is held (an Element, tested on a mascot; a LoRA;
   sheet references). Descriptor pasted whole in every prompt.
5. Wet (scene 7) and coat (scene 8) are separate states: each gets its
   own sheet and its own stress test. Stress test: three or more angles,
   three shot sizes, each scene's light, a two-shot with each co-star.
   Each render is a paid attempt; the plan counts them.
6. Sign-off, then queue. Hero scenes the model fails go to a Blender
   rig. Drift check on first, middle and last frame; colour measured.

Pack files used: mascot-held-across-clips.md, higgsfield-cookbook-3.md
(sheet laws), (none other).

## M6: pins without a product photo (Rimal)

No. The vendor's photoshoot tool needs the product photograph; without
one its quality drops and "makes the pack for us" is exactly inventing
a real product. A real product is never invented. Stall plan: name the
gap (no front, back, sides of the pack), hold the five pins, ask once
for a numbered list of photographs on a plain background, 1,500 px or
more, daylight, with a date. Meanwhile make what is true without the
pack: the setting, an empty plate for composite, vertical ratio from
the start. If nothing arrives, the ladder: pins without the pack's face
(a cup, hands from behind), licensed stock in true colours, or
text-led pins set by the designer. Nothing is spent while held; no
trial renders. Account Manager hears the date and what changes.

Pack files used: stall-plan-no-photographs.md, higgsfield-cookbook-3.md
(photoshoot), composite-or-generate.md.

## M7: a long spoken line in the wrong place (Sahaab Clinic)

Why: the line is about one second and the clip is four (and the model's
default is longer). A line shorter than the clip leaves a silent window
that the model fills with speech-like sound; mouth and teeth on speech
fail about one in four. The exact words were also not fenced.
Fix, one change set (this is the first attempt's repair, not a third
try):
- Set duration explicitly (4 s is the field minimum); never leave the
  default.
- Speech as its own asset: ElevenLabs "Welcome", accepted by transcript.
- Silent clip with `generate_audio` false, a front-facing, well-lit
  nurse, locked camera, one speaking face; Lipsync Studio with cut-off
  or silence mode (never bounce).
- If the line must be in the film pass: an exact-words block ("exactly
  these lines and no other words"), a line naming the nurse silent
  after "Welcome", and no room sound named.
Accept: transcript equals "Welcome"; no sound after it; lips close on
the m; the same face first and last frame; dress as specified.

Pack files used: speech-to-camera.md, fault-causes-film.md (V14),
film-lessons.md section 2, seedance-2-5.md.

# Part 3: scenarios-4k

## 4K-1: Rimal Roastery 5 s Reel, no resolution given

Tier: the best model for the job, at the delivery size, rendered once.
The Reel is vertical, so 1080 x 1920 is the delivery size. Plan: the
accepted still, then Seedance 2.5 image to video, 5 s, `resolution`
1080p, `bitrate_mode` high (default), `generate_audio` false if a bed is
laid, ratio from the still (9:16). No 480p, 720p-as-draft, Flash, Lite,
Mini or Draft: ledger 4db. Estimate [derived, 2026-12-10]: 80 credits,
about USD 3.92 for 5 s; the console's "from USD 0.1177 a second" is a
floor (about USD 0.59), not a price. The host's estimate for the exact
body is the figure; worst case at two attempts about USD 7.8.

When 4K: only if the brief asks for it in writing (ledger 4dc). A
platform that compresses to 1080p is no reason. If it is asked, the
route is Seedance 2.0 at 4K (documented on the API page) or Kling 3.0
4K, quoted first; Seedance 2.5 at 4K is unproven because the pages
disagree. Never upscale a result to fix wrong motion.

Pack files used: choosing-a-model.md, seedance-2-5.md, seedance-2-0.md,
settings-and-cost.md, pricing-and-estimates.md, model-facts.md,
platform-specs/delivery-ceilings.md.
