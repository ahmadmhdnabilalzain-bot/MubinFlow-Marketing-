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

## No cap on asking, one number of rounds (2026-12-25)

`approvals.json` no longer holds `maxReturns` or `maxConsults`; the one
number is `MARKETING_TALK_ROUNDS` (3), and `check-org` refuses either key.
The real `approve` command, stand-in answers, no paid call.

One seat asks the same colleague three times, then signs:

```
SIGNED-OFF website-design by creative-director
model calls: review:creative-director, consult:graphic-designer,
  review:creative-director, consult:graphic-designer,
  review:creative-director, consult:graphic-designer, review:creative-director
approval-consult:website-design:1 | confirmed | creative-director:ask
  graphic-designer:answer creative-director:again graphic-designer:answer
  creative-director:again graphic-designer:answer creative-director:confirm
```

Three returns, then the seat above signs and the matter is ruled:

```
FILED return copy-deliverable by creative-director (return)
RETURNED copy-deliverable by creative-director
run 1 model calls: review:creative-director
FILED return copy-deliverable by creative-director (return)
RETURNED copy-deliverable by creative-director
run 2 model calls: review:creative-director
FILED return copy-deliverable by creative-director (return)
RETURNED copy-deliverable by creative-director
run 3 model calls: review:creative-director
FILED escalation copy-deliverable by creative-director (escalate)
FILED approval copy-deliverable by managing-director (approve)
SIGNED-OFF copy-deliverable by managing-director
run 4 model calls: review:managing-director, review:creative-director,
  rule:managing-director, have:creative-director, have:copywriter
approval-return:copy-deliverable:1 | confirmed | creative-director:ask
  copywriter:answer creative-director:again copywriter:answer
  creative-director:again copywriter:answer creative-director:again
  managing-director:ruling creative-director:confirm copywriter:confirm
unconfirmed: 0
```

## Tests

112 `tools/` test files that touch these flows: 747 tests, 706 pass,
39 fail. The untouched base tip (c917221b) fails exactly the same 39.
Contract, engine talk tests, the four SEO journeys, the web search-doors
test and `review-seo-ads` pass, except one contract case
(`marketing-consult`) that fails on the base too.

`visual-flow-make.test.mjs` does not load on the base (no `talkSystem`
export), and its `signs()` helper cannot settle an earlier reason on a
second return. With both put right in a scratch copy only, all 18 of its
tests pass, the three-return ones included.

## The second number (2026-12-25)

Three rounds, then the manager above both. Run through the real engine
and the real card read; the seats are stand-ins, no paid call, so this
is not a real-agent run.

```
engine: may the managing director decide in its place?
  after 0 returns: wrong-actor
  after 1 returns: wrong-actor
  after 2 returns: wrong-actor
  after 3 returns: yes

the cards' last read, a writer that will not mend:
  talk rule-read:card-b-1: confirmed
    quality-reviewer ask
    copywriter answer
    quality-reviewer again
    copywriter answer
    quality-reviewer again
    copywriter answer
    quality-reviewer again
    managing-director ruling
    quality-reviewer confirm
    copywriter confirm
  cards dropped: 1; stand-in calls: 14
```

- Guard: `tools/rounds-one-number.test.mjs` fails on another number of
  rounds or returns in packs, evals, standards or code.
- The picture step's second read: `tools/picture-remake.test.mjs`.
- Every caller of the fresh read wires its seat:
  `tools/second-read-wiring.test.mjs`.
- `readySteps` deleted with its scenario, test and filed output: it had
  no caller in an order's flow.

