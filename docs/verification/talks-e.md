# Closed talks, share E: approval-return, approval-consult, rule-read,
# second-read

No paid call was made (the brief forbids it): the flows are the real ones,
and only the seats' answers are recorded stand-ins.

## The real `approve` command (node tools/approvals-live.mjs)

```
filed 18: {"consult":1,"review":1,"escalation":1,"approval":14,"return":1}
deciders: graphic-designer, creative-director, managing-director, account-mana
ger, operations-manager, performance-lead
decided by a person: 0

talks (LEDGER: no talk ends without the opener confirming):
  approval-consult:website-design:1 | creative-director -> graphic-designer | 
confirmed | creative-director:ask graphic-designer:answer creative-director:co
nfirm
  approval-consult:website-design:up:2 | creative-director -> managing-directo
r | confirmed | creative-director:ask managing-director:answer creative-direct
or:confirm
  approval-return:copy-deliverable:1 | creative-director -> copywriter | confi
rmed | creative-director:ask copywriter:answer creative-director:confirm
talks 3, not confirmed: 0
```

## Probes (each runs the channel's real function)

A probe passes when it shows: an open talk blocks, the opener confirms,
and a third unsettled round goes to a ruling both sides confirm. All
four failed before the change and pass after it.

```
approval-return []
approval-consult []
rule-read []
second-read []
```

## Tests

Every `tools/` test file that touches these flows: 6962 tests, 6909
pass, 40 fail. The same 40 fail on the untouched base commit (6e533d8a)
when their files are run there; none is from this change.
`tools/second-read.test.mjs` then gained the make-loop proof (7 of 7):
a second read ends confirmed at the signer's next reading, and a second
stop ends in a ruling both sides confirm.

## Not covered

- `website-concept`: the creative director makes and approves it, so no
  second agent takes part and no talk opens.
- A named decision (concept-go, launch-live and the like) has no maker
  agent, so a return of it opens no talk.
- A rule read that mends nothing (`rounds: 0`, the last read of the
  ranked cards) opens no talk: the card is dropped and its writer is not
  told. That step belongs to the cards-review channel.
- The picture-step second read has no test of its own.
