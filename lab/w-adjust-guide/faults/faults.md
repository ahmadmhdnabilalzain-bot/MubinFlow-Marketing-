# Planted faults (w-adjust-guide)

Each fault is put in the source alone; the named test file is run; the fault is then removed.

## A1 a change is asked with no build

file: packages/marketing/src/marketing/services/job-adjust.ts
result with the fault: 1 failed | 28 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > what the chat refuses > no build: refused, and nothing is recorded

## A2 a change is asked after the client approved

file: packages/marketing/src/marketing/services/job-adjust.ts
result with the fault: 1 failed | 28 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > what the chat refuses > approved already: refused in the chat and in the form

## A3 a second free round is allowed

file: packages/marketing/src/marketing/services/job-adjust.ts
result with the fault: 1 failed | 28 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > what the chat refuses > the free round used: the form refuses, the chat routes to a change order

## B1 three free rounds, not one

file: packages/marketing/src/marketing/services/job-adjust.ts
result with the fault: 1 failed | 28 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > what the chat refuses > there is one free round by default (4ea)

## B2 vague feedback starts a round

file: packages/marketing/src/marketing/services/adjust-chat.ts
result with the fault: 3 failed | 26 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > what the chat refuses > vague feedback is refused: the agent must ask the client
- tests/marketing/adjust-chat.test.ts > what the chat refuses > a point that names no delivered item is vague
- tests/marketing/adjust-chat.test.ts > what the chat refuses > a request with no points is refused

## B3 a rework is taken as a revision

file: packages/marketing/src/marketing/services/adjust-chat.ts
result with the fault: 3 failed | 26 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > what the chat refuses > the free round used: the form refuses, the chat routes to a change order
- tests/marketing/adjust-chat.test.ts > what the chat refuses > a full rework is routed to a change order, not a round
- tests/marketing/adjust-chat.test.ts > the rounds an order includes > the order's own rounds are the limit

## B4 an unpaid change order opens a round

file: packages/marketing/src/marketing/services/job-change-order.ts
result with the fault: 3 failed | 26 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > a change order opens a round only once it is paid (4ea) > unquoted and unpaid: no round opens
- tests/marketing/adjust-chat.test.ts > a change order opens a round only once it is paid (4ea) > quoted but unpaid: no round opens
- tests/marketing/adjust-chat.test.ts > a change order opens a round only once it is paid (4ea) > paid at the quote: the round opens once, with its make step

## B5 an order that is not paid pays a change order

file: packages/marketing/src/marketing/services/job-change-order.ts
result with the fault: 1 failed | 28 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > a change order opens a round only once it is paid (4ea) > an order not paid, or at another price, does not pay it

## B6 an order at another price pays it

file: packages/marketing/src/marketing/services/job-change-order.ts
result with the fault: 1 failed | 28 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > a change order opens a round only once it is paid (4ea) > an order not paid, or at another price, does not pay it

## B7 a paid round uses up the free one

file: packages/marketing/src/marketing/services/job-adjust.ts
result with the fault: 1 failed | 28 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > a change order opens a round only once it is paid (4ea) > a paid round does not use up the free one

## A4 a confirmation with nothing said back is taken

file: packages/marketing/src/marketing/services/adjust-chat.ts
result with the fault: 2 failed | 27 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > what the chat refuses > a confirmation with nothing said back is refused and held
- tests/marketing/adjust-chat.test.ts > what the chat refuses > a withdrawn request cannot be confirmed later

## A5 two requests in one confirmed message

file: packages/marketing/src/marketing/services/adjust-chat.ts
result with the fault: 1 failed | 28 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > what the chat refuses > one request for each confirmed message

## A6 the request is not said back word for word

file: packages/marketing/src/marketing/services/adjust-chat.ts
result with the fault: 1 failed | 28 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > what the chat refuses > the request must be said back to the client word for word

## A7 the request is recorded when said back, not when confirmed

file: packages/marketing/src/marketing/services/adjust-chat.ts
result with the fault: 8 failed | 21 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > chat text to a confirmed request, to the review step > runs the whole chain, and the round is done only after review
- tests/marketing/adjust-chat.test.ts > what the chat refuses > unconfirmed: a request said back is not recorded
- tests/marketing/adjust-chat.test.ts > what the chat refuses > one request for each confirmed message
- tests/marketing/adjust-chat.test.ts > what the chat refuses > a confirmed request is recorded once: the next yes finds nothing
- tests/marketing/adjust-chat.test.ts > what the chat refuses > a withdrawn request cannot be confirmed later
- tests/marketing/adjust-chat.test.ts > what the chat refuses > the free round used: the form refuses, the chat routes to a change order
- tests/marketing/adjust-chat.test.ts > what the chat refuses > a full rework is routed to a change order, not a round
- tests/marketing/adjust-chat.test.ts > the rounds an order includes > the order's own rounds are the limit

## A8 the round is done without the reviewer's step

