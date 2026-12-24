# Measuring answers: what the log must show and what it means

> Part of the ads management service (LEDGER 4uo), not content creation.

## When to use

Use when closing the week and when a client asks "is the community
work paying". Metric definitions for reach and conversion come from the
[measurement pack](../../measurement/SKILL.md); this file defines the
measures of answering, and what to do when each is bad. A target is a
number with its basis; none here is a promise of a result.

## The measures

- **Share inside window**: items first answered inside their class
  window, divided by items due. Floor 90% [judgment]; below 80%
  two weeks running means cut scope or add cover.
- **First-response time**: median and 90th percentile, in minutes,
  per class. Sort the times; the median is the middle one (the mean of
  the two middle ones for an even count); the 90th percentile is the
  value at position ceil(0.9 x n) of the sorted list (nearest rank).
  Count only items with a window you can compare; take praise out when
  its 24-hour window would flatter the figure, and say so. Under 20
  items, report the counts and label the percentile indicative. The
  median hides the night; always show the 90th. The public expectation
  is a first reply inside the hour. [S16]
- **Weekly active followers**: followers who touched the account in a
  week (accounts engaged) over followers; about a third is typical in
  one 2026 survey outside the Gulf. Use as a prior, set the client's
  own baseline. [S41]
- **Resolution**: complaints with a date or fix given inside 24 hours,
  and closed inside 5 working days [judgment]. Count a complaint
  closed only when the person or the client contact says so.
- **Handled by**: machine, you, client, Account Manager: shares. A
  rising machine share with a rising complaint count means classes
  are leaking into the machine.
- **Escalation precision**: of items handed up, the share the person
  said needed them. Below 70% you over-escalate; above 95% you may be
  under-escalating [judgment]; sample five a month.
- **Sentiment on handled threads**: for 20 threads a week, read the
  person's last comment: better, same, worse. Count "worse" with the
  complaint closed; a rising worse share means tone or promise failures.
- **Lead yield**: messages that started as comments and reached a
  booking or quote, from the client's own system, not the platform.
- **Moderation rate**: hidden or deleted per 100 comments; a rate over
  8% [judgment] means a filter is too wide or an attack is under way.
- **Questions repeated**: the same question asked three times in a
  week becomes an FAQ line.

## How to read a bad number

1. Share inside window low: which class and which hour misses? One
   cause is usual (night complaints; Friday afternoon).
2. 90th percentile high, median fine: a few stuck items; look at
   items waiting for the client contact: it is their clock, not yours.
3. Worse sentiment: read five threads; the cause is usually a
   template-sounding reply, a promise the client did not keep, or a
   second ask for the same detail.
4. Moderation rate up: read what the filter caught before widening.
5. Lead yield low: see
   [messages to leads](../playbooks/turn-messages-into-leads.md); check
   the gap between the question and the first answer.

## Reading a sample against the population

A sample is what you read; the population is the day. Use it as follows.

1. A share found in a sample is that share: 9 in 60 is 15 per cent. Do
   not argue it down from another source, and never write "if the other
   figure were right". Done when the share is written first.
2. Apply it to the population: share x daily volume = expected items,
   with a range from the interval. Apply by reading `scripts/rates.mjs sample
   --hit 9 --of 60 --volume 600`. Done when the estimate and the range
   are both in the report.
3. A safety class is level 3 whatever the share. One in 60 is still
   level 3 ([escalation speed](escalation-speed.md)); a low share does
   not lower it.
4. Say what the sample could not see: the hidden items, the other
   language, the days not drawn. Done when one line says it.

Worked case:
[hidden comments](../examples/sample-hidden-comments-farha.md).

## What not to claim

- A rise in comments is not a result of the community work; it follows
  the posts and the paid plan.
- Do not report sentiment from a tool alone for Arabic; read the sample.
- Do not report a platform's average response time as ours; compute
  from the log.

## Worked mini-example

Sahaab, week of 94 items: 91% inside window; median 14 minutes, 90th
percentile 52; three escalations; 31 praise, 22 hours or location, 14
booking requests. Booking requests answered inside 60 minutes: 12 of
14; the two misses were Saturday evening. Action: Saturday evening
holding line and a 30-minute check at 19:00. Next week's number to beat:
12 of 14.

## Failure modes

- Counting an automatic acknowledgement as a first response.
- A window the log cannot verify: both times must be recorded.
- Reporting only the median.
