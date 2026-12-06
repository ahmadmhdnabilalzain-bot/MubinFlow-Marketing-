# Design deliverable (`design-deliverable`)

- Client: <client>
- Version: v<n>, <YYYY-MM-DD>
- Author: `graphic-designer`
- Status: draft | in review | changes requested | signed off |
  released | superseded
- Built from: `creative-brief` v<n>, `creative-direction` v<n>,
  `brand-guidelines` v<n>, `copy-deliverable` v<n>, `video-brief` v<n>
  where used
- Sign-off: `creative-director`, <date>
- Client approval: <name and role>, <date>, <where the proof is>
  (leave out when the client does not approve designs)

One per job. Fill every field; write "none" rather than leave blank.

## 1. Summary

- The one message and the one action, in 20 words or fewer.
- Register and thumb-stop device chosen and why (one line each).

## 2. Assets

One row per file:
- Asset id: the id from the creative brief's deliverables table.
- Creative id and file name (naming framework; measurement naming).
- Media type: image, video, carousel or document.
- Ratio and pixel size (or millimetres for print); placement.
- Format, profile, weight in KB.
- Language and variant tag.
- Alt text (each language).

## 3. Variation matrix (leave out if no test)

- Hypothesis line.
- Control and each variant: creative id, the single variable, value.
- Metric to read and who owns the reading.

## 4. Design specification

Enough for a renderer to rebuild the asset:
- Canvas and grid: size, margins, columns, gutters.
- Type: family, weight, size, line height, colour, per element.
- Colour: hex values with token names; contrast pairs with ratios.
- Imagery: source, crop, treatment, edit log.
- Spacing: key gaps in px.
- Motion: frames, duration, easing, loop, end state.
- Arabic notes: face, size ratio, numerals, mirrored items.

## 5. Rights

Per image, font, icon, music, template and AI output: source, licence
type, holder, limits, date, proof, Content Credentials kept (yes/no).
For AI output also: tool, model, plan, date, prompt, settings, seed or
reference ids, edits, and the disclosure labels the social or paid
owner must apply.

## 6. Checks

- Pre-handoff checklist result with evidence.
- Claims cleared: point to the claims log of the `copy-deliverable`
  this design is built from, and list any claim on the design that is
  not in that log (there should be none).
- Spec page read: URL and date of each live spec used.

## 7. Changelog

Version, change, requested by.

## Open items

| Item | Owner | Due |
|------|-------|-----|

Risks, unverified items, compliance flags and decisions still open go
here, one row each.

## Hand-off

| To | What they do next | By |
|----|-------------------|----|

One row per consumer: the Social Media Manager (scheduling and
placement), PPC Specialist (ad upload), CRM Specialist (email
build), Web Developer (build from specification); the file manifest
location goes in the row.
