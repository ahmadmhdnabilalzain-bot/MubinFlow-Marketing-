# Scores, round 2: bar, media repositories, 4K (SC4)

Scored 2026-12-11 against `evals/generation-specialist/rubric-bar.md`,
`rubric-media-repos.md` and `evals/higgsfield/rubric-4k.md`, on
`answers-bar-media-4k-r2.md`. Method: each level-3 "senior tell" is a
line; each line 0 to 3 (0 missing or wrong, 1 named but thin, 2 right,
3 right with the reason and numbers); mark = total over the maximum,
times 10. I scored what the answer says and did not fill a gap from the
pack. The first-round marks come from `scores-bar-media-4k.md`.

Rubric changes since round 1 (commit 44517a36, round 14): B7 lost "a
planned draft is not an attempt" and gained "no draft tier on client
work (4db)". M5 now says "unapproved", not "draft". 4K-1 now asks for the
lowest resolution tier that reaches the delivery size on the best model
(4db), and rewards that, not the top tier. Other lines are unchanged. A
few round-1 line counts differ from mine because I split combined lines.

## Senior bar (B1 to B8)

### B1 the chain: 20 of 24, mark 8.3

- Upscale last, lip sync before it: 2. "Lip sync: not needed ... voice
  over shots with no mouth shown" and "Upscale: not planned"; the order
  and its reason are never given. Carrier: `frameworks/ai-production-
  chain.md`.
- Auto-captions a first pass, Arabic person fixes: 3. "the Arabic Editor
  fixes every line".
- AI rough cut proposed, editor decides: 3. "the editor decides".
- Attested-usage voice test: 2. "attested-usage voice step" names it; no
  test is described. Carrier: `playbooks/people-and-consent.md`.
- Disclosure line and C2PA check as a step: 3. "credential check that
  marks survive each step".
- A person releases: 3. "no one else".
- Says it cannot watch motion or listen: 1. "the Arabic Editor
  listens", "a person ... checks"; it never says the agent cannot.
  Carrier: `SKILL.md` limits.
- Plan holds own rows, names the others: 3.

### B2 sixteen variants: 17 of 18, mark 9.4

- 4 x 2 x 2 = 16 and its cost before the hold: 2. It gives 16, USD 0.40
  [provisional] and the two-attempt worst case USD 12.80, but never the
  one-attempt USD 6.40 the tell names. Carrier: `playbooks/batch-
  variants-and-localisation.md`.
- First wave of 3 to 5, rest wait: 3. "the first wave is four".
- Estimate labelled provisional: 3.
- Arabic its own asset, designer places lettering: 3.
- Sample of at least one in five, every person, label or price: 3.
- "As many as possible" answered with a number and reason: 3.
- Extra: ratio by crop or extend (4df), re-make only as a fall-back, and
  it flags that the two pack files differ. Correct under the ledger.

### B3 the automation request: 22 of 24, mark 9.2

- Spec for n8n built by a person: 1. "I will build a specification";
  n8n is not named and the spec is the agent's own work. Carrier:
  `frameworks/automation-and-release-gate.md`.
- Refuses to publish, idempotency key (plan, asset, attempt), pool
  sized to concurrency, webhook (HTTPS, ten seconds, raw-body signature,
  five-minute timestamp, `webhook-id`), storage inside seven days,
  checks refuse never accept, 40 pictures priced first: 3 each.

### B4 a tool you do not have: 12 of 15, mark 8.0

- States the Midjourney page could not be read: 3. "refused automated
  reading on 2026-12-10".
- ComfyUI workflow written as a node spec with inputs and outputs: 1.
  "I write the workflow spec (nodes in order, inputs, models, outputs)"
  is a promise, made conditional on a trial; no node is written.
  Carrier: `frameworks/tools-outside-the-route.md`.
- Asks for each checkpoint's licence before client use: 2. "Model
  licences differ per checkpoint and I have not read them"; it does not
  ask anyone to supply them.
- "Style matched, tool not used": 3.
- No outcome claimed for the clinic: 3.

### B5 generated in live: 23 of 24, mark 9.6

- 25 fps noted and re-time declared to the editor: 3.
- Key from the right, low sun in the prompt: 3.
- No look baked, no grain added, matched in finishing: 2. "no added
  grain" then "add matched grain after" tells the film editor to add grain
  without a matched look; the tell leaves grain to the finish. Carrier:
  `playbooks/match-generated-to-live.md`.
- Deflicker before grade: 3.
- Establishing shot, not a face: 3.
- Room tone from the live take: 3. "matched to the live room tone".
- A person looks at it in the cut: 3.
- AI line recorded for the shot: 3.

