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

## Follow-up: a seat that cannot be asked, and the cost shown

25 December 2026, unpaid. The real host and the real `team-decide` step;
the seats are scripted stand-ins. A seat that gives nothing three turns
running is decided for by the manager above it; nothing is written in its
name.

```
## every seat answers
turn 1: seats asked: account-manager, operations-manager
turn 1: delivery: not held
turn 2: seats asked: none
turn 2: delivery: not held
turn 3: seats asked: none
turn 3: delivery: not held
talk confirmed, unable none: operations-manager ask | account-manager answer |
  operations-manager confirm
## the operations manager cannot be asked
turn 1: seats asked: account-manager, operations-manager
turn 1: delivery: not delivered: 1 talk(s) not confirmed:
  07579e64-2cfd-4a6d-84cd-ad995bbd0fdc (operations-manager with
  account-manager, job not told, waits for operations-manager)
turn 2: seats asked: operations-manager
turn 2: delivery: not delivered: 1 talk(s) not confirmed:
  07579e64-2cfd-4a6d-84cd-ad995bbd0fdc (operations-manager with
  account-manager, job not told, waits for operations-manager)
turn 3: seats asked: operations-manager, managing-director, account-manager
turn 3: delivery: not held
talk confirmed, unable operations-manager: operations-manager ask |
  account-manager answer | managing-director ruling | account-manager confirm
```

The real preflight, which makes no call
(`node --import tsx tools/floor-guidelines.mjs --preflight --job
INT-floor-d`), before and after the talks' calls were counted:

```
before: worst case USD 27.98 in all; the checker's calls alone USD 22.20
after:  worst case USD 54.82 in all; the checker's calls alone USD 40.04
PREFLIGHT passed
```

The figure is a ceiling: it takes 100 talks, the most one revision can
change, ruled in each of the two rounds where a talk can go up.

The managing director's ruling seat passes the door, with a stand-in
model, for each of the five services sold at launch, and is refused with
none (`packages/runner/tests/floor-seats.test.ts`).