file: packages/marketing/src/marketing/services/job-adjust.ts
result with the fault: 4 failed | 25 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > chat text to a confirmed request, to the review step > runs the whole chain, and the round is done only after review
- tests/marketing/adjust-chat.test.ts > what the chat refuses > the free round used: the form refuses, the chat routes to a change order
- tests/marketing/adjust-chat.test.ts > a change order opens a round only once it is paid (4ea) > a paid round does not use up the free one
- tests/marketing/adjust-chat.test.ts > the rounds an order includes > the order's own rounds are the limit

## A9 a reviewer who asks for changes still closes the round

file: packages/marketing/src/marketing/services/job-adjust.ts
result with the fault: 1 failed | 28 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > chat text to a confirmed request, to the review step > a review that asks for changes leaves the round open

## C0 a zero or missing quote is accepted

file: packages/marketing/src/marketing/services/job-change-order.ts
result with the fault: 1 failed | 28 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > a change order opens a round only once it is paid (4ea) > a quote needs a price from the caller: none, zero, fractions refused

## C1 the order that paid for a job pays a change order

file: packages/marketing/src/marketing/services/job-change-order.ts
result with the fault: 1 failed | 28 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > a change order opens a round only once it is paid (4ea) > the order that paid for a job cannot pay a change order

## C2 any order of the right amount pays a change order

file: packages/marketing/src/marketing/services/job-change-order.ts
result with the fault: 1 failed | 28 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > a change order opens a round only once it is paid (4ea) > an order that does not name this change order cannot pay it

## C3 an order made before the quote pays it

file: packages/marketing/src/marketing/services/job-change-order.ts
result with the fault: 1 failed | 28 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > a change order opens a round only once it is paid (4ea) > an order made before the quote cannot pay it

## C4 a failed read of the change orders lets the payment through

file: packages/marketing/src/marketing/services/job-change-order.ts
result with the fault: 1 failed | 28 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > a change order opens a round only once it is paid (4ea) > a failed read refuses: the change orders, and the job's records

## C5 a failed read of the approvals lets a change be asked

file: packages/marketing/src/marketing/services/job-adjust.ts
result with the fault: 1 failed | 28 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > a change order opens a round only once it is paid (4ea) > a failed read refuses: the change orders, and the job's records

## C6 a failed read of the rounds lets a change be asked

file: packages/marketing/src/marketing/services/job-adjust.ts
result with the fault: 1 failed | 28 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > a change order opens a round only once it is paid (4ea) > a failed read refuses: the change orders, and the job's records

## W3 the order is made at another price than the quote

file: apps/web/src/server/job-change.ts
result with the fault: 3 failed | 11 passed (14)
CAUGHT by:
- tests/job-change.test.ts > a second change is a paid change order > the owner sets the price: it is quoted and its order is made
- tests/job-change.test.ts > a second change is a paid change order > pays through the checkout path (fake payment), then the round runs
- tests/job-change.test.ts > a second change is a paid change order > the same payment starts no second round

## W4 pay sends the client to another order

file: apps/web/src/server/job-change.ts
result with the fault: 2 failed | 12 passed (14)
CAUGHT by:
- tests/job-change.test.ts > a second change is a paid change order > pays through the checkout path (fake payment), then the round runs
- tests/job-change.test.ts > a second change is a paid change order > the same payment starts no second round

## W5 the route drops the payment link

file: apps/web/src/server/data/mine-job.ts
result with the fault: no tests
CAUGHT by:
- tests/job-change.test.ts [ tests/job-change.test.ts ]

## W6 the chat of the page takes a change before a build

file: packages/marketing/src/marketing/services/job-adjust.ts
result with the fault: 2 failed | 12 passed (14)
CAUGHT by:
- tests/job-change.test.ts > the adjustment chat on the job page > refuses before there is a build
- tests/job-change.test.ts > the adjustment chat on the job page > takes a request, says it back, records it on confirm

## P1 a client may set a change order's price

file: apps/web/src/server/data/change-orders.ts
result with the fault: 3 failed | 11 passed (14)
CAUGHT by:
- tests/job-change.test.ts > a second change is a paid change order > a client may not read the page or set a price
- tests/job-change.test.ts > a second change is a paid change order > a price must be AED with at most two decimals
- tests/job-change.test.ts > a second change is a paid change order > the owner sets the price: it is quoted and its order is made

## P2 an agent or the client sets the price

file: packages/marketing/src/marketing/services/job-change-order.ts
result with the fault: 1 failed | 28 passed (29)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > a change order opens a round only once it is paid (4ea) > only a person sets the price, once, before the quote

## P3 the quote uses a default when the owner set no price

