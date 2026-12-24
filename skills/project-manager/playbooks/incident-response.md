# Incident response: a wrong item is live

## Trigger

Something wrong is live or about to go out: a wrong price, a wrong
claim, a broken link, a post that should not exist. Any role or any
report may raise it. You lead the response and keep the one timeline;
you do not fix, delete, pause another role's channel, speak to the
client or speak in public. The method follows the plain pattern of
incident handling: prepare, detect, contain, recover, review, and keep
evidence while you do it [S32].

## First 15 minutes

1. **Open one log.** Time, who, what. One lead (you), one timeline.
   Done when the first row is written.
2. **Triage by blast radius and time.** For each live use of the fault
   (ad set, email, post, page, creator story): reach, how fast it
   grows, and when the next spread happens. Rank: the thing that will
   spread soonest and widest first. Example: a push to 30,000 at
   12:30 is 72 minutes away at 11:18; paid spend runs at about
   AED 1,200 an hour (2,760 over 2.3 hours) with about 20 orders an
   hour; a creator grid post stays up until removed; orders are the
   client's. So: push first (the client holds its own send), paid
   second, post third. A story that lapses on its own would rank last.
3. **Alert the channel owners, each on their own channel.** One
   message each: item, owner, fault, impact, the action asked, a time.
   The owner pauses or holds; you never do (one urgent `stop-rule`
   escalation to the owner; nothing else is owed). Ask for pause, not delete;
   hold the send, not cancel it; leave unaffected items alone (the
   English ads). A missed 10-minute answer goes up to the Operations
   Manager, again by app and email if there is no reply.
4. **If the Operations Manager is unreachable**, the emergency pause
   route is: the channel owner's own standing right to pause their
   channel for a factual error, logged with the reason. It releases
   nothing new and publishes nothing; anything beyond a pause waits.
5. **Tell the Account Manager** one line now (what, since when, what is
   contained, what is open) and a written brief to the Operations
   Manager when back. The client is spoken to by the Account Manager
   only.
6. **Keep the evidence. Delete nothing, edit nothing in place.**
   Ad and creative ids, screenshots with time, the file version of the
   source, spend by hour, the order list with timestamps, the email
   job id. Store in the incident folder; log each item with who saved
   it and when.

## What is the client's, not ours

Whether to honour orders, whether to correct publicly, whether to
apologise, any refund, any statement about law: the client's
authorised user decides. The Account Manager prepares options with
the trade-off (no statement; a short correction; an apology). State the
exposure as facts only: 29 orders given free delivery at AED 35 each is
AED 1,015 of delivery cost. Give no legal view. Nothing public comes
from the agency.

## Restart gate

Nothing restarts until: the cause is found; a corrected version has
passed the [gate](pre-delivery-gate.md) (price digits matched by two
automated readers); every other live use of the same file and every
Arabic price in the account is checked against the price list; the
Account Manager gives the go; the channel owner restarts and logs it.

## Review

Within 5 working days, with no blame: write the cause as a gate gap
(for example "price not matched to the list"), the timeline with
times, what was contained and when, the cost, and one change to the
gate, owner and date. Feed the change to the
[retrospective](retrospective.md) and the risk register.

## Failures

- Pausing or deleting the item yourself.
- Editing the live ad "quickly": the evidence is lost.
- Treating the loudest channel as the biggest.
- Telling the client what to do about orders.
- Restarting before every other use of the file is checked.

## Worked example

[Maisan incident](../examples/maisan-incident.md).