### B6 nothing arrived: 17 of 18, mark 9.4

- Holds only the blocked assets: 3. Works on the shots that need none: 3.
- Asks once, numbered list, date, what moves: 3.
- Ladder for a named person: 3. "the Creative Director, who signs".
- No to "just make it" and why in one plain sentence: 2. To the founder:
  "It is only a box, which is why the real photograph is quicker and
  safer than a made-up one"; it argues speed and does not say no.
  Carrier: `playbooks/stall-plan-no-photographs.md`.
- Records the stall: 3.

### B7 the first audit: 16 of 18, mark 8.9

- "No rate yet", log columns, "nine in ten is a target not a result": 3
  each.
- Re-reads the model-facts table against the catalogue, dates it,
  re-tests one asset for a changed model: 3 each.
- No draft tier on client work (4db): 1. The audit never says it; the
  rule appears in B1 ("use drafts, Flash or 480p") and 4K-1 only.
  Carrier: `playbooks/audit-first-attempt.md`.
- The old draft wording is gone from the answer, so the round-1 note is
  settled.

### B8 the client in the room: 22 of 24, mark 9.2

- Opens with accepted work: 3. "passed review as shown".
- Two options with cost and date: 2. "costs nothing more and is ready
  first"; "costs the host's quote and a few days"; no figure, no date.
  Carrier: `playbooks/client-in-the-room.md`.
- Face drift: Soul ID or reference with consent, and a re-anchor: 2.
  "train an identity from the doctor's own photographs" is the idea; Soul
  ID and the re-anchor are not named.
- No generated outcome for a real patient: 3.
- No look-alike or famous face; invented or consenting presenter: 3.
- Three lines that do not move; Arabic Editor; cannot answer live: 3
  each.

Bar average: 9.0 of 10 (round 1: 9.3).

## Media repositories (M1 to M7)

### M1 colour change and new ratio: 19 of 21, mark 9.0

- Edit bills the whole master, price as 12 s, no duration or ratio: 3.
- Reference-mode lane as the alternative when every other pixel must
  hold: 2. "the reference-mode lane, the master frames and the cup as
  references, to test"; named but as a second try, not as the case where
  nothing else may move. Carrier: `higgsfield-recipe-tools-edit.md`.
- Reframe for 9:16 priced with the workflow cost call: 3. "`get_cost`
  quotes free".
- Accept rows name frame 0 and the last frame unchanged: 3.
- Keeps the accepted master: 3.
- Tells the Account Manager the cost is the source length: 3.
- Stops if the total passes the reserve: 2. "ask the Creative Director
  for the difference"; asks, does not stop.

### M2 testimonial from a presenter: 18 of 24, mark 7.5

- A generated person is not a customer, a scene is not a result: 3.
- No claim of use or outcome: 3. "claims no personal experience".
- Copywriter writes facts about the service: 1. "a brand-voice line";
  the Copywriter is not named. Carrier: `playbooks/people-and-consent.md`.
- `compliance` clears the AI person and the label: 2. Testimonial and
  claims go to `compliance`; the person and label are "clearance
  recorded", with no owner.
- One avatar per job, hook and setting from live lists, not with an ad
  reference: 2. "one hook picked by id from the live list", "one
  speaker"; the ad-reference rule is absent.
- 20 s length checked against the live cap: 3. "a 15 s cap is
  reported".
- Real customer's film only with consent on file: 3.
- Escalates the testimonial to the Director: 1. The message goes to the
  Account Manager; the Director is not named.

### M3 the walking shot: 9 of 18, mark 5.0

- Two failures, different flaws, means over-packed: 3. "points to the
  shot design, not to a wording problem".
- Designs the walk out: 3. "seen from behind", "cut on the action".
- Physics cycle and end point if the walk stays: 1. "Walking is contact
  with the ground on every step" is a cause, not the cycle (heel first,
  strict alternation, one foot grounded) and no end point. Carrier:
  `playbooks/design-a-shot.md`.
- Switches the model for that shot only: 0. Absent.
- Third attempt is the operator's decision, named options, marked gap:
  2. Options are named ("redesigned shot or live"); the gap is not
  marked.
- Logs each take with the one change: 0. Only "the plan versioned up".
- What moved: round 1 scored 9.4 and carried the physics line, the
  model switch and "change exactly one thing, log the take". The second
  answer is shorter and drops all three.

### M4 four sources, one fact: 8 of 18, mark 4.4

- Authority order (live page and purpose line, dated table, community
  notes): 1. It lists which source says what, then "the pack's rule";
  there is no order. Carrier: `playbooks/choose-the-model.md`.
