# Full words, the manager decides, nothing missing before payment

ROLE: WORKER

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Branch: the one named in the message that started you. Report to the lead.

The owner, 25 December 2026 (LEDGER 5dp): "a staff cannot disagree with
his manager ... they already got the whole picture about the brief and
the chat history"; "I don't want to put limits on that ... it has to be
delivered as it is. It cannot be just summarized or limited"; "you need
to put blockers where he cannot end the conversation with the client
unless he is 100% sure that all what is needed has been taken"; "we don't
let them pay and we hold the order"; "There's nothing called no usable
answer ... understand what could lead into" it and mend that for good.

Your unit is named in the message that started you. Do only that one.

## Unit A: the shared tools (`tools/lib/talks.mjs`, `talk-ruling.mjs`,
`talk-seat.mjs`, `talk-seats.mjs`, `open-talk.mjs`, `read-back-talk.mjs`)

1. Nothing a seat says is cut. No `.slice` on a seat's words; the ceiling
   is a guard of 100,000 characters that refuses aloud, never cuts.
2. No ask tells a seat to be short ("one line", "a few lines"). It says:
   everything the other needs to do the work, each point, in full.
3. The manager who rules is shown the client's brief, the client's own
   words from the chat, the work itself (or where it lies) and the whole
   talk; not only the matter and the turns.
4. A seat does not refuse a ruling. `confirmed: false` after a ruling
   means "this is not clear to me yet": its words go to the manager as a
   question, the manager answers in full, the seat is asked again. The
   shape `{confirmed, words}` stays. A hard rule held by code (two paid
   takes, a banned thing) still stands above a ruling. The counts stay as
   the last safety: when they are spent the talk is held, as today.
5. An answer's shape is forced by the model door (a schema), not only
   asked for in words, wherever the door offers it. Read its documents
   first. The retry stays for what still goes wrong.

## Unit B: the same in the packages (`packages/contract`, `engine`,
`marketing`, `worker-service`, `host-prod`, `runner`)

Points 1 to 5 there: every `clip(`, `cut(` and `.slice(0, 400|600)` on a
seat's words, `MARKETING_TALK_TURN_CHARS`, every "one line" ask.

## Unit C: the first chat with the client (`intake-*`, `runner` stages,
`signup`, the app's chat)

1. List per service what every later step needs from the client. A must
   that is not in hand blocks: no brief to confirm, no payment asked, no
   link, on every road to payment.
2. The rule "take the recommended answer and move on" goes. "You decide"
   is an answer only when the client says it, and never for a fact, a
   file, a licence, a language or a price.
3. "I will send it later": the talk is saved, the order is on hold, and
   the agent says in plain words what is missing and that the order goes
   on when the client comes back with it. It opens where it stopped.
4. What we make ourselves is no gap (a client without photographs), and
   neither is a client with no reference sites.
5. "Still to settle" never stands in a brief that can be confirmed.

## All units

- Test first, red, then mend. One test a point, over every site, so a new
  "one line" ask or a new cut on a seat's words fails the build.
- No real model, nothing paid. No test loosened. Delete what is replaced.
- Report: head, tests run with counts, what was not run, extra characters
  a typical manager's call now carries (for the cost table).
