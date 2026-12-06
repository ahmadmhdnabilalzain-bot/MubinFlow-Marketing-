# Generation plan (`generation-plan`)

Two small plans for two fictional clients, shown together because each
turns on a decision the others do not: a shot changed instead of retried
(Daleel), and a plan with no word asked of a model (Tharwa). Estimates are
made up, in USD micros, and stand for the host's estimate calls.

## Part 1: Daleel Home Care (fictional)

- Client: Daleel Home Care (fictional)
- Version: v1, 2027-05-06
- Author: `generation-specialist`
- Status: signed off
- Built from: `production-plan` v1 (signed off, 2027-05-04),
  `creative-brief` v1, `brand-guidelines` v1
- Reviews: `quality-reviewer`: agree, 2027-05-07
- Sign-off: `creative-director`, 2027-05-07

## Piece
- Piece id: c0402
- Production plan lines served: A1 (the technician arrives), A2 (the
  street in the afternoon heat)
- Money reserved: 3000000

## What changed from the production plan
A1 was "a technician's hands tightening a pipe fitting, close, the
company's van logo behind". Risk screen: fine hands, a logo and a
fast-looking action: 3 points. It is changed, not retried: A1 becomes a
medium shot of the real technician (Ahmed, who signed the consent form
c-0087, face and voice) from the client's own photograph, standing at a
villa door, laid onto a generated plate. Review on the production plan:
change, 2027-05-05.

## Assets

### Asset dl-plate-1
- id: dl-plate-1
- purpose: A1, an empty villa doorway at 4 pm, the plate for the real
  technician
- kind: picture
- model: GPT Image 2.6, Flare
- why: a plate with no real thing; the space for the real person is left
  empty so the composite needs no tracking [S1][S24]
- promptData:
  - use: background plate for a composite, vertical
  - scene: the front door of a two-storey villa in Abu Dhabi, cream
    render, a dark wood door, two potted palms, paving, afternoon sun
    from the right, hard shadows
  - framing: eye level, locked, door left of centre; an empty area
    right of the door the size of a standing person, plain
  - exclusions: no people, no vehicle, no signs, no text, no house number
- references: none
- settings: ratio 9:16; size 2K; quality high; complexity default; PNG
- after: none
- estimate: 360000 (2 attempts of 180000, 2027-05-06)
- accept:
  - no person, text, number or logo anywhere
  - one door, two palms; light from the right, shadows falling left
  - the empty area is free of objects and the horizon is level
- attempts: 2

### Asset dl-est
- id: dl-est
- purpose: A2, the street at 4 pm, the heat visible
- kind: film-from-words
- model: Seedance 2.5, text to video
- why: no still of the client holds this street; no person, one slow
  move, so the risk is low [S10][S8]
- promptData:
  - shot: locked camera, a wide shot of a quiet villa street
  - subject: cream villas, palms, parked cars out of focus, no people
  - action: heat shimmer rises from the road; a palm moves slightly
  - light: low afternoon sun from the right; warm, hazy
  - audio: distant air-conditioner hum, a bird; no speech, no music
  - exclusions: no subtitles, no text, no signs, no number plates
- references: none
- settings: ratio 9:16 (field); duration 4; resolution 1080p;
  bitrate_mode high; generate_audio false; output mp4
- after: none
- estimate: 1100000 (2 attempts of 550000, 2027-05-06)
- accept:
  - no person and no readable text, plate or sign
  - the ratio is 9:16; one slow movement of the shimmer and a palm
  - the light stays from the right throughout; no flicker
- attempts: 2

## Order
- Wave 1: dl-plate-1, dl-est

## Words on screen
The offer, the phone number and the logo are laid by the renderer from the
client's files, Arabic and English; the van logo is not generated.

## Risks
- dl-est, a car number plate appears: trigger, a plate row refused;
  fall-back, a closer shot of the shimmer on the road, no vehicles.
- The composite of Ahmed: trigger, the compositor finds the plate's light
  does not match his photograph; fall-back, regenerate the plate once with
  his photograph's light direction written in.

## Total
- Total: 1460000, within the reserve of 3000000
- Over the reserve: Not applicable:

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Ahmed's photograph, full length, even light | `client` (Khalid) | 2027-05-08 |

## Part 2: Tharwa Advisory (fictional)

# Generation plan (`generation-plan`)

- Client: Tharwa Advisory (fictional)
- Version: v1, 2027-05-09
- Author: `generation-specialist`
- Status: signed off
- Built from: `production-plan` v1 (signed off, 2027-05-08)
- Reviews: `quality-reviewer`: agree, 2027-05-10
- Sign-off: `creative-director`, 2027-05-10

## Piece
- Piece id: c0415
- Production plan lines served: T1 (the VAT-deadline post background)
- Money reserved: 600000

## Assets

### Asset th-bg
- id: th-bg
- purpose: T1, a quiet abstract background for the VAT-deadline post
- kind: picture
- model: GPT Image 2.6, Flare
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
- settings: ratio 4:5; size 2K; quality medium; complexity default;
  background opaque; format PNG
- after: none
- estimate: 300000 (2 attempts of 150000, 2027-05-09)
- accept:
  - no text, digits or money symbols anywhere
  - the left two thirds are plain enough for body text at 4.5:1
  - colours within the brand's green and cream; arches only on the right
- attempts: 2

## Order
- Wave 1: th-bg

## Words on screen
The headline, the dates and the chart are the Graphic Designer's, laid by
the renderer. A model asked for a chart would invent figures, and a tax
post with an invented figure is a claim `compliance` would refuse.

## Risks
- th-bg, the left third gains texture that fails contrast: trigger, the
  contrast row refused; fall-back, a flat gradient made in code.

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
