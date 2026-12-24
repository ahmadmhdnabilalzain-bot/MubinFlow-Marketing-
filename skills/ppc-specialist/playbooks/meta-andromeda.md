# Playbook: Meta in the Andromeda era

Verified: 2026-12-10

## Trigger

Building or rescuing a Meta sales, leads or app campaign; a Meta account
whose results fall while spend holds; the client asks how many ads to run.

## Inputs

`paid-media-plan`, `copy-deliverable`, `design-deliverable`,
`research-dossier`, current campaign list with ad-level results (28 days),
event quality ([signals](../frameworks/conversion-signals.md)).

## What changed and what it means

- Andromeda is Meta's ad-retrieval stage. It narrows a very large pool of
  candidate ads for each person, using a hierarchical index built to cope
  with the growth in ad creatives from Advantage+ and generative tools
  [S126]. Meta's own description is of retrieval at scale; the advice
  below that follows from it is a reading, marked as judgment.
- Reading [judgment]: when the pool is large, ads that look and say the
  same thing compete with each other instead of reaching different
  people. The ad is the targeting lever: different people respond to
  different hooks, faces, offers and formats. Meta describes its own
  guidance as outcome-based: vary creative, test, let the system
  optimise; no per-model rule was found on a Meta page, and trade claims
  about "entity" grouping or a creative-diversity score were not
  confirmed on a Meta page [unverified].
- Replaces the old rule of "3 to 6 concepts per ad set": run several
  different concepts together, counted and sized to the budget (below);
  one concept per ad set only in a controlled A/B test. Meta gives no ad count;
  diversification, not iteration, is the lever. Batch sizing is in
  video-production performance-creative.md.

## Steps

1. Set the structure: one Advantage+ campaign per goal; legacy shopping
   and app campaign types cannot be made or duplicated through the API
   and are being paused [S127][S128]
   ([Meta controls](../frameworks/meta-automation-controls.md)). Done when
   the build names the structure and no legacy ID is duplicated.
2. Set the budget test: daily budget times 7 divided by target cost per
   result is at least 50 per ad set [S3] (the learning volume in
   [bidding](../frameworks/bidding.md)). If not, merge ad sets; do not
   add ads to a starved ad set.
3. Define a concept: a concept differs in at least two of: the buyer's
   problem it speaks to, the person or setting on screen, the format
   (video, still, carousel), the opening three seconds, and the offer.
   Resizing, a new headline over the same picture, or a changed colour is
   a variant, not a concept [judgment]. Done when each concept has one
   line saying how it differs from every other.
4. Plan concepts to the budget [judgment]: under AED 150 a day, 3
   concepts; AED 150 to 500, 4 to 6; above, 6 to 10, each with two
   variants. More ads on a small budget starve each of data. Done when
   the plan lists concepts with their variants and the budget per window.
5. Language: the client's choice on the order (5bf). Where both, Arabic
   and English are separate concepts written natively, not translated
   overlays; check right-to-left in every placement
   ([Meta controls](../frameworks/meta-automation-controls.md)).
6. Enhancements: decide per client and record, as in the controls file.
   Done when the build lists each enhancement as on or off.
7. Upload paused; preview each placement; run the
   [pre-launch checklist](../checklists/pre-launch.md).
8. Rhythm: introduce one fresh concept per major campaign every four
   weeks, or sooner if the fatigue rule trips [judgment]. Do not edit live
   ads in the first week ([Meta build](meta.md)).

## Reading fatigue by concept

Read at concept level, not ad level: group ads by concept in the export
and compare week to week [judgment].

- Fatigued: the concept's cost per result is worse and its frequency is
  rising over 7 days. A frequency level or a falling click rate alone is
  a warning to look, not proof.
- Before calling it fatigue, rule out: a tracking fault, a landing page
  change, a price change, a seasonal shift (Ramadan, summer) and a
  creative disapproval ([optimisation](optimisation.md)).
- Action: retire the concept only after replacing it; add the next
  concept first, then pause the tired one. Never pause the top concept
  and leave one variant running.

## Attribution and proof

- Record the attribution setting in the build. Incremental attribution is
  a test arm, judged by lift or holdout, not by platform counts [S132][S133].
- A concept that wins in the platform may not add sales: run a
  [holdout or lift](../frameworks/incrementality.md) before scaling it by
  more than 50% [judgment].
- Product data and creative now feed one Sales ad system [S134]; fix feed
  price and availability before judging creative.

## Decision points

- Fewer than 50 results a week per ad set: fewer concepts, merge ad sets
  [S3].
- A regulated sector: fewer concepts, each approved by the client's
  reviewer before upload; enhancements off.
- A concept fails policy: stop the line, tell the performance lead; do not
  reword to slip past review ([disapproval](disapproval.md)).

## Quality gate

Concept list with differences stated; enhancements recorded; learning
volume check done; placements previewed; attribution setting written.

## Output

`campaign-build` block for Meta ([template](../templates/campaign-build.md)).

## Failure modes

- Twenty ads that are one concept resized: no new reach, higher cost.
  Detect: concepts that share hook, person and offer.
- Enhancements re-enabled on edit. Detect: live-ad check.
- Fatigue called on day four. Detect: fewer than 7 days of data.
- Concept winners that only move credit from other channels. Detect: no
  lift.

## Spend guardrail

Daily cap from the plan; no new concept raises the cap
([guardrails](../frameworks/guardrails.md)); a concept test sits inside
the signed test reserve.

## Effort

Half a day to plan concepts; 30 minutes a week to read concept-level
fatigue.
