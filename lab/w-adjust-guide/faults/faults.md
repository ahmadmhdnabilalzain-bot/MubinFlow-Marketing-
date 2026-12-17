# Planted faults (w-adjust-guide)

Each fault is put in the source alone; the named test file is run; the fault is then removed.

## A1 a change is asked with no build

file: packages/marketing/src/marketing/services/job-adjust.ts
result with the fault: 1 failed | 12 passed (13)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > what the chat refuses > no build: refused, and nothing is recorded

## A2 a change is asked after the client approved

file: packages/marketing/src/marketing/services/job-adjust.ts
result with the fault: 1 failed | 12 passed (13)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > what the chat refuses > approved already: refused in the chat and in the form

## A3 rounds are not limited

file: packages/marketing/src/marketing/services/job-adjust.ts
result with the fault: 2 failed | 11 passed (13)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > what the chat refuses > rounds used up: refused in the chat and in the form
- tests/marketing/adjust-chat.test.ts > what the chat refuses > the order's own rounds are the limit

## A4 a confirmation with nothing said back is taken

file: packages/marketing/src/marketing/services/adjust-chat.ts
result with the fault: 2 failed | 11 passed (13)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > what the chat refuses > a confirmation with nothing said back is refused and held
- tests/marketing/adjust-chat.test.ts > what the chat refuses > a withdrawn request cannot be confirmed later

## A5 two requests in one confirmed message

file: packages/marketing/src/marketing/services/adjust-chat.ts
result with the fault: 1 failed | 12 passed (13)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > what the chat refuses > one request for each confirmed message

## A6 the request is not said back word for word

file: packages/marketing/src/marketing/services/adjust-chat.ts
result with the fault: 1 failed | 12 passed (13)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > what the chat refuses > the request must be said back to the client word for word

## A7 the request is recorded when said back, not when confirmed

file: packages/marketing/src/marketing/services/adjust-chat.ts
result with the fault: 6 failed | 7 passed (13)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > chat text to a confirmed request, to the review step > runs the whole chain, and the round is done only after review
- tests/marketing/adjust-chat.test.ts > what the chat refuses > unconfirmed: a request said back is not recorded
- tests/marketing/adjust-chat.test.ts > what the chat refuses > one request for each confirmed message
- tests/marketing/adjust-chat.test.ts > what the chat refuses > a confirmed request is recorded once: the next yes finds nothing
- tests/marketing/adjust-chat.test.ts > what the chat refuses > a withdrawn request cannot be confirmed later
- tests/marketing/adjust-chat.test.ts > what the chat refuses > the order's own rounds are the limit

## A8 the round is done without the reviewer's step

file: packages/marketing/src/marketing/services/job-adjust.ts
result with the fault: 3 failed | 10 passed (13)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > chat text to a confirmed request, to the review step > runs the whole chain, and the round is done only after review
- tests/marketing/adjust-chat.test.ts > what the chat refuses > rounds used up: refused in the chat and in the form
- tests/marketing/adjust-chat.test.ts > what the chat refuses > the order's own rounds are the limit

## A9 a reviewer who asks for changes still closes the round

file: packages/marketing/src/marketing/services/job-adjust.ts
result with the fault: 1 failed | 12 passed (13)
CAUGHT by:
- tests/marketing/adjust-chat.test.ts > chat text to a confirmed request, to the review step > a review that asks for changes leaves the round open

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

13 passed (13)

## Without any fault: packages/domain-connect/tests/guide-build.test.ts

15 passed (15)