file: apps/web/src/server/job-change.ts
result with the fault: 6 failed | 8 passed (14)
CAUGHT by:
- tests/job-change.test.ts > a second change is a paid change order > opens a change order, not a round, and waits for the owner's price
- tests/job-change.test.ts > a second change is a paid change order > with no owner price the quote refuses and the job waits
- tests/job-change.test.ts > a second change is a paid change order > the owner's page lists it as waiting for a price
- tests/job-change.test.ts > a second change is a paid change order > a price must be AED with at most two decimals
- tests/job-change.test.ts > a second change is a paid change order > the owner sets the price: it is quoted and its order is made
- tests/job-change.test.ts > a second change is a paid change order > a quoted price cannot be set again

## P4 a price with three decimals is accepted

file: apps/web/src/server/job-change.ts
result with the fault: 3 failed | 11 passed (14)
CAUGHT by:
- tests/job-change.test.ts > a second change is a paid change order > a price must be AED with at most two decimals
- tests/job-change.test.ts > a second change is a paid change order > the owner sets the price: it is quoted and its order is made
- tests/job-change.test.ts > a second change is a paid change order > a quoted price cannot be set again

## G1 no task opens when the guide is refused

file: packages/domain-connect/src/guide-task.ts
result with the fault: 12 failed | 3 passed (15)
CAUGHT by:
- tests/guide-build.test.ts > a refusal opens a guide task on the job > refuses 'guide needed', opens one task, and says so plainly
- tests/guide-build.test.ts > a refusal opens a guide task on the job > opens nothing for a provider that has a checked guide
- tests/guide-build.test.ts > nothing is invented > a step with no cited page is refused before the check
- tests/guide-build.test.ts > nothing is invented > a cited page the agent did not read is refused
- tests/guide-build.test.ts > nothing is invented > a guide the agent marks checked, or with no Arabic, is refused
- tests/guide-build.test.ts > nothing is invented > a step the checker gives no verdict on fails the round
- tests/guide-build.test.ts > only a checked guide is served > an unchecked draft is not served, kept or not
- tests/guide-build.test.ts > only a checked guide is served > a checked guide is kept and served, for the next client too
- tests/guide-build.test.ts > only a checked guide is served > its Arabic is served only after the Arabic gate
- tests/guide-build.test.ts > only a checked guide is served > a failed Arabic gate keeps the guide in English only
- tests/guide-build.test.ts > two rounds at most, then held for the operator > a failed check goes back to the drafter with its findings
- tests/guide-build.test.ts > two rounds at most, then held for the operator > two failed rounds hold the task, and a third is refused

## G2 a step with no cited page is accepted

file: packages/domain-connect/src/guide-check.ts
result with the fault: 1 failed | 14 passed (15)
CAUGHT by:
- tests/guide-build.test.ts > nothing is invented > a step with no cited page is refused before the check

## G3 a page the agent did not read may be cited

file: packages/domain-connect/src/guide-check.ts
result with the fault: 1 failed | 14 passed (15)
CAUGHT by:
- tests/guide-build.test.ts > nothing is invented > a cited page the agent did not read is refused

## G4 an unchecked guide is served

file: packages/domain-connect/src/guide.ts
result with the fault: 1 failed | 14 passed (15)
CAUGHT by:
- tests/guide-build.test.ts > only a checked guide is served > an unchecked draft is not served, kept or not

## G5 a step the checker is silent on counts as checked

file: packages/domain-connect/src/guide-build.ts
result with the fault: 1 failed | 14 passed (15)
CAUGHT by:
- tests/guide-build.test.ts > nothing is invented > a step the checker gives no verdict on fails the round

## G6 three rounds, not two

file: packages/domain-connect/src/guide-task.ts
result with the fault: 3 failed | 12 passed (15)
CAUGHT by:
- tests/guide-build.test.ts > nothing is invented > a step with no cited page is refused before the check
- tests/guide-build.test.ts > only a checked guide is served > an unchecked draft is not served, kept or not
- tests/guide-build.test.ts > two rounds at most, then held for the operator > two failed rounds hold the task, and a third is refused

## G7 a guide the agent marks checked is accepted

file: packages/domain-connect/src/guide-check.ts
result with the fault: 1 failed | 14 passed (15)
CAUGHT by:
- tests/guide-build.test.ts > nothing is invented > a guide the agent marks checked, or with no Arabic, is refused

## G8 the Arabic is served before the Arabic gate

file: packages/domain-connect/src/guide.ts
result with the fault: 2 failed | 13 passed (15)
CAUGHT by:
- tests/guide-build.test.ts > only a checked guide is served > its Arabic is served only after the Arabic gate
- tests/guide-build.test.ts > only a checked guide is served > a failed Arabic gate keeps the guide in English only

## G9 an unchecked task's draft is kept for the next client

file: packages/domain-connect/src/guide-task.ts
result with the fault: 1 failed | 14 passed (15)
CAUGHT by:
- tests/guide-build.test.ts > only a checked guide is served > a record that is not checked is not kept for the next client

## Without any fault: packages/marketing/tests/marketing/adjust-chat.test.ts

29 passed (29)

## Without any fault: packages/domain-connect/tests/guide-build.test.ts

15 passed (15)

## Without any fault: apps/web/tests/job-change.test.ts

14 passed (14)
