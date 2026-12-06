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

One block per asset, with the same asset id; the Arabic or English twin
of a piece with the same idea may share the block and name both ids.
Every field is specific to the asset; a generality ("engaging content
about our services") fails the review. No asset promises reach. A batch
may use a short form, the six fields in a few lines.

- `asset id`
  - Hook, in full: the first line, first frame or first two seconds, as the
    viewer meets it.
  - Who stops, and why: who, named; it opens a tension, question, surprise,
    stake or use: which, named.
  - Why they stay: what holds them to the end. They take away: the one thing
    remembered.
  - Share: the reason to send it on, or "none: <why>". Save: the reason to keep
    it, or "none: <why>". Comment: what they are asked or given to say, or
    "none: <why>".
  - Idea from: the finding in the signed research or competitor study (by
    reference). Competitors post: what the named ones post. This is not: that.
  - Pattern: one named in the hooks file. Brand asset: the guidelines' asset
    that makes it this client's.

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
  review. Every row has a claim check; "uncertain" or "unsupported" with
  the decision "use" fails review.
- Designer notes (counts, line breaks, bilingual order) and channel
  notes (field placement, tracking, window) go in Hand-off rows.
