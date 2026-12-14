# Playbook: plan a month's pieces of one kind in one run

Verified: 2026-12-14

## Trigger

A new social-media client's 20-piece `content-calendar` and the
`production-plan` of each piece are signed, before the quote. You plan
every piece of one kind (the carousels, the motion-graphics reels or
the generated-footage reels) in one run, not one piece per run. The
16 and 12-piece packages are lists of the same piece ids: they get no
plan of their own. Output: one `generation-plan` per piece, each with
the final prompt of every asset, ready for the day the client accepts.

Nothing is generated and no paid request is submitted in this run.
The gate is the client's approval on `agency-recommendation`; until it
is signed off with that approval, the host refuses a paid call.

## Inputs

The signed calendar rows of the kind, each `production-plan`, the
`creative-brief`, `creative-direction`, `brand-guidelines`,
`arabic-brand-sheet`, the client's study and the stored top five of
its category (`org/category-rivals.json`), and the money reserved per
piece. You, like the managing director, run the strongest model: the
final prompt is the one place a weak line costs a paid attempt.

## Steps

1. Read all the rows of the kind together. List what repeats: one
   character, one place, one product, one look, one voice. Done when
   each shared thing is named once with the pieces that use it.
2. Plan the anchors first, once: the reference stills, the character
   or place held across clips ([consistency](
   ai-characters-across-shots.md)), the series look. Done when each
   anchor is an asset with an empty `after`, and no piece makes its
   own copy of it.
3. Write each piece's plan with
   [the generation plan steps](write-the-generation-plan.md): model
   and why, the final prompt data, references, settings, `after`,
   accept rows, `risks`, estimate. Done when every piece in the kind
   has a plan and every asset has a prompt that could be pasted
   as it stands.
4. Mark each piece with the packages that hold it (20 only, 16 and
   20, or all three), as the calendar does. Done when the costing
   analyst can total any one package from the lines.
5. Check the set as a set: the pieces differ from each other as the
   series says, no two share a hook, and the language rotation
   follows the calendar. Done when the set was read side by side.
6. Hand the lines to the costing analyst for the `cost-model` and
   send each plan to the quality-reviewer, the one reviewer, with the
   Creative Director signing. Done when each plan is signed.
7. After the client accepts, press generate from the signed plans.
   Do not rewrite a prompt then; a change is a new plan version and
   goes back through the same reviewer and signer.

## Decision points

- A piece needs a face or voice of a real person: written consent on
  file first, or the piece is planned without it.
- The reserve does not cover a piece: say which and what cut brings
  it inside; never plan over.
- A kind has no pieces in the smaller packages: plan it once for the
  20 and mark it.

## Failure modes

- One run per piece, so the same character is described five ways.
- A prompt that says "as in piece 3".
- A plan that submits a request before the acceptance.
- A plan for the 16 and the 12 that repeats the 20.

## Effort

One run per kind: three runs plan a month.

## Choosing

- One run per kind of piece (carousel, motion-graphics reel, footage
  reel): shared anchors are made once.
- A piece with no kin in its kind: plan it alone, in the same run.
Near alternative: one run per piece; not allowed, since the same
character would be described afresh each time.
