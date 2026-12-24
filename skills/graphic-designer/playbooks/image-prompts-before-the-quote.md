# Playbook: the final image prompts, before the quote

Verified: 2026-12-14

## Trigger

A new social-media client's 24-piece `content-calendar` is signed and
its pictures and carousels are to be planned before the quote. You
write the final prompt of every generated image, a month's pieces of
one kind (all the carousels, all the pictures) in one run. Nothing is
generated now: the client's approval of `agency-recommendation` is
the only gate, and after it the agency presses generate. The 16-piece
package is a list of the same piece ids; it gets no prompts of its own.

## Inputs

The calendar rows of the kind, `creative-direction`,
`creative-brief`, `brand-guidelines`, the final `copy-deliverable`
for each piece, `arabic-brand-sheet`, the client's real product
photographs, and the stored top five of the client's category
(`org/category-rivals.json`) for the bar each piece must beat.

## Steps

1. Read all the rows of the kind together and name the one idea
   ([make first, then filter](../frameworks/make-then-filter.md)) and
   the look the set shares. Done when the set has one sentence, one
   palette and one type rule, each as data.
2. Decide for each image whether it is shot, composited or generated
   ([AI images](ai-images.md), step 1). A real product is a reference
   or a composite, never invented. Done when each image has its
   route and the real photograph it needs from the client.
3. Write the final prompt as a spec for each generated image:
   subject, setting, composition with a quiet area for the type,
   light, palette in words and hex, references with roles, negatives,
   size, and the seed rule. No lettering and no Arabic text in the
   prompt: the layout lays the words on. Done when the prompt could be
   pasted into the model as it stands.
4. Keep the set one set: the same recipe across the pieces of a
   series, the variation in the one thing the series varies. Done
   when two prompts of a series differ only there.
5. Mark each piece with the packages that hold it (package 2 only,
   or both) and give the generation specialist the prompts
   for the plan and the cost lines. Done when every image is in a
   plan row.
6. Send to the Creative Director, the one signer. Done when signed.
7. After the client accepts, the prompts are run as written; a change
   is a new version through the same signer.

## Decision points

- The client has no usable photograph of the product: say so in the
  plan, and ask for it through the account-manager at acceptance.
- A person appears: a real person needs written consent; a generated
  person is never shown as a customer, doctor or staff member.
- The prompt cannot pass the brand rules: send it back to the
  Creative Director, not out.

## Failure modes

- A prompt written afresh for each piece, so the set drifts.
- Lettering requested from the model.
- A prompt that depends on a later piece's output.

## Effort

One run for a kind of piece.

## Choosing

- Generate: a background, texture or concept the client cannot supply.
- Composite from the client's own photograph: any real product,
  person or place.
Near alternative: leave the prompts to the generation day; not
allowed, since the quote is priced from them.
