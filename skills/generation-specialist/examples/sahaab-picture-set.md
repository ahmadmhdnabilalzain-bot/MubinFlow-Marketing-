# Generation plan (`generation-plan`)

Fictional client and invented figures; the estimates are made up for the
example, in USD micros, and stand for the host's own estimate calls. A
regulated sector: nothing here is a claim of approval or compliance.

- Client: Sahaab Skin Clinic (fictional)
- Version: v2, 2027-04-12
- Author: `generation-specialist`
- Status: signed off
- Built from: `production-plan` v1 (signed off, 2027-04-10),
  `creative-brief` v1, `brand-guidelines` v1, `arabic-brand-sheet` v1
- Reviews: `quality-reviewer`: agree, 2027-04-13
- Sign-off: `creative-director`, 2027-04-13

## Piece
- Piece id: c0311
- Production plan lines served: P1 (the clinic's welcome), P2 (the
  morning routine), P3 (the products on the shelf)
- Money reserved: 2500000

## What changed from the production plan
The production plan's P4, a before-and-after split of a laser result, is
not made: the regulator's rules restrict such imagery and outcome claims
in clinic advertising, and a generated one would be an invented result
(see `compliance`). Returned to the Graphic Designer with the points
scored (a face close enough to read, a claim, a comparison) and replaced
by P3. Review on the production plan: change, 2027-04-11.

## Assets

### Asset sk-pic-1
- id: sk-pic-1
- purpose: P1, the reception, calm and bright, no people
- kind: picture
- model: GPT Image 2.6, Flare
- why: a described interior with no real thing to keep true; Flare finds
  the shot quickly and series of variants are its lane [S24][S1]; host
  row for interiors, 2027-03-30
- promptData:
  - use: interior photograph for a vertical Instagram post
  - scene: a small private clinic reception in a Jumeirah villa
    conversion, pale limestone floor, a curved oak desk, arched niches,
    one large green plant, morning light from tall windows on the left
  - framing: eye height, slight wide angle, vertical lines straight
  - clean: the lower third a plain pale floor, empty, no text
  - exclusions: no people, no text, no logos, no screens, no mirrors
- references: none
- settings: ratio 4:5; size 1K; quality medium; complexity default;
  background opaque; format PNG
- after: none
- estimate: 280000 (2 attempts of 140000, 2027-04-12)
- accept:
  - no person, no text or logo, no mirror, no screen in frame
  - vertical lines vertical; one desk, one plant; light from the left
  - nothing in the room suggests a medical procedure or a result
- attempts: 2

### Asset sk-pic-2
- id: sk-pic-2
- purpose: P2, a woman's morning routine, hands only
- kind: picture
- model: Nano Banana 2.1
- why: a described scene with a style reference and an object held
  from a reference; conversational edits if the first needs one change
  [S3][S5]; host row, 2027-03-30
- promptData:
  - Create a vertical photograph of a woman's forearm and hands at a
    marble bathroom sink in soft morning light, one hand holding the
    bottle in image 1 by its body, the other resting flat on the sink.
    She wears a plain long-sleeved cream top. Natural skin texture, no
    retouching, soft shadow, shallow depth of field, editorial style.
    Her face is not in the frame.
- references: image 1: the client's serum bottle photograph, role: the
  bottle's shape and colour; do not use its background
- settings: ratio 4:5; resolution 1K; thinking level default
- after: none
- estimate: 340000 (2 attempts of 170000, 2027-04-12)
- accept:
  - five clear fingers on each visible hand, or the hand is not visible
  - the bottle's shape and colour equal the client's photograph; no
    lettering is read on it
  - no face; skin shows no claim (no glow effect, no blemish removal)
- attempts: 2

### Asset sk-pic-2c
- id: sk-pic-2c
- purpose: P2, the same picture with the real bottle laid in
- kind: picture
- model: GPT Image 2.6, Sunburst, edit of sk-pic-2
- why: the label must read; a bottle label never survives a hand-held
  generation reliably, so the real bottle is composited at the end; this
  asset prepares the plate only [S1][judgment]
- promptData:
  - change only: the held bottle is replaced by an empty gap between the
    thumb and fingers, hand posture unchanged
  - keep: the sink, the light, the sleeve, the framing
- references: image 1: sk-pic-2 (accepted); role: the scene
- settings: ratio 4:5; size 1K; quality high; complexity low; PNG
- after: sk-pic-2
- estimate: 340000 (2 attempts of 170000, 2027-04-12)
- accept:
  - everything except the bottle equals sk-pic-2
  - the grip leaves a gap the size of the bottle; fingers stay five
  - no new object, no text
- attempts: 2

### Asset sk-pic-3
- id: sk-pic-3
- purpose: P3, the products on a shelf, all from the client's pictures
- kind: picture
- model: GPT Image 2.6, Sunburst, edit
- why: three real products must each stay true; the edit builds the shelf
  around them and the real labels are checked [S1][S24]
- promptData:
  - use: product photograph for a vertical post
  - subject: the three products in images 1 to 3, each exactly as shown
  - setting: a pale oak shelf, a small green plant on the left, soft
    window light from the left, one shadow each to the right
  - clean: the top third plain warm cream, empty
  - exclusions: no extra bottles, no text, no logos added, no people
  - change only: the scene; keep every product's shape and label
- references: images 1 to 3: the client's product photographs; role: one
  product each, named left, centre, right; do not use their backgrounds
- settings: ratio 4:5; size 2K; quality high; complexity low; PNG
- after: none
- estimate: 520000 (2 attempts of 260000, 2027-04-12)
- accept:
  - three products, each equal to its photograph in shape and label
  - the order left, centre, right as named; nothing added
  - top third empty and text-free
- attempts: 2

## Order
- Wave 1: sk-pic-1, sk-pic-2, sk-pic-3
- Wave 2: sk-pic-2c (after sk-pic-2)

## Words on screen
The clinic's name, the booking line and any offer are laid by the
renderer from the client's files, in Arabic and English versions of each
picture. No claim about a result is in any picture; the doctor's review
of every claim is a step of the piece (Dr Reem).

## Risks
- sk-pic-2, the hand: trigger, the hand row refused twice; fall-back, a
  shot of the sink and the bottle only, no hand, cost the same.
- sk-pic-3, a label smeared: trigger, the label row refused; fall-back,
  composite the three product photographs onto a generated empty shelf
  (the `composite-pass`).
- sk-pic-2c, the gap is the wrong size: trigger, the compositor says so;
  fall-back, regenerate the plate once.

## Total
- Total: 1480000, within the reserve of 2500000
- Over the reserve: Not applicable:

## Open items
| Item | Owner | Due |
|------|-------|-----|
| The regulator's approval for the piece | `client` (Dr Reem) | 2027-04-20 |
| `compliance` reads the three pictures | `creative-director` | 2027-04-14 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `quality-reviewer` | accepts each attempt against its accept rows | - |
| `graphic-designer` | lays the words on the accepted pictures | - |
| `creative-director` | signed 2027-04-13 | - |
