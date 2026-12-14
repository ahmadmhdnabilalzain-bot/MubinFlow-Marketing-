# Playbook: triage the shift

## Trigger

The start of every duty period, and again at the evening peak. Output:
a sorted queue, replies sent or drafted, hand-ups made, and log rows
for every item.

## Inputs

`community-rules` (classes, windows, owners), the dated FAQ,
`content-calendar` (what went live and what is promoted), the
client's reply setting (client handles, or agents handle inside the
rules), last shift's open list from `engagement-log`.

## Steps

1. Check the setting. If the client handles replies, or has not
   chosen, you read, classify and log; you send nothing. Done when the
   setting is written at the top of your shift note.
2. Read what is new on every channel, newest posts and paid posts
   first, plus the Held tab on YouTube and the Requests folder on
   Instagram. Done when each inbox shows zero unread or a count you
   have written down.
3. Classify each item with [intent classes](../frameworks/intent-classes.md)
   and set its due time from the window. Done when every item has a
   class and a due time.
4. Sort: emergency, threats and press, then items closest to their
   window, then complaints, then buying intent, then questions, then
   praise, then spam. Done when the first item is the one that costs
   most if it waits.
5. Hand up what is not yours (levels in
   [escalation](../frameworks/escalation-speed.md)) before you draft
   anything else. Done when each hand-up has a named person and a time.
6. Answer inside the rules: draft or send by class, using the
   [pre-send checklist](../checklists/reply-before-sending.md). Done
   when no item is past its window without a holding line.
7. Moderate by the written rule only, with the
   [action check](../checklists/moderation-action.md). Done when each
   hide or delete has its rule number.
8. Log every item in `engagement-log` as you go, never at the end.
   Done when the count of log rows equals the count of items read.
9. Write the shift note: open items with owner and due, what the next
   shift must do first. Done when someone else could pick it up.

## Decision points

- Window about to pass and the client contact is silent: send the
  holding line allowed for that class and tell the Account Manager; do
  not improvise an answer.
- Two items from one person: answer once, in the more serious thread,
  and note the other in the log.
- Thread already answered by a customer or the client: add only what
  is missing; do not pile on.
- A comment that is also a lead: answer the question in public, then use
  the [leads playbook](turn-messages-into-leads.md).

## A surge after a fault

When mentions jump after a fault, read "A copied post, and bystanders"
in [intent classes](../frameworks/intent-classes.md): run the flags,
class each item customer, coordinated or other, ask the client which
emirate for a shared place name, and report the counts by class.

## Hand-in check

Is every item in a class before a word is drafted? In a surge, did the
script run, and are the coordinated items kept out of the customer
count and unanswered? Is a place name in more than one emirate
confirmed with the client? Are counts given by class, summing to the
whole?

## Quality gate

No item without a class; no reply by a machine outside a listed class;
no hide without a rule number; no promise without a named person and
time.

## Failure modes

- Reading by platform and not by urgency: a threat found last because
  it sat on the third channel.
- Logging at the end: times are guessed; the 90th percentile lies.
- Answering praise first because it is easy.

## Effort

15 minutes of reading and sorting; handling time per item from the
[windows](../frameworks/response-windows.md) file.
