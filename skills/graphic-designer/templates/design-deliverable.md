# Template: design-deliverable

One per job. Fill every field. Where something does not apply write
"Not applicable:" and why; where it is not yet known write "Not known:"
and how it will be found. Examples follow this block heading for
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
  `content-calendar` where used
- Sign-off: `creative-director`, YYYY-MM-DD
- Client approval: name and role, YYYY-MM-DD, where the proof is
  (leave out when the client does not approve designs)

## Summary
- Job: one line, what is being made and where it will run.
- Message and action: the one message and the one action, 20 words
  or fewer.
- Register: polished or creator-style, and the thumb-stop device, with
  one line of reasoning each.

## Assets
One row per file, as a Markdown table with columns: Asset id | File
name | Media type | Ratio, size. Below it, one line each for:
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
- Metric: the number to read and who reads it.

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
- Images, fonts, icons, music, templates: source, licence type, holder,
  limits, date, proof, one row each.
- AI output: tool, model, plan, date, prompt, settings, seed or
  reference ids, edits, disclosure labels the posting owner applies;
  Content Credentials kept (yes or no).

## Checks
- Pre-handoff checklist: result with evidence.
- Claims cleared: pointer to the claims log of the `copy-deliverable`;
  any claim on the design not in that log.
- Spec pages read: URL and date for each live spec used.

## Changelog
- One line per version: what changed, who asked.

## Open items
| Item | Owner | Due |
|------|-------|-----|
Risks, unverified items, compliance flags and decisions still open,
one row each; owner is an agent id or a named role; due is a date.

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
One row per consumer: `social-media-manager`, `ppc-specialist`,
`crm-email-specialist`, `web-developer`; give the manifest location.
```
