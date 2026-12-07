# Playbook: references and consistency

Verified: 2026-12-06

## Trigger

A real product must stay true, a character must be the same in several
shots, or a campaign needs one style across assets.

## Inputs

The client's own pictures (the product from several sides), the accepted
anchor assets, `brand-guidelines`, the `production-plan`. Roles:
[reference roles](../frameworks/reference-roles.md). The existing rule that
a wrong shape, label or colour is a failed attempt, however good the rest:
product fidelity in [media-generation](../../media-generation/SKILL.md).

## Steps

1. Build the anchor set before any shot. For a product: 2 to 4 pictures
   from different sides on a plain ground, even light, at least 1,500 px on
   the long side [judgment]. For a character: one front still and one
   three-quarter still, accepted. For a style: 3 to 6 accepted pictures.
   Done when the set is listed as assets with ids.
2. Make the anchor an asset of the plan, not a loose file: identity and look
   are held by anchor assets and references, not by a number; Higgsfield
   offers no seed on most models [S23]. Done when each later asset names
   the anchor in `references` and `after`.
3. Give every reference its role and its exclusions (see the roles file).
   Done when no reference is attached without a line in the prompt.
4. Freeze the constants of a series in one block of the prompt: the
   character's dress, the product's description, the light, the lens.
   Repeat the block word for word in every asset of the series; change
   only the variable. Done when two assets differ in nothing but the
   named variable.
5. Choose the reference route by shot:
   - The product is still: hold the real photograph, or image to video from
     it [S11].
   - The product moves (is poured, held, opened): reference to video, with
     the views as separate images and a line that there is only one [S7].
   - The product's label must read: composite it after ([composite or
     generate](composite-or-generate.md)).
6. Check each accepted asset against the anchor before the next is made
   (shape, colour, label, face, dress). Done when the reviewer's accept row
   names the anchor and passes.
7. Cap the reference load: 1 to 8 subjects in images and 5 to 10 seconds of
   subject video are the stable range; beyond it stability falls [S7].

## Decision points

- Drift appears at the third shot: the anchor is the cause, not the
  prompt. Re-anchor from the last accepted still instead of extending the
  extension; extend once or twice, then start afresh from an accepted
  frame [S23].
- A series where each picture is edited from the last: small changes
  (a prop, a colour) may chain; a new room or pose is edited from the
  anchor, not from the previous picture, because each pass can shift
  colour and softness and the shifts add up [S23][judgment]. Audit each
  edit at full zoom before the next one starts.
- Two models in one piece (a still from one, motion from another): the
  still is the anchor; test that the second model keeps the product.
- The client supplies one low-quality picture: ask for more pictures (the
  piece is held) rather than invent the sides [judgment]. Ask for the
  original files sent as documents, since a chat app's photo send
  compresses them, or the packaging artwork file from their printer. Do
  not enlarge a small picture to reach 1,500 px: enlarging adds no label
  detail [judgment]. While it is held, the plate (the scene with an empty
  place for the product) can proceed.
- A character whose likeness is a real person's: consent first, and a
  trained character (Soul ID) is a likeness [S23]; see [people and
  consent](people-and-consent.md).

## Quality gate

Anchor assets accepted; every reference has a role; the series block is
identical across assets; each asset's accept row names its anchor.

## Output

`references` and `after` fields of each asset; the anchor assets as rows.

## Failure modes

- Describing the product again in words: the words and the picture disagree
  and the model averages them. Reference it; describe only the setting.
- A reference with a background that comes back into the picture: say not
  to use it [S7].
- Different lens, light or time of day between shots of one scene.
- A collage of views as one reference [S7].

## Effort

An hour to build an anchor set; ten minutes a shot afterwards.