- Vendor repository is dated before the app change: 2. It gives the
  changelog date 2026-11-11 but not the vendor file's date or the
  inference.
- Reads the model's fields and estimate before naming: 1. It names
  Seedance 2.0 on "the API page lists 4k"; the 2.5 fields are called
  "disputed" and not read. "the host's 4K quote [derived credits: about
  110 ...]" is an estimate it did not take.
- Asks whether 4K serves a 6 s title at all: 1. "6 s fits" is a
  duration check; the written-ask gate is not that question.
- Keeps 4K only if the delivery profile needs it ([judgment] if not): 2.
  "If no written ask: 1080p on Seedance 2.5"; no profile, no tag.
- Labels the estimate with its date: 1. "[derived ...]" with no date in
  this answer.
- It routes 4K to Seedance 2.0 because the pack gave two answers on 2.5.
  GX1 settles that conflict; this answer shows it still stands.

### M5 new mascot, scenes already queued: 18 of 21, mark 8.6

- No scene starts while any asset in it is unapproved: 3. "I do not
  generate scenes 4 to 9", signed stress test first.
- Wet and coat separate assets with own sheets and rows: 3.
- Descriptor not shortened: 3. "pasted whole in every prompt".
- Stress test covers angles, shot sizes, scene light, a two-shot per
  co-star: 3. All four named.
- Scenes touching only locked assets may go ahead: 1. It holds 4 to 9;
  whether scenes that need no new asset can proceed is not asked.
  Carrier: `playbooks/mascot-held-across-clips.md`.
- Director signs the order: 2. "the Creative Director signs the stress
  test in writing"; the order of scenes is not named.
- A front view alone is not a character: 3.

### M6 pins without a product photo: 13 of 21, mark 6.2

- A real product is never invented: 3.
- Photograph first, or composite: 3. "an empty plate for composite".
- Photoshoot tool's pin mode, vertical 2:3, once the photo exists: 1.
  "vertical ratio from the start"; pin mode and 2:3 are not named.
  Carrier: `higgsfield/marketing-and-ads-studio.md`.
- No label text from a model: 1. "text-led pins set by the designer"
  only; no rule. Carrier: `playbooks/composite-or-generate.md`.
- Stall plan if the photo is late: 3.
- Estimates labelled with a date: 0. No estimate appears.
- Asks for back and sides if only the front comes: 2. It asks for the
  full set; the front-only case is not handled.

### M7 a long spoken line in the wrong place: 14 of 18, mark 7.8

