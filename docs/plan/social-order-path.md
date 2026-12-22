# The social content order, step by step

The one-at-a-time order (4wr) of four named pieces. Code:
`packages/worker-service/src/social-order*.ts` (the job),
`tools/lib/social-order-seams.mjs` (the makers), `social-order-wiring.mjs`
(what joins them on a host).

Each step: maker / reviewer; document; spend; where it can stop.

1. **Order opened**: code (`openSocialOrder`) / none; facts record; none;
   no order.
2. **Brief confirmed**: owner / none; the signed `client-brief.json`; none;
   intake wait.
3. **Paid**: a verified payment event only / none; payment record; none;
   payment wait.
4. **Piece written**: copywriter loop / loop review (Opus); brief and pool;
   model calls; review hold (4ts).
5. **Script** (videos): the writer / owner; script in the record; none;
   waits for the owner.
6. **Picture**: Nano Banana 3 / plan gate; plan call; USD a picture; cap or
   gate.
7. **Design and slides**: code templates / layout faults; design spec;
   none; text spill.
8. **Motion video**: studio, local / film facts; motion ask; none (a local
   render); studio refusal.
9. **Cinematic film**: voice and video models / film measures; film ask;
   USD a second; cap or measures.
10. **Senior check**: creative director / none; piece and film facts; model
    calls; judging hold (4oj).
11. **Shown**: code / owner; preview link; none; waits for the owner.
12. **Change**: copywriter / step 10 again; the comment; model and media;
    two rounds.
13. **Delivery**: code (zip) / none; approved pieces; none; zip fault.

Rules of the order: the next piece is made only once the last one is
approved or commented; silence approves nothing and no step waits on a
clock; publishing is off (the order ends at step 13).
