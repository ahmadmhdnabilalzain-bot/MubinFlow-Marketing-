# Playbook: price an output package or hybrid fee

Trigger: a service delivered mainly by agents needs a price; a client
says "AI made it cheaper"; a client or prospect asks for fees tied to
results.

Inputs: rate card, hours plan (`operations-manager`), last three
months of cost per approved piece, `proposal` draft, client baseline.
Method: [pricing for an AI agency](../frameworks/ai-agency-pricing.md).

## Steps

1. **Score the service** on repeatability and measurability (section
   1 of the framework). Done when both scores are written beside the
   draft.
2. **Cost the package.** Compute cost per approved piece from the
   last three months; if none exist, mark the test generation "to
   measure in the first real job" and use the rate-card hours. Done
   when the cost is in AED.
3. **Set the floor** as in [pricing and packaging](
   pricing-and-packaging.md). Done when price clears 45% delivery
   margin at the lowest approval rate seen.
4. **Write the package**: pieces, approval definition, revision
   rounds, lapse rule. Done when each piece type is counted.
5. **Decide on a variable fee.** Only if measurability is 3, the
   sector allows it and the agency controls most of the result. Done
   when metric, source, window, baseline and cap are written.
6. **Answer a discount request** using section 4 of the framework.
   Done when the reply trades output or speed, not price.
7. **Check media and honesty.** Bonus not based on spend; fees and
   media on separate lines. Done when [proposal checks](
   ../checklists/proposal-checks.md) pass.
8. **Prepare for release.** A person releases any price or contract
   term. Done when the margin working sits in the internal sheet.

## Decision points

- Client wants results-only pay: refuse; offer base at floor plus
  capped bonus.
- Approval rate under 70% for two months: pause price promises, fix
  briefs or review before quoting new volume. [judgment]
- Cost per approved piece up 20% month on month: investigate before
  the next proposal. [judgment]

## Quality gate

Arithmetic checked by someone other than the author; no bonus on
spend; regulated-sector rule applied; "approved" defined.

## Output

Package and fee section of `proposal`; one line on `agency-scorecard`.

## Failure modes

Discounting from production cost; pricing per draft; a bonus without a
locked data source.

## Effort

Two hours per new package; thirty minutes per discount reply.
