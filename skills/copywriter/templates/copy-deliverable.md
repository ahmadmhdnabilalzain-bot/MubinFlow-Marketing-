# Template: copy-deliverable

The artifact the Creative Director signs off. One deliverable per job;
a campaign with several jobs is several deliverables sharing one
header. Fill every field; write "none" rather than leave one empty.

# Copy deliverable (`copy-deliverable`)

- Client: the client's name
- Version: v1, YYYY-MM-DD; version up on every revision, never overwrite
- Author: `copywriter`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Built from: `creative-brief` v<n>, `creative-direction` v<n> and any
  of `content-calendar`, `keyword-map`, `landing-page-spec`,
  `lifecycle-map`, `research-dossier`, `content-pillars`,
  `brand-guidelines`, `video-brief`, `paid-media-plan`; say which you
  did not receive
- Reviews: `<agent-id>`: agree | change | object, date (SEO, PPC or
  CRM reviewers where they own the placement)
- Sign-off: `creative-director`, date, with the `review-decision` id if
  work was returned
- Client approval: name and role, date, where the proof is (needed for
  claims and for medical, tax and finance copy)
- Release: who, date, level <n> | standing release <name>

The artifact the Creative Director signs off. One deliverable per job;
a campaign with several jobs is several deliverables sharing one
header. Fill every field; write "none" rather than leave one empty.

## Brief

- **Job**: one of the ten playbooks, by name.
- **Asset ids**: one per item, from the creative brief's deliverables
  table; the designer's deliverable points to the same ids.
- **Reader**: one sentence. Who, where they are, what they were doing.
- **Awareness stage**: unaware, problem, solution, product or most
  aware; and the evidence for the call.
- **Single action**: the one thing the reader should do next, as a
  verb phrase a tracker can count.
- **Placement and limits**: platform, format, field names, the limit
  source (`platform-specs` entry) and the counts achieved.
- **Language**: English, Arabic (MSA or Khaleeji), or both; layout
  order for bilingual pieces; the Arabic form of address fixed in the
  client's voice guide (masculine singular, plural or neutral) and
  why.
- **Tracking**: UTM values and file names follow the measurement pack's
  naming and UTM conventions; list the values used for each link.

## Voice-of-customer evidence

- **Phrases used**: the verbatim customer phrases the copy draws on,
  each with where it came from (review, call, chat, survey).
- **Gaps**: what you could not find and how it limits the draft.

## Copy

One block per variant, in the order the platform shows them.

- **Variant id**: V1, V2.
- **Variable changed**: the single thing that differs from the control
  (angle, proof, CTA, opening, length). "Control" for the baseline.
- **Text**: the final words, exactly as they will be pasted, with
  field labels (headline, primary text, description, subject,
  preheader, body, CTA label, on-screen text, voice-over).
- **Counts**: characters or words per field against its limit.
- **Arabic text and English gloss**: both for every Arabic field.
- **Why it should work**: one line tying it to the stage and a
  customer phrase.

## Claims log

One row per claim, number, comparison or superlative in the copy.

- **Claim**: the words as written.
- **Type**: fact, number, comparison, superlative, outcome, testimonial,
  price or offer, health, finance or tax.
- **Proof the client holds**: document, date, owner; or "none".
- **Status**: supported, needs client document, softened, removed.
- **Approver**: the named person who must clear it (for example a
  medical director or the managing partner) and whether they have.

## Policy and compliance notes

- Platform rules touched and how the wording stays inside them.
- Sector rules touched (link the `compliance` pack entry used).
- Anything the client must obtain before the copy runs, such as a
  regulator's advertising approval.

## Test plan

- **Hypothesis**: "If we change X, Y will move because Z."
- **Control and challenger**; **metric and its source** (`measurement`
  pack); **minimum run** before a call. "No test: single placement" is
  a valid entry.

## Self-check result

The [pre-handoff checklist](../checklists/pre-handoff.md) outcome,
each failed item and how it was fixed.

## Fields a senior fills in with care

- The single action. A deliverable with two is returned.
- The variable column. "Different wording" is not a variable.
- The claims log. An empty log on copy that contains any number fails
  review.

## Open items

| Item | Owner | Due |
|---|---|---|
| Question for the Creative Director (at most three) | agent | date |
| Claim needing a client document; risk; open decision | owner | date |

## Hand-off

| To | What they do next | By |
|---|---|---|
| Graphic Designer | lays out to counts, breaks, bilingual order | date |
| PPC, SEO, CRM or Social role | prepares fields, tracking, window | date |

Notes for the hand-off rows: the designer needs text length at each
size, line breaks that matter and what must not be cropped; the
channel roles need where each field goes, the tracking parameters and
the send or publish window requested. A person makes every release.
