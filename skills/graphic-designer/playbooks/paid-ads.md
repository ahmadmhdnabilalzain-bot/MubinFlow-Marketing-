# Playbook: paid ad creative and a variation set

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
