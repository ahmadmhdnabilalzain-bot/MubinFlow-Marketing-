# Template: design-deliverable

One per job. Fill every field. Where something does not apply write
"Not applicable:" and why; where it is not yet known write "Not known:"
and how it will be found. A header line that cannot be filled yet (a
sign-off or client approval still to come) is left out, and the
matter is a row of Open items. Examples follow this block heading for
heading.

```
# Design deliverable (`design-deliverable`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `graphic-designer`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Built from: `creative-brief` v<n>, `creative-direction` v<n>,
  `brand-guidelines` v<n> (all three required); `copy-deliverable` v<n>
  (required when the asset carries copy); `video-brief` v<n> (required
  when the asset is a video or a video cover); also `review-decision`,
  `paid-media-plan`, `landing-page-spec`, `cro-audit`, `lifecycle-map`,
  `content-calendar` v<n> where used
- Sign-off: `creative-director`, YYYY-MM-DD
- Client approval: name and role, YYYY-MM-DD, where the proof is
  ("Not known:" and when expected until given; left out when the
  client does not approve designs)
- Release: who, YYYY-MM-DD, level <n>; add the standing release name
  when one covers it ("Not known:" and when expected until released)

## Summary
- Job: one line, what is being made and where it will run.
- Message and action: the one message and the one action, 20 words
  or fewer.
- Limits: what the design must not say or show (claims, imagery,
  sector rules), or "none".
- Register: polished or creator-style, with one line of reasoning.
- Thumb-stop device: the device chosen, with one line of reasoning.

## Attention case

Why anyone would stop, stay and pass this piece on. Every field is
specific to the piece; a generality fails the review. It promises
no reach.

- Hook, in full: the first line, first frame or first two seconds, as the viewer
  meets it.
- Who stops, and why: who, named; it opens a tension, question, surprise, stake
  or use: which, named.
- Why they stay: what holds them to the end. They take away: the one thing
  remembered.
- Share: the reason to send it on, or "none: <why>". Save: the reason to keep
  it, or "none: <why>". Comment: what they are asked or given to say, or "none:
  <why>".
- Idea from: the finding in the signed research or competitor study (by
  reference). Competitors post: what the named ones post. This is not: that.
- Pattern: one named in the hooks file. Brand asset: the guidelines' asset that
  makes it this client's.

## Assets
One row per file, in every language, as a Markdown table with columns:
Asset id | File name | Media type | Ratio, size. Below it, one line each:
- Asset id: the id from the creative brief's deliverables table.
- File name: per the naming framework (client code, creative id,
  format, ratio, language, version).
- Media type: one of image, carousel, video, thumbnail, layout, document.
  A video gives its ratio (for example 9x16); a layout is a page or
  email design with its breakpoints; a thumbnail is a video cover.
- Ratio, size: ratio and pixel size (millimetres for print).
- Format and weight: file type, colour profile, weight in KB.
- Languages: each language shipped.
- Alt text: one line per language for each public image.

## Variation matrix
- Hypothesis: "Changing X from A to B will raise Y because Z."
- Variants: Markdown table, Creative id | Variable | Value, control first.
- Metric: the number to read and the agent id of who reads it.

## Design specification
Enough for a renderer to rebuild the asset.
- Canvas and grid: size, margins, columns, gutters in px.
- Type: family, weight, size, line height, colour for each element.
- Colour: hex values with token names; each text pair as
  `#fg on #bg = n:1`.
- Imagery: source, crop, treatment, edit log.
- Spacing and motion: key gaps in px; frames, duration, easing, loop.
- Arabic: face, size ratio to Latin, numerals used, what mirrors.

## Rights
One line for each kind below. Under a kind that was used, one row per
item: source; licence type; holder; limits; date YYYY-MM-DD; proof. A
kind not used says "Not applicable:" and why.
- Photos, data and own material: rows, or "Not applicable:" and why.
- Stock images: rows, or "Not applicable:" and why.
- Fonts: rows, or "Not applicable:" and why.
- Icons and illustrations: rows, or "Not applicable:" and why.
- Music and footage: rows, or "Not applicable:" and why.
- Templates: rows, or "Not applicable:" and why.
- AI output: tool, model, plan, date YYYY-MM-DD, prompt, settings, seed
  or reference ids, edits, disclosure labels the posting owner applies,
  Content Credentials kept (yes or no); or "Not applicable:" and why.

## Checks
- Pre-handoff checklist: result with evidence.
- Claims cleared: pointer to the claims log of the `copy-deliverable`;
  any claim on the design not in that log.
- Spec pages read: for each spec taken from `platform-specs`, the pack
  file and the date; for each page read live, its URL and the date.

## Changelog
Markdown table, one row per version: Version | Date | Change | Asked by.
Asked by is an agent id or a named person with their role.

## Open items
| Item | Owner | Due |
|------|-------|-----|
Risks, unverified items, compliance flags and decisions still open,
one row each; owner is an agent id, `client` or a named person with
their role; due is YYYY-MM-DD or a dash.

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
One row per consumer: `social-media-manager`, `ppc-specialist`,
`crm-email-specialist`, `web-developer`; give the manifest location;
by is YYYY-MM-DD or a dash.
```
