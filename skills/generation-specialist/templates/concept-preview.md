# Template: concept-preview

The preview step of a website order (`LEDGER.md` 4qe, 4qf, 4qg). One per
website, written after the five landing concepts are filed and before the
owner's go (our own site) or the pictures (a client job): each kept
concept as one image, made by Nano Banana 3 from one image prompt that
exactly represents the concept's first screen (header and hero) as a
desktop shot at 16:9, in a browser window or on a monitor, with a 3D
centrepiece and floating glass cards, in its own colours, type, layout
and supplied screen. The image carries
English text only: no Arabic goes into an image or its prompt. The
concept's Arabic headlines sit beside the image as text. The
`generation-specialist` writes the prompt and makes the image; code holds
the prompt to the concept's palette and signed facts; the
`creative-director`'s seat judges each image against the reference list
before anyone sees it. On our own site the owner picks from the images
that passed; for a client job the creative director decides. A concept
whose image failed twice is held with its reasons and its image is never
shown. Where something does not apply write "Not applicable:" and why.

```
# Concept previews (`concept-preview`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `generation-specialist`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `website-concept` v<n> (filed, required)
- Reviews: `creative-director`: agree | change | object, YYYY-MM-DD
- Sign-off: `operations-manager`, YYYY-MM-DD
- Fingerprint: the fingerprint of the concept set the images were made for
- Cost: USD spent on the prompts, images and their judging

## Previews
One row per concept. The prompt of each round (`prompt.txt`), the last
image (`preview.png`) and the floor gate's verdicts (`verdict.json`) are
kept with the row, under `docs/concept-preview/<concept>/`. Outcome:
passed or held; a held concept keeps its reasons. The rounds and the
cost of each image are kept with its row.
| Concept | Headline | Image | Outcome | Reasons |
|---|---|---|---|---|

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Risks, decisions open | agent id | YYYY-MM-DD or - |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `creative-director` | judges the held concepts, approves the rest | - |
| `account-manager` | shows the passed previews to the owner | - |
One row per consumer; `By` is a date or `-`; no condition inside a row.
```
