# Checklist: review conversion work

Marks: `[!]` is a line whose failure may block the document, but
only on a ground the protocol names: a fault of fact, a broken rule, a
figure with no basis, harm to the client, or your own department
unable to deliver what the document commits it to. A failure of a
line marked `[ ]` is a note: advice that never holds the document.

For `cro-audit`, `experiment-plan` and `landing-page-spec`. Part of
[plan sign-off](../playbooks/plan-signoff.md). Items marked (M) must
pass.

## Audit (`cro-audit`)

- [!] (M) Starts from data: funnel drop-offs by device and source,
  session recordings or heatmap evidence, form analytics, call and
  WhatsApp click data.
- [!] Each issue has evidence, a hypothesis and an effect estimate
  in AED per month.
- [ ] Mobile is reviewed first for UAE traffic.
- [ ] Arabic and English journeys are audited separately.
- [ ] Trust items (licence, reviews, guarantee, address) are
  checked; sector disclosures are present.

## Experiment plan (`experiment-plan`)

- [!] (M) One primary metric tied to qualified outcomes; secondary
  metrics named; guardrail metrics named.
- [!] (M) Sample size and duration are computed from baseline rate
  and minimum detectable lift; a test the traffic cannot read is
  rejected ([testing roadmap](../frameworks/testing-roadmap.md)).
- [ ] Number of simultaneous tests fits the traffic
  (one at a time under 100 conversions a month).
- [ ] Stop and roll-out rules are written before launch.
- [ ] The test avoids Ramadan, Eid and sale windows or accounts for
  them in the design.
- [ ] Traffic split and exclusion rules are stated; bots and spam are
  filtered.

## Landing page spec (`landing-page-spec`)

- [!] (M) The page's single goal matches the campaign goal and the
  conversion event counted.
- [ ] Message match: headline echoes the ad promise in the same
  language.
- [ ] Form fields are justified; qualifying questions for lead
  quality are in place; spam control is set.
- [ ] WhatsApp, call and form routes are all offered where
  customers use them, with tracking on each.
- [ ] Page speed target is stated for mobile; images and scripts
  have a budget.
- [!] Claims, prices (VAT stated) and imagery pass the compliance
  review.
- [ ] Thank-you page or confirmation fires the conversion once.

## Fit with performance

- [ ] The spec lists what it needs from the ad side (angle, audience)
  and what it gives back (events, lead stages).
- [ ] The test does not reset an ad campaign's learning.
- [!] Expected lift is shown as a range, with no promised figure.

Result: approved / approved with changes / returned. Reviewer and date.
