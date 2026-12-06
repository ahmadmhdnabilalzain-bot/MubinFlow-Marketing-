# Template: copy-deliverable

Artifact id `copy-deliverable`. Produced by the copywriter, reviewed by
the SEO specialist, the paid specialist, the CRM specialist and the
social media manager where they own the placement, signed off by the
creative director. One deliverable per job; a campaign with several jobs
is several deliverables. Fill every field; write "Not known:" and how it
will be found, or "Not applicable:" and why, rather than leave one empty.
A person makes every release.

```
# Copy deliverable (`copy-deliverable`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>; version up on every revision
- Author: `copywriter`
- Status: draft | in review | changes requested | signed off | released
- Built from: `creative-brief` v<n>, `creative-direction` v<n>; also
  useful: `content-calendar`, `keyword-map`, `landing-page-spec`,
  `lifecycle-map`, `research-dossier`, `content-pillars`,
  `brand-guidelines`, `video-brief`, `paid-media-plan`
- Reviews: <agent-id>: agree | change | object, <YYYY-MM-DD>; only
  `seo-specialist`, `ppc-specialist`, `crm-email-specialist` or
  `social-media-manager`, whoever owns the placement
- Sign-off: `creative-director`, <YYYY-MM-DD>
- Client approval: <name and role>, <YYYY-MM-DD>, <where the proof is>
- Release: <who>, <YYYY-MM-DD>, level <n> | standing release <name>

## Brief
- Job: one of the ten playbooks, by name.
- Reader: one sentence: who, where, doing what.
- Awareness stage: unaware | problem | solution | product | most aware,
  and the evidence for the call.
- Single action: the one verb phrase a tracker can count.
- Language and address: English | Arabic (MSA or Khaleeji) | both; the
  Arabic form of address from the voice guide and why.
- Tracking: UTM values and names per the measurement pack.

## Voice of customer
- Phrases used: verbatim phrases, each with source and date.
- Gaps: what you could not find and how it limits the draft.

## Assets
- One block per asset, under a `### ` heading, in platform order.
- Asset id: creative id from the brief's deliverables table, in the
  measurement pack's file pattern; the language is its own field.
- Placement: platform, format and field names; limits source and counts.
- Language: en | ar | both.
- Headline: the final words, with count against the limit.
- Body: the final words exactly as pasted; Arabic with an English gloss.
- Call to action: label and destination, matching the landing page.
- Form text: labels, helper text, errors, confirmation; or Not applicable.
- Title and description: for video and articles; or Not applicable.
- Variant: id, the one variable changed, or "control".

## Claims log
| Claim | Type | Proof held | Status | Approver |
|---|---|---|---|---|
| words as written | fact, offer, health | document, date | supported | person |

## Policy and compliance
- Platform rules touched and how the wording stays inside them.
- Sector rules touched, with the compliance pack entry used.
- What the client must hold before release, such as an advertising
  licence number.

## Test plan
- Hypothesis: "If we change X, Y will move because Z."
- Metric and source: from the measurement pack; minimum run. "No test:
  single placement" is valid.

## Self-check
- Pre-handoff checklist result: each failed item and its fix.

## Open items
| Item | Owner | Due |
|---|---|---|
| question, claim needing a document, risk | agent id or role | YYYY-MM-DD |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `graphic-designer` | lay out to counts, breaks, order | YYYY-MM-DD |
| `social-media-manager` | prepare posts and tags | YYYY-MM-DD |
| `ppc-specialist`, `seo-specialist` | prepare fields and tracking | date |
| `crm-email-specialist` | build the flow from templates | YYYY-MM-DD |
| `web-developer` | set lang, direction, links | YYYY-MM-DD |
| `creative-director` | sign off or return | YYYY-MM-DD |
```

## Notes on filling it in

- The single action: a deliverable with two is returned.
- The variable: "different wording" is not a variable.
- The claims log: an empty log on copy that contains any number fails
  review.
- Designer notes (counts, line breaks, bilingual order) and channel
  notes (field placement, tracking, window) go in Hand-off rows.
