# Closed loop, share D: floor-guide and team-queue

25 December 2026. Both walks are unpaid: every seat is a scripted
stand-in, and everything else is the real code.

## floor-guide

Real tool: `tools/floor-guidelines.mjs --members <stand-in seats>` on a
copy of two study files. The stand-in checker refuses the speed
guideline every time. In the second run the writer will not confirm the
ruling.

```
## floor-guide: confirmed
worst case USD 4.69 in all (writer and checker, one cap; the checker's calls
  alone, at their ceilings, USD 2.25), 3 planned writer calls
ACCEPTED 10 general and 2 sectors after 3 round(s) back, USD 0.00
WROTE skills/web-developer/library/floor/guidelines-general.md
WROTE skills/web-developer/library/floor/guidelines-art.md
WROTE skills/web-developer/library/floor/guidelines-type.md
WROTE skills/web-developer/library/floor/index.md
WROTE org/floor-guidelines.json
exit 0
set written: yes
talk g-speed confirmed: web-developer ask | creative-director answer |
  web-developer again | creative-director answer | web-developer again |
  creative-director answer | web-developer again | managing-director ruling |
  web-developer confirm | creative-director confirm
## floor-guide: confirmation withheld
worst case USD 4.69 in all (writer and checker, one cap; the checker's calls
  alone, at their ceilings, USD 2.25), 3 planned writer calls
HELD for the operator: the check gave no usable answer: [
  {
    "expected": "array",
    "code": "invalid_type",
    "path": [
      "have"
    ],
    "message": "Invalid input: expected array, received undefined"
  }
]; talks still open: g-speed (web-developer with creative-director, waits for
  creative-director)
TALK g-speed: answered
exit 1
set written: no
talk g-speed answered: web-developer ask | creative-director answer |
  web-developer again | creative-director answer | web-developer again |
  creative-director answer | web-developer again | managing-director ruling |
  web-developer confirm
```

## team-queue

Real host (PostgreSQL in process) and the real `team-decide` runner
step. The matter's seat is the operations manager; the account manager
decides. The delivery line is `marketingTalkHold`, the check that both
delivery paths call; no order was built for this walk.

```
## team-queue: confirmed
turn 1: seats asked: account-manager, operations-manager
turn 1: delivery: not held
turn 2: seats asked: account-manager, operations-manager
turn 2: delivery: not held
talk confirmed: operations-manager ask: read-back-waiting: the read-back page
  is not made | account-manager answer: left to clear by itself: it clears
  when made | operations-manager confirm: that settles it
## team-queue: confirmation withheld
turn 1: seats asked: account-manager, operations-manager
turn 1: delivery: not delivered: 1 talk(s) not confirmed:
  9eb055ba-a12f-4ffe-8911-35f7c7b2b3aa (operations-manager with
  account-manager, waits for operations-manager)
turn 2: seats asked: account-manager, operations-manager, operations-manager
turn 2: delivery: not delivered: 1 talk(s) not confirmed:
  9eb055ba-a12f-4ffe-8911-35f7c7b2b3aa (operations-manager with
  account-manager, waits for operations-manager)
talk answered: operations-manager ask: read-back-waiting: the read-back page
  is not made | account-manager answer: left to clear by itself: it clears
  when made
```
