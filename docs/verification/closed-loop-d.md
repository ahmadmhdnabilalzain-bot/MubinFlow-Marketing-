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

## Follow-up: a seat that gives nothing, own words, and the cost shown

25 December 2026, unpaid. The real host and the real `team-decide` step;
the seats are scripted stand-ins. A silent seat's talk stays open and
delivery held until its own confirmation; the team is told once and the
client nothing. A talk holds only the seats' own words; what was done is
filed as an event. Where neither senior seat settles a matter, the talk
stays open with the managing director.

```
## the opener is silent for ten turns
turn 1: asked account-manager, operations-manager | delivery HELD | team told
  0 | to client 0
turn 2: asked operations-manager | delivery HELD | team told 0 | to client 0
turn 3: asked operations-manager | delivery HELD | team told 1 | to client 0
turn 4: asked operations-manager | delivery HELD | team told 1 | to client 0
turn 5: asked operations-manager | delivery HELD | team told 1 | to client 0
turn 6: asked operations-manager | delivery HELD | team told 1 | to client 0
turn 7: asked operations-manager | delivery HELD | team told 1 | to client 0
turn 8: asked operations-manager | delivery HELD | team told 1 | to client 0
turn 9: asked operations-manager | delivery HELD | team told 1 | to client 0
turn 10: asked operations-manager | delivery HELD | team told 1 | to client 0
turn 11: asked operations-manager | delivery not held | team told 1 | to
  client 0
talk confirmed: operations-manager ask | account-manager answer |
  account-manager event | operations-manager confirm
## neither senior seat settles it at first
turn 1: asked account-manager, managing-director, managing-director | delivery
  HELD | team told 1 | to client 0
turn 2: asked managing-director, operations-manager | delivery not held | team
  told 1 | to client 0
talk confirmed: operations-manager ask | managing-director event |
  managing-director answer | managing-director event | operations-manager
  confirm
```

After a ruling, a seat that answers "not settled" confirms nothing: it is
told the ruling stands and the talk stays open until it says it has it.
The opener refuses until turn five:

```
turn 1: asked account-manager, operations-manager, account-manager,
  operations-manager, account-manager, operations-manager, managing-director,
  operations-manager (ruled), account-manager (ruled), operations-manager
  (ruled) | delivery HELD | team told 0 | to client 0
turn 2: asked operations-manager (ruled) | delivery HELD | team told 0 | to
  client 0
turn 3: asked operations-manager (ruled) | delivery HELD | team told 1 | to
  client 0
turn 4: asked operations-manager (ruled) | delivery HELD | team told 1 | to
  client 0
turn 5: asked operations-manager (ruled) | delivery not held | team told 1 |
  to client 0
talk confirmed: operations-manager ask | account-manager answer |
  account-manager event | operations-manager again | account-manager answer |
  account-manager event | operations-manager again | account-manager answer |
  account-manager event | operations-manager again | managing-director ruling
  | managing-director event | account-manager confirm | operations-manager
  confirm
```

The real floor-guidelines step, scripted seats: each turn holds the
seat's own sentence; keep or drop is told to the seats, not written into
the ruler's words.

```
set accepted; talk confirmed
web-developer ask: family.co: vague: it names no number a gate can read;
  hilos.sh: vague: it names no number a gate can read | sites left: none
  (needs 2)
creative-director answer: I named the number the gate reads.
web-developer again: family.co: vague: it names no number a gate can read;
  hilos.sh: vague: it names no number a gate can read | sites left: none
  (needs 2)
creative-director answer: I named the number the gate reads.
web-developer again: family.co: vague: it names no number a gate can read;
  hilos.sh: vague: it names no number a gate can read | sites left: none
  (needs 2)
creative-director answer: I named the number the gate reads.
web-developer again: family.co: vague: it names no number a gate can read;
  hilos.sh: vague: it names no number a gate can read | sites left: none
  (needs 2)
managing-director ruling: as shown
web-developer confirm: I have the ruling on general-speed.
creative-director confirm: I have the ruling on general-speed.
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
