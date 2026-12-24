# Template: website-copy

Artifact id `website-copy`. Produced by the copywriter; where the site holds
Arabic, reviewed by the Arabic editor (language) and the Gulf reader
(cultural read only); signed off by the creative director. One document
holds every page of one website, written from the signed `website-concept`
and the `arabic-brand-sheet`. Arabic is formal Modern Standard Arabic; a
dialect only if the client asked for it, recorded. Fill every field; write
"Not known:" and how it will be found, or "Not applicable:" and why, rather
than leave one empty. The client approves the copy and the senior agent
approves the release; nothing releases itself.

```
# Website copy (`website-copy`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>; whole number, up on every revision
- Author: `copywriter`
- Status: draft | in review | changes requested | signed off | released
- Built from: `website-concept` v<n>, `arabic-brand-sheet` v<n>; also
  useful, each with its version: `brand-guidelines`, `keyword-map`;
  other material in plain words after the ids
- Reviews: `arabic-editor`, `gulf-reader`: agree | change | object,
  <YYYY-MM-DD>
- Sign-off: `creative-director`, <YYYY-MM-DD> or Not known: how found
- Client approval: <name and role>, <YYYY-MM-DD>, <where the proof is>;
  or Not known: how it will be found
- Release: <who>, <YYYY-MM-DD>, level <n> | standing release <name>;
  or Not known: how it will be found

## Brief
- Concept: the idea of the signed `website-concept`, in one line.
- Reader: one sentence: who, where, doing what.
- Single action: one verb phrase the site is built to earn.
- Arabic: register msa (dialect only if asked); digits western |
  arabic-indic as
  the `arabic-brand-sheet` says; the form of address and why.

## Pages
- One block per page of the concept's page map, in map order, under a
  `### ` heading with the page name.
- Path: the address, as the web-developer will build it.
- Purpose: one sentence: what the page does for the reader.
- One field per language the client chose (5bf): the final words exactly
  as pasted, headline first. Arabic is Modern Standard Arabic, with an
  English gloss in brackets after each paragraph.
- Calls to action: label in each chosen language, and the destination.
- SEO title and description in each chosen language; house limits: title
  55 to 60 characters, description 150 to 155.
- Evidence: the id of every claim the page makes, from the Claims list;
  "none" for a page that makes no claim.

## Claims list
- One row per claim of the site. Type: fact | number | comparison |
  superlative | offer | outcome | testimonial | price | health | finance
  | tax. Status: supported | needs document | softened | removed.
| Id | Claim | Type | Status | Approver |
|---|---|---|---|---|
| c1 | words as written | fact | supported | person, role |

### Claim checks
- One line per claim, in the order of the table, in this form:
  `<id>: <evidence>; <YYYY-MM-DD>; <confidence>`. Evidence: the passage,
  figure or demonstration and where it is, or "Not known:" then how it
  is found. Date: the day you read it. Confidence: confirmed |
  qualified | uncertain | unsupported. A claim that is uncertain or
  unsupported is not supported.

## Self-check
- Pre-handoff checklist result: each failed item and its fix; the
  Arabic lines that wait for the Arabic editor or the Gulf reader.

## Open items
| Item | Owner | Due |
|---|---|---|
| question, claim needing a document, risk | agent id or role | YYYY-MM-DD |

## Hand-off
| To | What they do next | By |
|---|---|---|
| `web-developer` | set lang, direction, links, titles | YYYY-MM-DD |
| `seo-specialist` | check titles and descriptions | YYYY-MM-DD |
| `cro-specialist` | read the calls to action | YYYY-MM-DD |
| `graphic-designer` | lay out to the lengths and order | YYYY-MM-DD |
| `creative-director` | sign off or return | YYYY-MM-DD |
```

## Notes on filling it in

- A page missing a chosen language, or in a dialect not asked for, is
  returned; for Arabic by the Arabic editor; the Gulf reader reads only for
  culture and tone.
- An empty Claims list on copy that contains any number or price fails
  review. Every claim a page makes has a row and an id.
- Designer notes (lengths, line breaks, bilingual order) go in Hand-off.
