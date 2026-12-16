# U02 proofs: each fault, then the failing test

## 4y: a standing release may waive a video deliverable
Fault planted in `org/lifecycle/production.json`. Result: FAILS
- not ok 1 - 4y: a video deliverable always needs the client, no standing waiver

## 4ib: the launch has no client approval
Fault planted in `org/lifecycle/execution.json`. Result: FAILS
- not ok 3 - 4ib: the launch needs the build, the check, the usage report, and the client approval by a person

## 4kp/4kq: motion no longer needs the picture set
Fault planted in `org/lifecycle/production.json`. Result: FAILS
- not ok 4 - 4kp: concept, then prompt and picture, then the set, then motion, then the build
- not ok 7 - 4kq: animation concepts come after the pictures and the creative director approves them, not the owner or the client
- not ok 9 - 4kp: the page is designed around the approved pictures, by the creative director's sign-off, the client has none

## 4kp/4jq/4jr: the set can start without the mock-ups
Fault planted in `org/lifecycle/production.json`. Result: FAILS
- not ok 4 - 4kp: concept, then prompt and picture, then the set, then motion, then the build
- not ok 8 - 4jq, 4jr: the picture mock-ups are made, and the client picks one, before the build

## 4kq: the client, not the creative director, is the approver of motion
Fault planted in `org/lifecycle/production.json`. Result: FAILS
- not ok 7 - 4kq: animation concepts come after the pictures and the creative director approves them, not the owner or the client

## 4kq: the build can start before the animation is approved
Fault planted in `org/lifecycle/execution.json`. Result: FAILS
- not ok 4 - 4kp: concept, then prompt and picture, then the set, then motion, then the build
- not ok 7 - 4kq: animation concepts come after the pictures and the creative director approves them, not the owner or the client
- not ok 9 - 4kp: the page is designed around the approved pictures, by the creative director's sign-off, the client has none

## 4kp: motion can start without the page design
Fault planted in `org/lifecycle/production.json`. Result: FAILS
- not ok 4 - 4kp: concept, then prompt and picture, then the set, then motion, then the build
- not ok 7 - 4kq: animation concepts come after the pictures and the creative director approves them, not the owner or the client
- not ok 9 - 4kp: the page is designed around the approved pictures, by the creative director's sign-off, the client has none

## 4kp: the page design can start before the pictures are signed
Fault planted in `org/lifecycle/production.json`. Result: FAILS
- not ok 4 - 4kp: concept, then prompt and picture, then the set, then motion, then the build
- not ok 7 - 4kq: animation concepts come after the pictures and the creative director approves them, not the owner or the client
- not ok 9 - 4kp: the page is designed around the approved pictures, by the creative director's sign-off, the client has none

## 4kp: the client approves the page design
Fault planted in `org/lifecycle/production.json`. Result: FAILS
- not ok 9 - 4kp: the page is designed around the approved pictures, by the creative director's sign-off, the client has none

## 4jq: the build can start without the client-approved brief
Fault planted in `org/lifecycle/execution.json`. Result: FAILS
- not ok 10 - 4jq: the build needs the website brief the client approved

## 4jq: the build needs the brief but not its client approval
Fault planted in `org/lifecycle/execution.json`. Result: FAILS
- not ok 10 - 4jq: the build needs the website brief the client approved

## 4kq: motion signed off by the web developer
Fault planted in `org/artifacts.json`. Result: FAILS
- not ok 7 - 4kq: animation concepts come after the pictures and the creative director approves them, not the owner or the client

## 4jq note
The proposal is agency-only, and marketingCanStart skips needs on a service
out of scope, so the approved brief (client scope) is the gate instead.
Engine proof: packages/engine/tests/marketing/gates-website-build.test.ts.

## 4he: held, graded open
The proposal prerequisites were tried and reverted. Adding research-dossier
or cost-model as needs of proposal makes this cycle: client-brief (needsWhen
proposal, came-by-proposal) > proposal > research-dossier > client-brief.
The engine's assumed-path test also failed (client-brief carried the
strategy fields). Left as found, on the lead's ruling.

## Faults removed
Result: ALL PASS

## 4jq (engine): the lifecycle row loses clientApproved on the brief
Fault planted in the generated contract row. Result:
-      × is refused when the client has not approved the brief 8ms
- ⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
-       Tests  1 failed | 2 passed (3)

## 4kp (flow tool): website-design dropped from PICTURE_STEPS
Fault planted in tools/lib/step-loop.mjs. Result:
- not ok 17 - no approval by anyone but the creative director
- not ok 20 - a sign-off by the producer of the same artifact is refused

Both faults removed; suites pass again.
