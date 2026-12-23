ROLE: WORKER

# W-WHOLE-ORDER: one order, start to finish, by the real agents

Read `docs/briefs/attachments/lean-rules.md` first and follow it. Your
service is in the message that started you: `search`, `ads` or
`social`. Do the work yourself, start no sub-sessions,
skip any plugin set-up prompt. Never read `HANDOVER.md` or `LEDGER.md`.

## Goal

The owner's rule (4kg): "nothing is done on unit tests alone". Prove
that a customer who orders your service today gets it, with nobody
helping: they sign up, answer the questions, pay, see the work, ask for
one change, approve, and receive it. Every step is run by the app and
its real agents through the coded flow. Where it stops, mend the cause
in the product with a test, then go on from the stopped step. The unit
is done when one fresh order has gone from sign-up to the final step
with no hand on it.

## The order

- The client is MubinFlow itself, on facts already filed in
  `jobs/mubinflow-ae-site/client-profile.json`. No invented business:
  the owner does not want tests on random clients.
- Words before pictures. The order runs until every written part is
  made (ideas, words, scripts, keywords, plan) and stops there. The lead
  shows them to the owner; no picture, film, 3D or preview is paid for
  before he has said yes to the words.
- You write no line and draw nothing yourself: our agents make it all.
- Real: the web app and the live host's code, the database (a local
  PostgreSQL or the in-process one the tests use), the queue, the
  lifecycle, the step loop, the model door, the agents (Sonnet or Haiku
  on this session), pictures and films through the app's own makers.
- Stand-ins, and only these: the payment page answers with a signed test
  event; e-mails stay in the outbox and are read there; publishing,
  posting, an ad account and a client's hosting answer from a local
  fake server that keeps what it was sent. Nothing leaves this machine
  for a real person, page, account or site.
- You act as the customer only on the app's own screens (Playwright), at
  390 wide in one half and 1440 in the other. Once in Arabic, once in
  English, if your service has a second order in it; else English.

## What to check at each step

1. The screen says what happens next and by when, and it is true.
2. Every agent call opened the guides of its own work and names the
   ones it followed (the usage record). A call without is a fault.
3. The result, looked at with your own eyes at full size and read word
   by word: right for this business, no invented fact, no banned
   pattern (`docs/standards/ui-bans.md`), nothing cut off.
4. The one change asked for is made, and nothing else changes.
5. A stop on purpose: end the worker process once in the middle and
   start it again. Nothing is bought or sent twice.
6. Time from payment to delivery, and money spent, by step.

## Rules that hold

- No spend figure stops the run (4xx). Keep the usage records on and
  report the total. Before repeating a paid step, mend what made it
  fail: no blind second tries.
- No judge that the owner has put on hold (`org/judging-hold.json`)
  runs. No paid Arabic check runs before the launch (4wa).
- A mend goes in the product, never in the order's files by hand, and
  never by loosening a check. Never skip, loosen or delete a test.
- Never delete a folder. A command that a safety check refuses is not
  tried another way: report it.
- Lines at most 80 characters, files about 300, functions about 30,
  British spelling. The repository is public: no client name, contact
  detail or secret, and no list of weaknesses in a pushed file. Large
  pictures and films stay out of it: file a contact sheet.
- Do not edit `LEDGER.md`, `HANDOVER.md` or the ledger files in `org/`.
- UAE only. No claim of compliance, certification or acceptance by a
  regulator.

## Checks and proof

The tests and `tsc --noEmit` of every package you touched, `node
tools/check-lines.mjs`, `npm run gen:check`. File the run in
`docs/verification/whole-order-<service>.txt`: each step, who did it,
the time, the guides opened, the result's hash; and a contact sheet of
the screens and results in `lab/whole-order-<service>/`.

## Report

Branch `claude/w-whole-order-<service>`, based on
`claude/dazzling-meitner-68qe52`: push there only, no pull request.
Commit and push after each mend and each finished step. Send your lead
no message: your last message is the report. It says: did a fresh order
go through with no hand on it, yes or no; what stopped it and what you
mended; how long it took and what it cost; what a customer would still
find poor; what is left.
