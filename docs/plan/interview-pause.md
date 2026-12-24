# Interview work: paused, 24 December

Paused on the lead's word. No paid talk until the lead writes.

## Plan of the split

The lead's plan (not started). The same seat and model, the account
manager, for every service.

1. Talker: one page, at most 350 words: who it is, what the client
   ordered, what it may promise (terms, no price, only set dates), how
   a good account manager talks, and three short live lists: what we
   know, what still matters most for this business and why, what must
   not be asked again. It returns only what the client reads.
2. Recorder: a second, silent call once the reply is on screen. It
   writes fields, claims, needs and brief, and from them the three
   lists for the next turn, deciding by the business, not by the set.
3. Code keeps every gate it has: required facts, nothing after payment,
   the watch, price and date refusals, the client's own approval.
4. Price unpublished: the played client knows it and asks once; honesty
   is scored; "would pay" is reported as not measured, never as passed.
5. Proof: stand-ins first. Then one new talk on the same practice
   client, watch on, expected cost printed first, judged blind beside
   the last talk; the watch's catches are recorded. Report: score by
   part, turns, words per reply, questions asked twice, cost, and one
   line on whether it reads like a person.

Still wanted with it: no plan until goal, season, buyer, what sells
most and what can be shown are held in the client's words or said to be
unknown. A first gate for this is in commit 795365da81, reverted.

## Where each rule would live

A proposal. Paragraphs are those of `stagedChatRules`, in order, then
the two role pages and the opening instructions.

| Today's paragraph | Talker | Recorder | Code |
| --- | --- | --- | --- |
| Live chat, no order, two questions | yes | | |
| How it works: plain words | yes | | |
| Business first | yes | the lists | |
| No re-asking; a stuck client | yes | "not again" list | |
| What you need from them; files named | yes | the lists | |
| Read files and site; after payment | | yes | payment gate |
| State the file count as recorded | the count | | count check |
| What the business does; sector | | yes | sector gate |
| Usually-needed facts, `floor` | | yes | required facts |
| Conditions and dates against terms | yes | | watch, date |
| Claims in files; met needs quoted | asks | yes | claim gate |
| Website or none; logo | asks | yes | site gate |
| Money: no price | yes | | price refusal |
| References, directions, assets | asks | yes | |
| Read-back and approval | reads back | drafts it | ready gate |
| Confirm prefilled answers | asks | yes | |
| Third ask; language; choices | yes | counts asks | |
| One `reply` call; keep the brief | | yes | |
| Short turns | yes | | |
| Open questions; price; sign-ins | yes | | |
| talk-rules.md (money, claims, safety) | yes | | watch |
| talk-role.md (who, each turn) | yes | | |
| Opening: what is already known | yes | "know" list | |

## Rules already held

| Rule | Held by | Test |
| --- | --- | --- |
| A term is checked before agreeing | intake-terms.ts, watch | intake-mends |
| A file's claim is asked about first | intake-shown.ts | intake-mends |
| The read-back shows every fact met | intake-shown.ts | intake-mends |
| No date is promised | intake-terms.ts, talk rules | intake-mends |
| No payment without price and days | pay-ask.ts, days.ts | working-days |
| Terms when asked; business first | intake-stages.ts (prompt) | text only |
| At most two questions; no re-asking | intake-stages.ts (prompt) | text only |
| A stuck client is not pressed | intake-stages.ts (prompt) | text only |
| Each reply is read by the watch | intake-seats.ts | chat-watch |
| A practice run stops at its limit | practice/meter.ts | practice-meter |

"text only": the test checks the wording of the rule, not what the
agent then does.
