# The client's examples: asked always, never a must, upgraded

ROLE: WORKER

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Branch: the one named in the message that started you. Report to the lead.

The owner, 25 December 2026 (LEDGER 5dv): the agent asks for a reference,
"it's not mandatory. Like if he shares it, that's good, makes our job
easier. If he doesn't, then we have to improvise"; a jeweller names three
famous jewellers' websites, a clinic shares Instagram pages; "we don't copy
what those references do exactly. We upgrade them"; "this applies to any
service. It's optional, not mandatory, but the agent has to ask it".

## What the lead found (join-chat, 25 December, 18:54 UTC)

- `org/intake/every-order.json` line `references` is `required: true`: with
  no example the client must pick one of three directions, else no payment
  (`intake-chat-fields.ts:73`, `intake-chat-apply.ts:270`,
  `intake-lines.ts:127`).
- `intake-chat-scope.ts` takes only a typed address or a handle: a client
  who writes two famous names gets nothing recorded. At most 5, and `like`
  is cut off at 300 characters.
- `tools/lib/client-benchmarks.mjs`: `withClientBenchmarks` and the capture
  command have no caller but their test. No maker, reviewer or judge is
  shown the client's examples, and a social handle is never looked at.

## Part 1: the list and the chat (first chat A and B)

1. The line stays in all five services, asked once in every chat, each in
   its own words: websites; logos or brands; social accounts; sites found in
   search; ads or brands. The payment door holds only until it was ASKED and
   the client answered anything ("none", "you decide" included). No pick of
   a direction is asked for; that road goes with its data and tests.
2. A name is enough. The agent finds the page, shows the address and the
   client says it is the one. Nothing is recorded as the client's that they
   did not confirm. No cut of `like`, no cap of 5.
3. The agent opens each one in its browser and asks what they like in it,
   naming what it saw (the look, the movement, the order of the page, the
   tone, the kind of posts), and what they do not want of it. A page that
   refuses is not read again: it says so and asks for that in words or for
   a screenshot. Business pages only, no private person.

## Part 1b: every line is a must (first chat A)

The owner, same day: "all questions are mandatory. It's not like the agent
will pick and choose"; an answer the client gave "in advance" counts; "if
he gave a partial answer, then it goes deeper in the questions".

1. Every line that applies is in hand before payment; only the list's own
   condition, checked by code, leaves one out. A question of `org/intake`
   that the door does not hold (no field, no record) fails a test.
2. After every client message the agent reads it against ALL open lines, not
   the one it asked: an answer given early, in passing or in a file closes
   its line with that message's id and is not asked again. Today the id
   filed is always the LAST client message (`intake-chat-floor.ts:36`).
3. A partial answer keeps the line open; the agent says what it has and asks
   for exactly the missing part, as often as needed. Today `followedUp`
   follows a vague answer up once, "never a second time"
   (`intake-chat-core.ts:211`, `intake-chat-positioning.ts:69`): goes.
4. The exception is the line of examples: asking is the must, the answer may
   be "none".
5. Tests in all five services: one long first message that answers ten lines
   closes ten; half an answer three times over stays open; a chat that jumps
   between subjects ends with every line closed or no payment.

## Part 2: from the order to the work (one worker)

1. The signed order carries each example whole: address or handle, the
   client's words, what the agent saw, the day, pictures where read.
2. Every step that sets a direction or makes or judges a piece of that
   service gets them through one door, the same for all five. Name the steps
   by service in your report; a step that should have them and has not fails
   a test.
3. What the maker is asked: say in your own words what makes the example
   work, what this client likes in it, and what ours does better for this
   client. Never its words, pictures, marks, layout copied. The reviewer
   answers both: is anything copied, and is ours above it, where and why.
   The owner's own floor (4nt) stays as it is and is never lowered by one.
4. No example: the direction step says what it chose and why, from the
   client's own business. No hold, no question back after payment.
5. Dead code of `client-benchmarks` is used here or deleted.

Tests for both parts, red first: all five services with examples as names,
as addresses, as accounts, refused pages, "none", "you decide". No model
run, nothing paid. Pictures of others' pages never enter this repository.
