# Choosing the channel, the flow set and recording why not

Verified: 2026-12-14

Read at the start of a programme and each quarter. It fills three
gaps: which channel carries which message, how many flows and how long a
sequence a client of this kind needs, and where the reasons for options
not used are recorded.

## When to use, and when not

Use when a client asks "do we send email, WhatsApp or SMS?", "how many
flows?" or "why not X?". Do not use for the cost of WhatsApp messages
([cost model](../../frameworks/whatsapp-cost-model.md)) or the
platform choice ([platforms](../../frameworks/crm-platforms-uae.md)).

## 1. Choosing the channel by purpose and consent

| Purpose | Email | WhatsApp | SMS |
|---------|-------|----------|-----|
| Receipt, invoice, statement | best | link only | one-time code only |
| Booking and reschedule | fine | best | reminder fallback |
| Order status | fine | best | fallback |
| Long content, B2B | best | poor | no |
| Promotion, opted in | fits | fits, template, cost | fits, AD- |
| Time-bound alert (delivery today) | poor | best | best |
| Win-back, lapsed | email first | only if consent is recent | avoid |
| No consent for the channel | no send | no send | no send |

Rules:
1. Start from consent: a channel without recorded consent is out
   ([consent](../../playbooks/consent-and-preferences.md)).
2. Match purpose to the table; test one swap per quarter.
3. One message, one channel at a time; a second channel only after
   the first has had its window.
4. Cost, windows and rules per channel come from their own files:
   WhatsApp [cost model](../../frameworks/whatsapp-cost-model.md), SMS
   rules in [uae](../../uae.md), email
   [deliverability](../../playbooks/deliverability.md).
5. Reply channel follows the first reply: if a person writes on
   WhatsApp, the client answers there; the agency answers no WhatsApp
   chat.

## 2. Choosing the flow set by business type

Start small; add a flow when the one before it has run for 60 days
with a report [judgment]. Core flows are in
[core flows](../../playbooks/core-flows.md).

| Business | Start with | Add next |
|----------|-----------|----------|
| Small retail, F&B | welcome, order confirmation | win-back |
| Online store | welcome, cart, post-purchase | win-back, restock |
| Clinic, studio, salon | confirm, reminder, review | recall |
| Real estate, car | lead reply, nurture | viewing reminder |
| Subscription | onboarding, renewal | win-back |
| B2B services | lead reply, nurture | proposal chaser |

Starting lengths [judgment]: welcome 3 messages; cart 3 over 3 days;
reminder 2; recall 2; renewal 3 to 4; win-back 2; nurture 4 to 8 over
weeks for long cycles. Test against the client's own cycle.

Rules:
- A flow earns its place if a person can say the trigger, the goal and
  the exit in one line each.
- Length: stop when the goal is met or the contact stops engaging; cap
  by frequency rule ([frequency](../../frameworks/frequency-sunset.md)).
- Under about 2,000 contacts, run two flows and a monthly campaign
  ([small-business budget](../../playbooks/small-business-budget.md)).
- Do not copy a sequence length from a vendor template; test against
  the client's own cycle.

## 3. Recording why alternatives were not used

Add a row to the build sheet for every decision where a fair option was
rejected. Fields:

| Decision | Chosen | Option not used | Why not | Evidence | Revisit |
|----------|--------|-----------------|---------|----------|---------|

- **Why not** is a reason about this client (consent, size, cost,
  window, language), not a general remark.
- **Evidence** names a file, a figure with its date, or the client's
  written answer.
- **Revisit** is a date or a trigger (list passes 5,000, contract renewal,
  new law text).
- Done when every channel, platform and flow-set choice has a row and
  none says "preference".

## Choosing

- **The purpose table** fits every programme at kick-off. Does not fit
  an unusual client (a church, a school with parents): derive the row
  from their consent and their reply habit.
- **The business-type table** fits a client with no flows. For one
  with flows, audit against it; do not rebuild.
- **The why-not log** fits any hand-over to another team. Near
  alternative: a free-text note; not chosen because it is not searchable.

## Quality gate

Pass when: each message type has one primary channel with consent; the
flow set is written with trigger, goal, exit and length; the why-not
log has a row per rejected option with evidence and a revisit.

## Traps

- Choosing the channel the team likes, not the one holding consent.
- A WhatsApp promotion to a number that only gave an email opt-in.
- Duplicate sends on two channels for one message inside one hour.
- SMS used for long content: it truncates and costs by segment.
- Recording the choice but not why-not: the next quarter re-argues it.
