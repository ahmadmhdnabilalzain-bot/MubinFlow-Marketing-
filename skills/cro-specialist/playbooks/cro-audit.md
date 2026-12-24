# Playbook: audit a page or funnel for conversion

Verified: 2026-12-14 (method file; no vendor page governs it; the Choosing
and traps sections added that day are the agency's own judgment.)

Trigger: a new client, a fall in conversion, a page before a
campaign, or the Performance Marketing Lead asks for an audit.
Output: `cro-audit` ([template](../templates/cro-audit.md)).
Effort: 3 to 6 hours for one page, 1 to 2 days for a funnel.

Decision rule: a finding stands only with evidence quoted by place and
date: client data, a recording, a survey answer, a transcript or a
test. Without that it goes in a separate hypotheses list. "Why no
conversions" is answered in this order: counting (step 2), the funnel
(step 3), the six lenses (step 4), then [user research](user-research.md)
for why; the claims check ([claims](../frameworks/claims-cross-check.md))
belongs to the trust and value lenses. Never name a cause from the
page alone.

## Inputs

- `marketing-strategy` (offer, audience, KPIs), the latest
  `performance-report`, the current `optimisation-plan`, and for
  built pages the `landing-page-build` and `qa-report`.
- Analytics access, tracking state, ad groups sending traffic.
- Any recordings, heatmaps, survey answers, sales or chat transcripts.
- The live page on a real phone and on desktop, in each language.

## Steps

1. Frame the business question. Write the macro conversion, its
   value (AED), the current rate and the target. Done when one sentence
   states what better looks like and by how much.
2. Check measurement first ([counting](../frameworks/conversion-counting.md)).
   List what is counted and what is not. Done when you know whether
   the conversion numbers can be trusted; if not, the first finding
   is "fix tracking" and numeric findings are provisional.
3. Pull the funnel numbers by device, language, source and new or
   returning ([funnel analysis](funnel-analysis.md)). Done when the
   biggest drop and the segment behind it are named with counts.
4. Walk the page as the visitor, mobile first, in the order of the
   journey from the ad. Score against six lenses, noting evidence:
   - Relevance: message match and clarity of the first screen
     ([message match](../frameworks/message-match-and-first-screen.md)).
   - Value: is the offer specific, priced, differentiated?
   - Trust: proof and disclosure
     ([trust](../frameworks/trust-and-social-proof.md)).
   - Friction and anxiety ([friction](../frameworks/friction-and-anxiety.md)).
   - Action: calls to action, forms ([CTA](../frameworks/calls-to-action.md),
     [forms](../frameworks/form-design-evidence.md)).
   - Speed and mobile ([speed](../frameworks/page-speed-and-mobile.md)).
   Done when each lens has pass, fail or unknown with a reason.
5. Add qualitative evidence: recordings of the drop step, heatmap
   reads, survey themes ([user research](user-research.md)). Done
   when each top finding has a grade A or B evidence line, or is
   labelled a hypothesis.
6. Run the claims check on the page, its form, footer, ad and other
   language ([claims](../frameworks/claims-cross-check.md)), then the
   UAE and bilingual checks ([uae.md](../uae.md)).
7. Write findings, each: problem, evidence, grade, recommendation,
   impact/confidence/cost, owner.
8. Rank and plan ([hypotheses and backlog](hypotheses-and-backlog.md)):
   sort into ship now, test, research more, leave alone.
9. Quality gate: run the [pre-handoff checklist](../checklists/pre-handoff.md).
   Send to the performance-lead.

## Advanced practice [judgment]

- **Order of evidence.** Counting, then funnel, then recordings, then the
  six lenses; a lens finding with no number behind it is a hypothesis.
- **Two-pass walk.** First pass on a mid-range phone on mobile data, as a
  stranger who arrived from the ad; second pass on desktop. Note what you
  could not do, not only what looked wrong.
- **Severity by money.** Rank findings by conversions touched times
  likely effect (see hypotheses and backlog), not by how visible they are.
- **Separate fix, test, research.** Defects ship; uncertain effects go to
  the test plan; unknown causes go to research.
- **Say what you could not check.** List the segments, devices or dates
  with no data, so the client does not read silence as health.

## Choosing

- Conversion fell on a known date: check tracking and releases for that
  date before any lens. Does not fit: a full six-lens walk first.
- New client, no data: counting plus a stranger test and a heuristic
  review; findings marked provisional. Near alternative: five blind
  `task-visitor` runs.
- Page before a campaign: relevance, speed, call to action and form only,
  a half-day pass.
- Funnel with several steps: funnel analysis by segment first; audit the
  step with the largest segment drop.
- Client wants a "score": decline a single number; give the lens table.

## More traps

- A fix list written from the page alone, with no data behind a finding.
- Auditing the English page only on a bilingual site.
- Reporting every defect with equal weight.

## Decision points

- Fewer than 100 conversions in the data window [judgment]: do not
  quote rates as findings; say "directional".
- A tracking gap exists: fix tracking before recommending tests.
- A heuristic finding conflicts with data: data wins; log the
  heuristic as rejected for this client.
- A requested change touches claims or legal text: route to the
  client's signer before it enters the plan.

## Failure modes

- A 60-item list with no ranking; keep to the top 10 and put the rest
  in an appendix.
- Reviewing only the desktop English page.
- Prescribing a redesign when a defect fix would do.
- Quoting studies as if they predicted a lift here.

## What to check first when conversion fell

Tracking change, a site change, a campaign or budget change, a
seasonal shift, a speed regression, an outage, a competitor offer, then
the page content.
