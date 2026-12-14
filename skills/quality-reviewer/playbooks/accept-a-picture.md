# Playbook: accept or refuse a generated picture

## Trigger
A paid request of kind `picture` has completed and returned a file.
Review it before anything else is submitted: a finished call is spent
even if never opened (media-generation `attempt-budget.md`).

## Inputs
The asset's row in the signed `generation-plan` (`purpose`, `accept`,
`references`, `settings`, `risks`, `attempts`), the picture, its
technical data, the reference picture, the viewer's still-picture
report where the host gives one, and the reference sheet.

## Steps
1. **Check it is the asked file.** Shape, size and format equal the
   `settings`. Done when the three match, or the asset fails `SHAPE`.
2. **Run the critical list first**, on the picture itself:
   no drawn words; count fingers and limbs; product against reference;
   dress and setting ([uae](../uae.md)); no refused element; no real
   person's likeness without consent. Done when each is `pass` or
   `fail` with a place in the frame. Any fail: go to step 6.
3. **Answer each `accept` row** pass, fail or held, with a one-line
   evidence note ([attempt checklist](../checklists/attempt-acceptance.md)).
   Done when no row is blank.
4. **Ask the still questions of the viewer** where the host gives it:
   `artefacts`, `product-true`, `words-on-screen-readable` and the
   three attention questions asked of the picture. Cite by question and
   sureness ([viewer](../frameworks/reading-the-viewer.md)).
5. **Set it beside the references** at the same moment (a product
   picture beside the leaders' product pictures). Say "at the level",
   "below" or "not judged". Done when one is written.
6. **Decide** ([severity](../frameworks/severity-and-the-budget.md)):
   accept; accept with a grade or layout point sent to its owner;
   refuse with one change; hold for an automated check. Count the attempt.
7. **Write the review** ([attempt template](../templates/review-attempt.md))
   and, for a refusal, the refusal
   ([refusal](write-a-refusal.md)).

## Decision points
- Accept a picture that is clean and plain over one that is vivid and
  wrong; never trade a critical fault for life.
- A picture that is used small (a thumbnail, a catalogue tile) is judged
  at the size it is used, but its faults are critical at any size.
- Attempt 2 of 2 refused: the next move is the plan's fall-back, not a
  third request.
- Pictures that will be composited (the real product put into the
  scene) are judged for light, space and perspective, not for the
  product, which is the client's file.

## Quality gate
[Attempt checklist](../checklists/attempt-acceptance.md), every item
with evidence or `not checked: <input>`.

## Output
An attempt review; the attempt count and verdict to the host's record
so the first-attempt share can be read.

## Failure modes
- Accepting because it is attractive.
- Refusing for a fault the layout will hide (a corner that type
  covers) when the plan's clean-space row says so; accept and note.
- Judging Arabic lettering yourself: it goes to the machine Arabic
  check and the reader panel.

## Effort
Five to ten minutes a picture; hero pictures longer.

## Traps

- Judging at full zoom a picture that ships as a thumbnail, then
  refusing for a fault that never shows; but a critical fault
  (drawn words, a wrong product) is critical at any size.
- Accepting a picture whose text is "nearly right": any drawn word
  fails the row.
- Spending attempt 2 on a refused picture whose cause is the plan,
  not the seed: return the plan.

## Choosing

- Clean and plain over vivid and wrong: pick clean; a critical fault
  is never traded for life.
- Product picture: judge against the reference file first, the
  references second; why: the product is the client's.
- Composited picture: judge light, space and perspective only.
- Hero picture on a campaign: add the side-by-side check
  ([beat the field](beat-the-field-side-by-side.md)); a catalogue tile
  does not need it.
- Attempt 2 refused: the plan's fall-back, not a third request.
