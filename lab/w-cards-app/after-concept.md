# A client order after the signed concept

**Read from the code, not run.** The walk with stand-in seats and the holds
lifted in a test host was refused by the session's auto mode
("undermining oversight"), so it was not run or rebuilt another way. No
PostgreSQL walk exists for anything past the concept sign-off. The only
live evidence is that the order waits at that sign-off
(`run/sign-off-held.json`).

## Step by step

| Step | Starts | Then waits for |
|---|---|---|
| website-concept | by itself after the pick | the owner's judging |
| | | hold (4oj, 4ok) |
| website-concept-pictures | by itself, by code | nothing: filed signed |
| website-visuals | by itself | nobody signs it: held |
| | | at `ready-to-judge` |
| website-design | never, on a client order | visuals being signed |
| four website documents | never, as they are made | the design step |
| | only before design | |
| client's one approval | never reached | the documents |
| website-build | never reached | all of the above |

## Why it stops at the visuals

- `runBound` (`tools/lib/website-steps.mjs`) files a `make` record, then
  calls `passThrough`, which signs only an owner-judged order.
- `stateOf` (`tools/lib/website-state.mjs`) turns a made, unsigned picture
  step into `ready-to-judge`; the worker holds it and tells nobody.
- So lifting the concept sign-off hold alone would not carry a client
  order to the build. The pictures need a judge or a decision that client
  orders pass through too. That is a gate, not a lost hand-over.

## Differences from the expected order

The documents are not made between the concept and the visuals. The card
sequence runs concept, pictures, visuals, design, motion, build, and the
documents are a `PRE` of design and build
(`tools/lib/website-order-port.mjs`).

## Later waits, if the pictures were passed

- Motion: the client chooses it on the job page.
- Documents: written by seats; a held review (4ua) waits for a lift.
- Approval: the client approves on `/client/documents`. A `not-connected`
  wait is retried by the worker, so no person has to restart it.

## Faults seen, not fixed

- While documents wait for the client's approval, neither the worker nor
  the scheduler sends the client a message; the step was announced as
  "working". A fix needs new Arabic wording, which waits for the Arabic
  gate.
- No missing hand-over between steps was found in the worker or host, so
  no code changed.
