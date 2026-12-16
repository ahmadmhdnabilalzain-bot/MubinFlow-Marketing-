# Playbook: five concepts, five pictures, one choice, then motion

Verified: 2026-12-16

## Trigger

A site order reaches `website-concept-pictures`, after `website-concept`
and `brand-guidelines` are signed off (`LEDGER.md` 4kp, 4kq, 4ku). The
flow is in [website order](../../industry-playbooks/website-order.md).
You choose; the owner and the client do not approve any step of this
playbook. Spend and what the public sees at launch still go to the owner.

## Inputs

The `website-concept`, the `brand-guidelines`, the business read, the
owner's or the client's references (pictures they like, in the order
file), the `generation-plan` for the paid calls.

## Steps

1. **Write five concepts for the landing page**, not for the whole site.
   Each has a central idea, a device and a world. No two share any of
   the three: a variation of one concept is not a second concept.
   Done when you can say, for each pair, what differs in all three.
2. **Turn each concept into a picture prompt** and give it to the
   `generation-specialist`, who reviews every prompt before a paid
   call. One picture per concept, made directly by the picture model.
   Blender only where a real object must keep its exact shape (the
   client's own packshot); a grey clay layout is never copied into the
   picture model. Words a visitor reads or clicks are live text in code,
   so they are never asked of the picture; any other word in it is
   checked for spelling.
3. **Rank the five against the references.** Send the pictures and the
   references to Gemini 4 Carbon (`tools/gemini-review.mjs`, kit
   `picture`) and file the answer as it is. The bar is two words per
   concept: `premium` or `not premium`. A `not premium` concept never
   wins, whatever else it passes. Rank 1 to 5, each once.
4. **Choose one.** The winner is rank 1 and `premium`. If no concept is
   `premium`, nothing is chosen: the five are retired, not polished,
   and five new concepts start from step 1 (`LEDGER.md` 4ks). Words,
   logic and legal text carry over; the look does not.
5. **Approve the set, then the motion.** After `website-visuals` (the
   picture plan and the layers, made by edits on the chosen picture),
   `website-motion` shows each animation concept as a short preview.
   The `quality-reviewer` and the `cro-specialist` check them; you
   approve one; the `web-developer` applies it in a build round.

## Failure modes

- Five outfits for one idea. Detect: two rows share a device or a world.
- Judging against taste, not the references. Detect: the ranking names
  no reference.
- A "premium" given to a picture that only passes the checks. Detect:
  the note does not say what the references show that this lacks.
- Showing the owner or the client the five to choose. Detect: a
  `clientApproval` on the document; the contract refuses it.
- Polishing a rejected look. Detect: the same concept returns with a
  new prompt and no new idea.
