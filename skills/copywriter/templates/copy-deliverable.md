# Template: copy-deliverable

Artifact id `copy-deliverable`. Produced by the copywriter, reviewed by
the SEO specialist, the paid specialist, the CRM specialist, the social
media manager, the Arabic editor and the Gulf reader, signed off by the
creative director. One deliverable per job; a campaign with several jobs
is several deliverables. Fill every field; write "Not known:" and how it
will be found, or "Not applicable:" and why, rather than leave one empty.
The client releases every piece (release level, LEDGER 4a); nothing
releases itself.

```
# Copy deliverable (`copy-deliverable`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>; whole number, up on every revision
- Author: `copywriter`
- Status: draft | in review | changes requested | signed off | released
- Built from: `brand-guidelines` v<n>, `creative-brief` v<n>,
  `creative-direction` v<n>; also
  useful, each with its version: `content-calendar`, `keyword-map`,
  `landing-page-spec`, `lifecycle-map`, `research-dossier`,
  `content-pillars`, `brand-guidelines`, `video-brief`,
  `paid-media-plan`; other material in plain words after the ids
- Reviews: <agent-id>: agree | change | object, <YYYY-MM-DD>; only
  `seo-specialist`, `ppc-specialist`, `crm-email-specialist` or
  `social-media-manager`, whoever owns the placement
- Sign-off: `creative-director`, <YYYY-MM-DD> or Not known: how found
- Client approval: <name and role>, <YYYY-MM-DD>, <where the proof is>;
  or Not known: how it will be found
- Release: <who>, <YYYY-MM-DD>, level <n> | standing release <name>;
  or Not known: how it will be found

## Brief
- Job: one of the ten playbooks, by name.
- Reader: one sentence: who, where, doing what.
- Awareness stage: one of unaware | problem | solution | product |
  most aware; the evidence for the call follows on the same line.
- Single action: one verb phrase a tracker can count; no reasoning.
- Language and address: English | Arabic (MSA or Khaleeji) | both; the
  Arabic form of address from the voice guide and why.
- UTM: utm_source, utm_medium, utm_campaign, utm_content values per the
  measurement pack; Not applicable: if the asset has no link.
- Names: campaign, ad group or flow, and file names per the measurement
  pack.

## Voice of customer
- Phrases used: verbatim phrases, each with source and date
  (YYYY-MM-DD) or Not known: how the date will be found.
- Gaps: what you could not find and how it limits the draft.

## Assets
- One block per asset, under a `### ` heading, in platform order.
- Asset id: creative id from the brief's deliverables table, in the
  measurement pack's file pattern; the language is its own field.
- Placement: platform, format and field names; limits source, counts
  achieved and any pinning rule.
- Language: en | ar | both.
- Headline: the final words, with count against the limit.
- Body: the final words exactly as pasted; Arabic with an English gloss.
- Arabic register, digits and route: MSA | Khaleeji; Western | Eastern
  digits; translated | localised | transcreated | original; or Not
  applicable: English.
- Call to action: label and destination, matching the landing page.
- Form text: labels, helper text, errors, confirmation; or Not applicable.
- Title and description: for video and articles; or Not applicable.
- Variant: the creative id of the variant, and the one variable it changes
  from the control, or "control".

## Attention case

The case is written once, in the `creative-brief`; this document points
to it. One row per asset, or per pair of assets (the Arabic and English
twins); a row that names no asset fails. Hooks in each language of the
asset (en, ar). A hook that makes a claim names the rows of the claims
log (`id`) that hold its proof. No promise of reach.

- `asset id`, `its twin`
  - Case of: `creative-brief` v<n> (it is in Built from).
  - Hook as written: en "..."; ar "...".
  - Changed from the brief's hook, and why: or "nothing".
  - Proof: claims-log rows `id` (the row's short name in the Claim column),
    when the hook makes a claim.


## Claims log
- One row per claim. Type: fact | number | comparison | superlative |
  offer | outcome | testimonial | price | health | finance | tax.
  Status: supported | needs document | softened | removed.
  Every cell has a value; where no proof is held, "Not known:"
  then how it is found (an Open items row names who is asked, by when).
| Claim | Type | Proof held | Status | Approver |
|---|---|---|---|---|
| words as written | fact | document, date | supported | person, role |

### Claim checks
- One line per claim, in the order of the table above, in this form:
  `<claim>: <evidence>; <YYYY-MM-DD>; <confidence>; <decision>`.
  Evidence: the passage, figure or demonstration, with where it is.
  Date: the day you read it. Confidence: confirmed | qualified |
  uncertain | unsupported. Decision: use | qualify | remove | ask for
  approval. On qualify, end with `; qualifier: <the words>`.

## Policy and compliance
- Platform rules: touched, and how the wording stays inside them.
- Sector rules: touched, with the compliance pack entry used; or Not
  applicable: why.
- Client must hold: what must exist before release, such as an
  advertising licence number; or Not applicable: why.

## Test plan
- Hypothesis: "If we change X, Y will move because Z."
- Metric and source: from the measurement pack; minimum run and how
  readings are used. "Not applicable: single placement" is valid.

## Self-check
- Situation: blank brief | real voice to keep | point edit; the
  evidence in one line.
- Final pass (AI tells): signs found, each as where, family and
  words; fixed, or kept with the reason; or "none found".
- Pre-handoff checklist result: each failed item and its fix.

## Open items
Conflicts between the copy and the client's operating facts, numbered
(none found: say so):

| No. | Line | Source | What differs | Safe wording |
|---|---|---|---|---|
| 1 | line | document | promise v fact | wording true under both |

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
| `film-editor` | time words on screen to the cut | YYYY-MM-DD |
| `creative-director` | sign off or return | YYYY-MM-DD |
```

## Notes on filling it in

- The single action: a deliverable with two is returned.
- The variable: "different wording" is not a variable.
- The claims log: an empty log on copy that contains any number fails
  review. Every row has a claim check; "uncertain" or "unsupported" with
  the decision "use" fails review.
- Designer notes (counts, line breaks, bilingual order) and channel
  notes (field placement, tracking, window) go in Hand-off rows.
