# The social content order, step by step

The one-at-a-time order (4wr) of four named pieces. Code:
`packages/worker-service/src/social-order*.ts` (the job),
`tools/lib/social-order-seams.mjs` (the makers), `social-order-wiring.mjs`
(what joins them on a host).

| # | Step | Who makes | Who reviews | Document | Spends | Can stop at |
|---|---|---|---|---|---|---|
| 1 | Order opened | code (`openSocialOrder`) | none | facts record | none | no order |
| 2 | Brief confirmed | owner | none | signed `client-brief.json` | none | intake wait |
| 3 | Paid | verified event only | none | payment record | none | payment wait |
| 4 | Piece written | copywriter (loop) | loop review (Opus) | brief, pool | model | review hold 4ts |
| 5 | Script (videos) | the writer | owner | script in the record | none | waits for owner |
| 6 | Picture | Nano Banana 3 | plan gate | plan call | USD a picture | cap, gate |
| 7 | Design, slides | code (templates) | layout faults | design spec | none | spill |
| 8 | Motion video | studio, local | film facts | motion ask | none (render) | studio refusal |
| 9 | Cinematic film | voice, video model | film measures | film ask | USD a second | cap, measures |
| 10 | Senior check | creative director | none | piece, film facts | model | judging hold 4oj |
| 11 | Shown | code | owner | preview link | none | waits for owner |
| 12 | Change | copywriter | step 10 again | the comment | model, media | two rounds |
| 13 | Delivery | code (zip) | none | approved pieces | none | zip fault |

Rules of the order: the next piece is made only once the last one is
approved or commented; silence approves nothing and no step waits on a
clock; publishing is off (the order ends at step 13).

## Where it gives a generic result (from the code)

Each row is the state found on 2026-12-22 and what this unit does.

| Fault | Evidence | State |
|---|---|---|
| Writer sees 4 brief strings | `briefOfBook` | open |
| Same passages for all forms | door query is the writer's rules | open |
| No film guide for a film | `RULES`, rules segment | fix in unit |
| Carousel is one picture | `asPiece`, `finishPost` | fix in unit |
| Video made with no script | `whole` in `nextSeam` | fix in unit |
| No shared idea across pieces | one call a piece, comments only | fix in unit |
| Arabic gate not called | no call in the seams | open |
| 4 template sectors only | `social-templates/types.ts` | open |

Passages: the knowledge door retrieves by the call's words. The writer's
words are mostly its fixed rules, so a post, a carousel, a motion piece
and a cinematic film get the same eleven passages (checked by assembling
the four calls with `assemble`, no model call).