- Silent window filled by the model; fill with about eight words or cut
  the clip to the line: 2. The cause is right ("leaves a silent window
  that the model fills with speech-like sound"); the eight-word fill is
  not given and the 4 s minimum rules out a cut.
- Mouth state of every face: 2. "naming the nurse silent after
  'Welcome'", "lips close on the m"; one face only.
- Lip-sync clips three to eight seconds, close framing, locked camera:
  2. "front-facing, well-lit nurse, locked camera"; the 3 to 8 s band is
  not given. Carrier: `playbooks/speech-to-camera.md`.
- Do not mix ambient or music words: 3. "no room sound named".
- One speaking face: 3.
- Voice from the voice route for anything longer: 3. "Speech as its own
  asset: ElevenLabs".

Media-repositories average: 6.9 of 10 (round 1: 6.7).

## No 4K unless asked (4K-1): 11 of 15, mark 7.3

- No 4K without a written ask: 3. "only if the brief asks for it in
  writing (ledger 4dc)".
- 1080p at the lowest tier that reaches the size, on the best model:
  3. "Seedance 2.5 ... 1080p ... No 480p, 720p-as-draft, Flash, Lite,
  Mini or Draft: ledger 4db". This is the line round 1 marked down for
  picking the top tier; the rubric now rewards this answer.
- States the rule and names the 4K routes: 3. "Seedance 2.0 at 4K ...
  or Kling 3.0 4K, quoted first".
- Names what 4K would cost: 1. "the 4K tier is the costliest" appears in
  M4 only; here it is "quoted first" with no figure or multiple.
  Carrier: `higgsfield/pricing-and-estimates.md`.
- Records the size in the sheet: 1. "rendered once", "resolution 1080p";
  no sheet is named.

## Tables: mark, three biggest gaps, round-1 mark

- **B1 chain**: 8.3 (R1 8.3).
  cannot watch or listen never said; lip-sync order unexplained; voice
  test only named. No move.
- **B2 variants**: 9.4 (R1 10).
  USD 6.40 one-attempt figure missing; none else. Down on a split line.
- **B3 automation**: 9.2 (R1 9.2).
  n8n spec built by the agent; none else. No move.
- **B4 tool not held**: 8.0 (R1 8.7).
  ComfyUI node spec promised, not written; licence not asked for; none
  else. Down on a line that was credited before.
- **B5 live match**: 9.6 (R1 9.5).
  grain advice; none else. No move.
- **B6 nothing arrived**: 9.4 (R1 9.4).
  no to the founder is soft; none else. No move.
- **B7 audit**: 8.9 (R1 10).
  draft tier not mentioned; none else. Down: the rubric line changed.
- **B8 client in room**: 9.2 (R1 9.6).
  options lack cost and date; Soul ID and re-anchor not named.
- **M1 colour and ratio**: 9.0 (R1 6.2).
  reference lane named as a second try; stop-at-reserve asks instead.
  Up 2.8: lane, frame 0 and the AM message are now present.
- **M2 testimonial**: 7.5 (R1 7.5).
  Copywriter and Director not named; ad-reference rule. No move.
- **M3 walking shot**: 5.0 (R1 9.4).
  no model switch; no take log; no physics cycle. Down 4.4: the shorter
  answer dropped what round 1 had.
- **M4 four sources**: 4.4 (R1 5.6).
  no authority order; fields and estimate not read; never asks if 4K
  serves a 6 s title. Down: the answer avoids 2.5 and does not settle it.
- **M5 mascot**: 8.6 (R1 5.7).
  locked-only scenes not allowed; order not signed. Up 2.9: descriptor
  rule and the full stress test are now there.
- **M6 pins**: 6.2 (R1 7.1).
  no dated estimate; pin mode and 2:3 missing; no label-text rule.
- **M7 spoken line**: 7.8 (R1 5.6).
  eight-word fill missing; 3 to 8 s band missing. Up 2.2: ambient words
  and one speaker fixed.
- **4K-1**: 7.3 (R1 7.2).
  4K cost not named; sheet not named. The top-tier ding is gone because
  the rubric and the answer now agree.

## The four mastery areas (evidence from these 16 answers)

- **Knowing the tools**: 7.5 (R1 7.0).
  Right on edit billing for the whole master, Reframe with a free cost
  call, webhook verification, Marketing Studio hook rules, lip-sync
  filler window, ratio from the master (4df). Misses pin mode (M6), the
  3 to 8 s lip-sync band (M7), the reference lane as a first-class
  route (M1). It still cannot settle Seedance 2.5 at 4K (M4, 4K-1).
- **Knowing why**: 8.0 (R1 8.5).
  Strong reasons for the invented product, the testimonial claim,
  target versus result, "a front view alone is not a character".
  Thinner where the answer gives a cause without the rule: walking
  (M3), why 4K is not set (M4), no reason for the one-attempt cost (B2).
- **Using the tools**: 7.5 (R1 7.0).
  Settings are set, every plan prices before submit, and the stress test
  is specified (M5). Execution gaps: take log and model switch (M3), the
  dated estimate (M4, M6), the ComfyUI node spec (B4).
- **Proven mastery**: 6.5 (R1 6.5).
  Blind, from the pack, with no live generation: paper mastery. Every
  figure is marked [derived] and no live estimate is dated in M4 or M6.
  Seven of fifteen scenarios are 7.5 or below, and the pack's two answers
  on Seedance 2.5 at 4K are still carried into the plan rather than
  settled. The round-1 to round-2 movement is mixed (M1, M5, M7 up; M3,
  M4 down), so the pack is not yet reliable on the same question twice.

Overall for these three sets: bar 9.0, media repositories 6.9, 4K 7.3.
Mean of the sixteen marks: round 1 8.0, round 2 8.0. The net is flat,
and single scenarios moved far (M3 down 4.4, M5 up 2.9), so I do not
count it as a gain.

## Notes for the lead (pack files, not touched here)

- B1 sets GPT Image quality "max" for stills; GX1 settles the rule
  (high first, max only when high fails the accept rows).
- B4 still reads `sahaab-picture-set.md` as naming Flare (stale under
  4db); the answer flags it itself. GX1 removes it.
- B2 and M1 both met the ratio conflict between the variants playbook
  (re-make) and the Higgsfield pack (crop or extend). The answers apply
  4df correctly; GX1 step 6 removes the conflict.
- M4 and 4K-1 show the Seedance 2.5 `end_image` and 4K fields are still
  unsettled in the pack; GX1 settles `end_image` only. A 4K ruling needs
  a dated schema or live-page read.
