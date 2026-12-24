# Playbook: paid ad creative and a variation set

Verified: 2026-12-14 (Instagram photo size read on its help page
[S18707]; Meta Ads Guide pages returned not found today, so ad
placement specs stay with `platform-specs` and [unverified] here;
360 px and 40% figures are [judgment]).

## Trigger

The PPC Specialist or Performance Lead (via the Creative Director)
needs ad creative for a campaign, or a test set for one.

## Inputs

`creative-brief`, `creative-direction`, `brand-guidelines`,
`copy-deliverable`, `paid-media-plan` (placements, audiences, metric),
`review-decision`, offer terms, and the compliance note for the sector.

## Steps

1. Restate the objective, the audience stage (cold, warm, retargeting)
   and the single metric. Done when all three are in the deliverable.
2. Fix the control: the best concept you would run alone. Choose the
   register (polished or creator-style) from the register framework.
3. Pick the test variable (variations framework). Done when the
   hypothesis line is written.
4. Build the control on the ad frame: thumb-stop device in the top 40%,
   offer legible at 360 px, call to action button colour from tokens,
   logo small and clear but present.
5. Clone the control for each variant and change only the variable.
   Check each variant against the diff rule.
6. Pull the placement sizes and safe zones from `platform-specs`;
   fit each placement by re-composing the same ad (reframe, crop or
   extend), not by stretching and not by a new idea per placement.
7. Mandatory elements: legal lines, licence numbers, "ad" labels from
   `compliance`; AI labels if AI imagery is used (AI images playbook).
8. Alt text where the placement has the field.
9. Name and export every variant in every placement.
10. Self-check, then submit.

## Before you read a change

A fall in a cost per purchase, a click rate that looks too good or
numbers that changed overnight are read in this order, and only then
is noise computed [judgment]:
1. Was an event, tag, window or attribution setting changed or
   renamed (a purchase event moved, a new tag, a new attribution
   window)? Ask who changed what and when; a changed definition moves
   the number with no change in the ads.
2. Does one placement show a click or event count about double its
   siblings (a double-fire: a tag firing twice, or a story tap counted
   as a click and again as a view)? A doubled count halves the cost
   per result on paper.
3. Do impressions, clicks and conversions agree in order of size
   (conversions never above clicks, clicks never above impressions)?
4. Then compute the noise (`measurement` pack, intervals), and report
   the change with its interval, not as a win.
The full lists: [data quality](../../measurement/data-quality-checklist.md)
and `playbooks/tracking-check.md` in the `ppc-specialist` pack. Do not
copy them here.

## Platform counts against the first-party log

A platform says 140 leads; the client's form log says 120. Work it in
this order [judgment]:
1. Rank the sources. The client's own server or form log is first
   (it records every submit, with no consent prompt in the way); the
   platform count is second (it only sees what its tag can attribute).
   Done when the log's date range and the platform's window match.
2. iOS. When a person declines tracking at the system prompt, the
   platform cannot attribute that conversion, so its iOS count runs
   under the log. That gap is expected, not a fault.
3. A jump of about two times in one device family from a date points to
   a double-fire (a tag firing twice from a release). Halve that
   family and test whether the total then agrees with the log.
4. Remove duplicate rows (same phone or email within a day) from the
   log before any rate is computed. Done when the row count is stated
   before and after.
5. Apply by reading `skills/graphic-designer/scripts/reconcile-leads.mjs --log
   N --platform ios=N,android=N --factor ios:2` and write three things:
   the reconciled figure, the remaining gap, and what would close it
   (a consent-mode model, a server-side event, a form field for source).
   Done when the report names which count the cost per lead uses.
Consent and privacy rules sit in
`../../measurement/consent-and-privacy.md`; the checklist is
`../../measurement/data-quality-checklist.md`. Link, do not copy.
Worked example: `examples/fujairah-dive-leads.md`.

## Decision points

- Cold audience: lead with the hook and benefit; no heavy offer
  text. Retargeting: lead with the offer and proof [judgment].
- Price in image or not: test it; regulated sectors may not show
  price or claims (check `compliance`).
- Text amount: prefer short; the platform's rules on text share and
  claims are volatile, so check `platform-specs` and `compliance` at
  export.
- Testing too thin: below the minimum audience size agreed with
  `measurement`, ship one strong creative and iterate.

## Size and the bar to beat

- Make every picture and carousel slide at the best upload size of
  its network, no lower and no higher (LEDGER 4dc). Read it from
  `packages/delivery-profiles` (`getProfile`) and `platform-specs`:
  for an Instagram feed image the profile keeps a photo up to 1080 px
  wide, as sRGB JPEG, within its byte limit; Instagram itself keeps
  photos up to 1080 px wide at 1.91:1 to 3:4 and sizes larger ones
  down [S18707]. A larger file is
  compressed back down, so it only adds weight. A 4K still only on the
  client's written request, for a network that keeps it (in practice
  YouTube); never for LinkedIn or Instagram.
- Before building, put the client's last posts and the five nearest
  rivals' posts of the same type beside your three first frames (the
  studies in `skills/taste/library/` are the third reference). Each
  piece must beat both on the one thing the type is for: the stop, the
  idea, the finish. Equal or less fails (LEDGER 4ez step 6); say which
  post you beat and by what.

## Quality gate

The diff of each variant against the control shows one changed
variable; every placement exists for every variant; claims match the
signed-off copy; contrast table complete; rights table complete.

## Output

`design-deliverable`: variant matrix (variant, variable, value,
file names per placement), hypothesis, metric, notes for the ad
owner.

## Failure modes

- A "test" of three random ideas: nothing is learned.
- A winning ad refreshed so heavily that the winning element is lost:
  record the winner's key elements before iterating.
- Creative fatigue: plan a next set before the first loses effect.
- Ads with the offer text hidden behind platform overlays.

## If results are bad, check first

Landing page match (message, price, speed) before changing the creative;
then the hook; then the offer.

## Effort

Control plus three variants in three placements: 1 to 2 days.

## Choosing

- Cold audience, short budget: hook test on a creator-style control.
  Not a concept test, which needs more spend.
- Retargeting: polished proof and offer, one variable (offer
  treatment). Not a new hook.
- High-intent search with image assets: follow the platform's asset
  rules; the creative is secondary to the offer.
- Regulated sector: cleared and polished, mandatory lines first, test
  only inside what is approved.
- A platform count that disagrees with the client's log: rank the log
  first, then explain the gap; not a creative change.

## More traps

- Reading a result before checking a tag or definition changed that
  week; the number moved with no change in the ads.
- A variant exported in only some placements; the result is a
  placement effect.
- An AI-made asset sent without the AI log, then labelled late.
