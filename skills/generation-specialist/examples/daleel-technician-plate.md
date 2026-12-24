# Generation plan (`generation-plan`)

- Client: Daleel Home Care (fictional)
- Version: v1, 2027-05-06
- Author: `generation-specialist`
- Status: signed off
- Built from: `production-plan` v1 (signed off, 2027-05-04),
  `creative-brief` v1, `brand-guidelines` v1
- Reviews: `quality-reviewer`: agree, 2027-05-07
- Sign-off: `creative-director`, 2027-05-07

## Assets

The film's prepared list, story to test take, is filed before any film
request (`LEDGER.md` 5at) and is not shown here.

### Asset dl-plate-1
- id: dl-plate-1
- purpose: A1, an empty villa doorway at 4 pm, the plate for the real
  technician
- kind: picture
- model: Nano Banana 3
- why: a plate with no real thing; the space for the real person is left
  empty so the composite needs no tracking [judgment]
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

### Asset dl-still
- id: dl-still
- purpose: A2 start frame, the villa street at 4 pm
- kind: picture
- model: Nano Banana 3
- why: a film starts from a first picture made and checked first (5at)
- promptData:
  - scene: a quiet villa street, cream villas, palms, no people
  - light: low afternoon sun from the right; warm, hazy
  - exclusions: no text, no signs, no number plates
- references: none
- settings: ratio 9:16; size 2K; PNG
- after: none
- estimate: 340000 (2 attempts of 170000, 2027-05-06)
- accept:
  - no person and no readable text, plate or sign
  - the ratio is 9:16; light from the right
  - villas and palms stand upright with no warped edge
- attempts: 2

### Asset dl-est
- id: dl-est
- purpose: A2, the street at 4 pm, the heat visible
- kind: film-from-still
- model: Happy Wan, from a first picture made and checked first
- why: no picture of the client holds this street, so one is made first; no
  person, one slow
  move, so the risk is low [judgment]. Muse Video 2 weighed too: cheaper a
  second (USD 0.08 against 0.20); no kept result covers a still street, so
  one small test of both, inside the reserve and never delivered, settles
  it before the paid make (5av)
- promptData:
  - shot: locked camera, a wide shot of a quiet villa street
  - subject: cream villas, palms, parked cars out of focus, no people
  - action: heat shimmer rises from the road; a palm moves slightly
  - light: low afternoon sun from the right; warm, hazy
  - audio: none asked; the field is off and the sound is laid later
  - exclusions: no subtitles, no text, no signs, no number plates
- references: dl-still as the first frame
- settings: duration 4; resolution 1080p; bitrate_mode high;
  generate_audio false; output mp4; ratio follows the still
- after: dl-still
- estimate: 1100000 (2 attempts of 550000, 2027-05-06)
- accept:
  - no person and no readable text, plate or sign
  - the ratio is 9:16; one slow movement of the shimmer and a palm
  - the light stays from the right throughout; no flicker
- attempts: 2

## Risks
- dl-est, a car number plate appears: trigger, a plate row refused;
  fall-back, a closer shot of the shimmer on the road, no vehicles.
- The composite of Ahmed: trigger, the compositor finds the plate's light
  does not match his photograph; fall-back, regenerate the plate once with
  his photograph's light direction written in.

Changed from the production plan: A1 was "a technician's hands tightening a
pipe fitting, close, the company's van logo behind". Risk screen: fine hands,
a logo and a fast-looking action: 3 points. It is changed, not retried: A1
becomes a medium shot of the real technician (Ahmed, who signed the consent
form c-0087, face and voice) from the client's own photograph, standing at a
villa door, laid onto a generated plate. Review on the production plan:
change, 2027-05-05.

## Alternatives rejected

- dl-plate-1: Chosen: Nano Banana 3 because the plate has no real
  thing to keep and the zone for the person is held by the layout.
  - Rejected 1: a found photograph. Why: no frame fits the street and
    the van together. Tried: no.
  - Reopen when: the client supplies a street photograph.
- dl-est: Chosen: Happy Wan image to video from dl-still, made
  because no picture of the client holds this street.
  - Rejected 1: text to video. Why: no film is made from words alone
    (5at). Tried: no.
  - Rejected 2: a composite of van footage. Why: no footage supplied.
    Tried: no.
  - Reopen when: van footage arrives.

## Total
- Total: 1800000, within the reserve of 3000000
- Over the reserve: Not applicable:

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Ahmed's photograph, full length, even light | `client` (Khalid) | 2027-05-08 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `quality-reviewer` | accepts the attempt against its accept rows | - |
| `graphic-designer` | lays the headline and chart on it | - |
