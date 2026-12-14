# Generation plan (`generation-plan`)

- Client: Tharwa Advisory (fictional)
- Version: v1, 2027-05-09
- Author: `generation-specialist`
- Status: signed off
- Built from: `production-plan` v1 (signed off, 2027-05-08)
- Reviews: `quality-reviewer`: agree, 2027-05-10
- Sign-off: `creative-director`, 2027-05-10

## Assets

### Asset th-bg
- id: th-bg
- purpose: T1, a quiet abstract background for the VAT-deadline post
- kind: picture
- model: GPT Image 2.6, Sunburst
- why: an abstract plate with layout held in zones; a series of sizes
  from one prompt [S1][S24]
- promptData:
  - use: background for a LinkedIn post, 4:5
  - scene: layered paper in deep green and warm cream, soft light from the
    upper left, a calm arrangement of arches, no objects
  - clean: the left two thirds plain and low-contrast for text; the right
    third carries the arches
  - exclusions: no text, no numbers, no charts, no coins, no people
- references: none
- settings: ratio 4:5; size 2K; quality high; complexity default;
  background opaque; format PNG;
  confirmed brief,colours,words,sizes,rights
- after: none
- estimate: 300000 (2 attempts of 150000, 2027-05-09)
- accept:
  - no text, digits or money symbols anywhere
  - the left two thirds are plain enough for body text at 4.5:1
  - colours within the brand's green and cream; arches only on the right
- attempts: 2 (quality max only if high fails an accept row)

## Risks
- th-bg, the left third gains texture that fails contrast: trigger, the
  contrast row refused; fall-back, a flat gradient made in code.

## Alternatives rejected

- th-bg: Chosen: GPT Image 2.6 because the plate is abstract and the
  layout zones hold across the sizes of the series.
  - Rejected 1: a flat colour field made by the designer. Why: the
    brief asks for depth behind the text. Tried: no.
  - Rejected 2: Soul 2.0. Why: it adds a person-like focus the zones do
    not leave room for. Tried: no.
  - Reopen when: the client drops the depth.

## Total
- Total: 300000, within the reserve of 600000
- Over the reserve: Not applicable:

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Deadline date checked at source | `copywriter` | 2027-05-10 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `quality-reviewer` | accepts the attempt against its accept rows | - |
| `graphic-designer` | lays the headline and chart on it | - |
