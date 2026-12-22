# One concept through sign-off and build (card path, 4yg)

One path for every card order, command line and app alike.

## The path

cards -> card pictures -> **pick on the card** -> concept (one) ->
concept pictures -> visuals -> design -> motion -> build -> approve.

- The pick is `order.ownerPick.card`. `pickedIdOf` is the one reader
  (`tools/lib/concept-set.mjs`); an app order filed earlier with only
  `picks` is read as the older form. It is never asked again, and no
  other concept is written or built.
- Both paths store it through one seam (`takeCardPick`), which keeps
  every card shown with the pick (4nz). The live order's pick predates
  this: its five shown cards are not yet in `order.shown` (open).
- The pictures step stays; code fills it at USD 0
  (`card-concept-pictures.mjs`): the card's concept, the preview picture
  the client saw (path and fingerprint) and the pick's fixes. No review,
  ranking or hero judgement is written, because none was held.
- The contract has that second form of `website-concept-pictures`
  (`cardPick.picture`); a document of five is as strict as before.
- Council and concept preview do not apply. A five-concept order keeps
  the old path.
- The card preview never goes on the built site (`copyHero` takes a
  picture file only).

## Faults an app order would have met, found by rehearsing it

| Fault | Fixed in |
|---|---|
| writer told "the header menu is exactly: ," | `concept-expand.mjs` |
| client job told to file an own-site review | `make-concept.mjs` |
| refused: no business read (cards write none) | `step-gates.mjs` |
| refused: no bench of five, for one concept | `concept-set.mjs` |

## `statement`

Fixed to S1 on the card path. The breadth count, the fingerprint and the
council gates read it; the makers' concept text does not. It changes
nothing in the design.

## Proof (lab/w-cards-4/rehearsal.txt)

Stand-ins only, USD 0: a command-line card order (copy of the real one),
an app card order, a five-concept order and a logo-only journey.

Not proved: `step` sign-offs (held by 4oj; the flow's gate and filing
functions ran instead); website copy (no make step on any path); the
Arabic editor (stand-in gate); the owner's approval of the built page.

## What an app order still has to be given

- The Arabic trade name (`order.names.ar`): `make` refuses without it,
  and the app's order opening sets none.
- The made-up app order also needed an intake file and brand origins.
- `screensDir` and `brandDir` for the build. The real order names
  neither.
- A signed business read. Only the concept skips it, and no card step
  makes one, so an app card order stops at `website-visuals` (open).
