# No limit ends or shortens a conversation

ROLE: WORKER

Branch: the one named in the message that started you. Report to the lead.

Read `docs/briefs/attachments/lean-rules.md` first and follow it, then
LEDGER 5dp and 5ds.

The owner, 25 December 2026: a stop "because there was a limit on the
conversation ... that's not acceptable at all"; words "delivered as it is.
It cannot be just summarized or limited".

## Goal

No talk, between agents or with a client, ends, waits or loses words
because a number was reached.

## Part 1, now: the full list

Every limit in the code that can touch a talk or a run that carries one:
characters, turns, rounds, asks, steps, seconds, money, history shown,
lines kept, batch sizes. Place, number, what happens when it is reached,
who sees it. Read the code, not only names. Known: `intake-chat-history.ts`
(WHOLE, LAST_TURNS, ASKED_LINES), `adjust-chat.ts`, `combo-chat.ts`,
`concept-chat.ts` (600 characters), `CHAT_LIMITS` in `chat-people.ts`,
`queue.ts:142`, `build.ts:316`, `talks-unclosed.ts`, `ads-bid.ts`,
`chat-words.ts` (splits, cuts nothing: right), units A and B of
`w-full-talks` (6,000, 600, 500, 400, 300 characters: theirs, not yours).

## Part 2, once the lead says the closed-loop core is in

1. Words: client, agent, manager: no ceiling but the guard of 100,000
   characters, which keeps a longer text whole in parts.
2. History: the whole earlier talk is given. What is too long for one call
   is read in parts, never left out in silence.
3. Steps and seconds: reaching one never ends the talk. What was done is
   kept and the same work goes on from there, with no paid step repeated.
4. Rounds: after three the manager decides, as today. When a count after
   that is spent, the matter goes up the chart, with everything said, to
   the Managing Director, whose decision is carried out. An order never
   stops on a count alone. What may still stop it: something of the
   client's before payment, a supplier that is down, two paid makes spent
   (4k), a thing the owner has banned. Each names its reason.
5. One test over the whole code: a new limit of this kind with no row in
   the list, or a row whose end is a stopped talk, fails the build.

## Rules

Test first, red, then mend; no model runs, nothing paid. A runaway is
caught by the alarm and the cost shown, not by cutting. Delete what is
replaced. Report: the list, head, tests with counts, extra cost a call.
