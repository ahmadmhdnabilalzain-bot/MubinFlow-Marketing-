# Shot recipes: pick one by job

Verified: 2026-12-16

Read when a shot has a job to do (open on a product, reveal a price,
show a list, close on the logo) and you would otherwise improvise its
moves. A recipe is a worked answer: frames at 30 fps, the moves in
order, the join in and out, one sound cue, what it must not be used
for, and its right-to-left form. Idea source: the shot-recipe idea of
two open repositories [S17819]; every recipe here is written for
this studio, from its own components.

## Pick by job

1. Say the job in one sentence: what the viewer has at the end.
2. Find the job in the table; take the first recipe whose "not for"
   line does not describe your shot.
3. Copy its frames into the specification row by row
   ([motion-specification.md](motion-specification.md)).
4. Change a number only for a reason from this client; log it.

- Hook (the first 1 to 2 seconds): H1 line rise, H2 word cascade, H3
  phrase stack, H4 key word mark. [File](recipes-hook-product.md).
- Product (a thing sold, shown): P1 slow push, P2 parallax lift, P3
  focus pull, P4 callout pin, P5 mask reveal. Same file.
- Proof (a true figure, a person, a spoken claim): R1 figure roll, R2
  bar rise, R3 name strap, R4 caption pill.
  [File](recipes-proof-list-offer.md).
- List (several facts): L1 list reveal, L2 tile grid, L3 line fade.
  Same file.
- Price or offer: O1 offer badge, O2 price count, O3 price shine.
  Same file.
- Transition: T1 dissolve, T2 whip push, T3 cover slide, T4 zoom
  through, T5 shape match, T6 flash leak.
  [File](recipes-transition-end-arabic.md).
- End card: E1 close card, E2 mark settle, E3 quiet hold. Same file.
- Arabic type: A1 bilingual line, A2 Arabic line rise, A3 Arabic
  price, A4 Arabic list. Same file.

## Studio pieces and drawn recipes

Ten recipes are studio pieces in the family `recipes`: H1
`recipe-hook-rise`, H2 `recipe-hook-cascade`, H4 `recipe-key-word`,
R1 `recipe-proof-figure`, R3 `recipe-name-strap`, L1
`recipe-list-reveal`, O1 `recipe-offer-badge`, O2
`recipe-price-count`, E1 `recipe-close-card`, A1
`recipe-bilingual-line`. Each renders in English and Arabic and passes
the studio's rendered checks (safe zone, contrast of 4.5, same frame
twice identical). The others are written from the studio's own kinds
(named in each recipe) and are not yet a single piece: compose them
from those kinds, then check the render
([measuring-a-render.md](measuring-a-render.md)).

## Rules every recipe shares

- Frames are at 30 fps. A move is 90 per cent done in about 60 per
  cent of its frames: say perceived length, not nominal
  ([easing-and-springs.md](easing-and-springs.md)).
- Curves are named from that file. One recipe uses one curve family;
  weight is shown by duration.
- Type is at rest before its reading time starts
  ([kinetic-type.md](kinetic-type.md)); the recipe's "rest" frame is
  that frame.
- Join rule, in: the first frame of a recipe is its poster frame or a
  clean ground, never half a move. Out: a six-frame fade on the
  recipe's own layers, or the join the next recipe names.
- Sound cues are the kit's own names: `whoosh`, `tick`, `rise`, `hit`,
  `bed`. A cue lands on the frame its picture event peaks
  (the studio's sound kit). No cue is
  also a choice: write "none" and why.
- One recipe per beat. Two recipes in one frame halve each other
  ([motion-judgement.md](motion-judgement.md)).
- Refuse, do not fall back: a recipe whose "not for" line describes
  the shot is not used on it, and nothing quieter is silently put
  in its place. Choose another recipe or say none fits.

## Right to left

Every recipe has a right-to-left line. It mirrors direction of travel
and order of entry, keeps letters joined, never tracks or splits a
word, and keeps digits and clocks as they are
([method-arabic-and-gulf.md](method-arabic-and-gulf.md)). Stills of
the final frame in both languages are the minimum check; the Arabic
itself is checked by the Arabic gate, never by eye alone.

## Failure modes

- A recipe copied with its numbers but without its job: a hook
  recipe used on a body line.
- Two moves of equal strength in one beat because two recipes were
  stacked.
- A sound cue placed on the frame the move starts, not where it
  peaks.
- Arabic made by mirroring the Latin picture instead of reading the
  right-to-left line of the recipe.
