# Playbook: the concept loop, the choice, then motion

Verified: 2026-12-16

## Trigger

A site order reaches `website-concept`, then `website-concept-pictures`
(`LEDGER.md` 4kp, 4kq, 4ku, 4kz). The flow is in [website
order](../../industry-playbooks/website-order.md). You review, fit-check
and choose; the `generation-specialist` makes the pictures (its
playbook `website-pictures-from-concept.md`) and never signs them.
The owner and the client do not approve any of it. Spend and what the
public sees at launch still go to the owner.

## Inputs

The signed chain: `client-brief`, `research-dossier`, `marketing-strategy`,
`brand-guidelines`, `creative-direction`, `assessment-website`,
`website-brief`. No concept and no picture starts without it, ours
included. The concept writer reads, and cites in `website-concept`, the
`marketing-strategy`, the `creative-direction` and the
`product-screen-inventory`, and the sector file of the pack (for
software, [sector-technology](../frameworks/sector-technology.md)).

## Steps

1. **Fit before difference.** Each concept records its sector file and
   passes its checks (for software, the seven of sector-technology) and
   the business read's "reaction wanted". You sign fit per concept. A
   concept with no sector check, or a failed one, is refused. Beauty
   that hides the product has failed.
2. **The loop, before any picture.** The writer writes at least eight
   concepts. You review each: every point you raise is answered in the
   next version, done or refused with a reason; an unanswered point
   blocks the next step. Each concept is fixed or replaced and reviewed
   again until five are approved. A rejected concept stays in the record
   with its reason. Fewer than eight written, fewer than five approved or
   an approved concept with a point unanswered: no picture step runs.
3. **Distinct means a different idea, device and composition.** A
   medium or a world may repeat; making every concept use its own medium
   leaves room for one right answer. Never five outfits for one idea.
4. **The product stays.** For a software business at least three of the
   five show the real product: screens built from our own UI, or a
   faithful render, sample data labelled as example. The picture model
   makes the world around the screens; the screen is placed by an edit or
   in code, never invented by the model. A concept that drops the product
   for a metaphor needs a reason in the record.
5. **Cheap sketches first.** The `generation-specialist` makes five 1K
   drafts at low thinking (about USD 0.03 each in the model's list
   price, 0.17 for the five), and you judge each for fit and premium
   potential. Only a draft that is fit and premium gets a 2K picture
   (about USD 0.05 each). A client sees previews, never the originals.
6. **Rank and choose.** Send the pictures and the references to Gemini 4
   Carbon (`tools/gemini-review.mjs`, kit `picture`) and file the answer
   as it is: `premium` or `not premium` each, rank from 1, each once. A
   `not premium` picture never wins. If none is premium nothing is
   chosen: the look is retired, not polished (`LEDGER.md` 4ks); words,
   logic and legal text carry over, and the loop starts again.
7. **Approve the set, then the motion.** After `website-visuals` (the
   picture plan and layers, made by edits on the chosen picture),
   `website-motion` shows each animation concept as a short preview. The
   `quality-reviewer` and the `cro-specialist` check them; you approve
   one; the `web-developer` applies it in a build round.

## Failure modes

- Five pretty, empty metaphors. Detect: no concept shows the product and
  none cites the strategy, the direction or the screen inventory.
- Judged for difference, not for fit, before money is spent.
- A review point raised and not answered in the next version.
- Five outfits for one idea. Detect: two rows share a device or a
  composition.
- Judging against taste, not the references. Detect: the ranking names
  no reference.
- Showing the owner or the client the five to choose. Detect: a
  `clientApproval` on the document; the contract refuses it.
- Signing a picture step you made. Detect: the producer signs; the flow
  refuses it.
