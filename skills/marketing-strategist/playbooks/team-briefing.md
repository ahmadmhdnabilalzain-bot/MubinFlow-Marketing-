# Playbook: the hand-off section (briefing creative and performance)

Writes the Hand-off section of `marketing-strategy` and of the other three
artifacts. Its output is the table rows (To, What they do next, By), with
the briefs for the Creative Director and the Performance Lead as the
first two rows, each pointing at the sections the reader must use. No
separate artifact exists.

## Trigger

Draft strategy ready for review; after sign-off, before production and
launch.

## Inputs

Artifacts consumed: `marketing-strategy`, `content-pillars`,
`roadmap-90d`, `measurement-plan` v1.

## Steps

1. **Row for the Creative Director (brand direction review).** Name the
   sections: audience, the entry points to own, the message hierarchy
   with proof, tone and language needs, mandatories and constraints
   (claims, approvals, people in shots), the KPI the work is judged on.
   Done when the row has a date and the Creative Director has recorded a
   verdict (agree, change, object) in the header.
2. **Row for the Performance Lead (channel plan review).** Name the
   sections: channel jobs, budget and pacing, targets (floor, target,
   stretch), funnel rates and their grades, conversion events needed,
   tests, decision triggers, guardrails. Done when the Performance Lead
   has recorded a verdict in the header.
3. **Rows for everyone else who consumes the artifact**, from
   `org/artifacts.json`: the Marketing Analyst (KPI tree for
   `measurement-plan` v2), the Project Manager (roadmap), the Social
   Media Manager, Copywriter, SEO, PPC, CRO and CRM specialists. Done
   when each consumer has a row with a date.
3b. **Arabic in a brief.** Any Arabic line carries its automated check:
   model-reader panel plus OCR round trip (and the attested-usage
   sheet from the `gulf-reader` pack); the brief names the risk they
   hide (a dialect nuance a model reader can miss) and where it is
   written down; no step waits for a person. Done when each brief
   row says so.
4. **Reconcile.** Where reviewers disagree (formats, claim limits,
   platform specs) settle with the evidence and record the decision as an
   Open items row. Done when the disagreement is closed in writing.
5. **Close the loop.** After launch, read results with both leads weekly
   ([review](review-refresh.md)); feed learnings into the next
   Hand-off. Done when the learning log is updated.

## Decision points

- Creative proposes a concept that departs from the positioning: test it
  against the entry points and proof; allow it only as a labelled test.
- Performance says the target is infeasible at the budget: ask for their
  rates, compare with the model, and revise with the Account Manager.
- Regulated claims: neither team proceeds on assumed approval.

## Quality gate

Each row stands alone, names the sections to use and one number to hit,
and says who decides conflicts (the Account Manager).

## Failure modes

- Rows that restate the whole strategy. Fix: point at sections.
- Performance receives channels but not the message hierarchy.
- Creative judged on likes instead of the stated KPI.
- Late hand-off: creative starts before positioning is signed off.

## Effort

Half a day, plus the reconciliation meeting.
