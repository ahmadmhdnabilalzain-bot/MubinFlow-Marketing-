# Playbook: log and measure

> Part of the ads management service (LEDGER 4uo), not content creation.

## Trigger

Every item as it is handled (the log row), and the close of each week
(the weekly summary and hand-offs). Output: `engagement-log`.

## Inputs

The week's rows, `community-rules` windows, the client's booking or
order records for lead outcomes,
[measuring answers](../frameworks/measuring-answers.md).

## Steps

1. Write each row at the time of handling: log id, time received, platform,
   class, handler. Done when the row exists before the reply is sent.
2. Write the action and times: replied, hidden, deleted, blocked,
   reported, escalated, ignored with reason; first-response minutes and the
   class window. Done when both numbers are filled.
3. Keep no names, handles or personal details in the log: use the log
   id; the evidence lives in the client's system. Done when a
   search for a phone number finds nothing.
4. On Friday compute the summary: totals, counts by class and handler,
   share inside window, median and 90th percentile first response,
   escalations and time to resolution. Done when the numbers match
   the rows.
5. Read the worst three threads and the sampled sentiment; write what
   changed and why. Done when each bad number has a cause or a
   "not yet known".
6. Open items: each escalation still open, each rule to add or retire,
   each question for the FAQ or a content idea. Done when every row has
   an owner and a due date.
7. Run the [log review](../checklists/engagement-log-review.md).
8. Hand off: the Account Manager gets the escalations that need a person;
   the Marketing Analyst reads the summary; the Social Media Manager
   gets the ideas. Done when each row names a due date.

## Decision points

- A reply you would not want read aloud to the client: log it as it
  was and say what you would change.
- A missed window: log the miss and the cause; never edit times.
- A sample too small (under 30 items): say "indicative" and report
  counts, not percentages.
- A weekly number the tool and the log disagree on: the log wins; say
  why.

## Reading a sample against the population

When the week's figure comes from a sample, read "Reading a sample
against the population" in
[measuring answers](../frameworks/measuring-answers.md): the sample
share is that share, apply it to the day's volume with a range (`node
scripts/rates.mjs sample`), rate a safety class level 3 whatever the
share, and say what the sample could not see.

## Hand-in check

Is the share written as found, not argued down? Are the estimate and
its range both given? Is any safety class rated level 3? Does a line
say what the sample missed (hidden items, other language)? Are all the
times in the log, and the percentile marked indicative under 20 items?

## Quality gate

Rows equal items; times recorded at the time; no personal data; the summary
recomputes from the rows.

## Failure modes

- Logging at week end: median guessed.
- Counting automatic acknowledgements as first replies.
- A summary without actions.

## Effort

Two minutes per item; forty minutes for the weekly summary.

## Platform data limits on the log (read 2026-12-14)

- Hidden comments stay in the platform's comment count and the author
  is not told [S12020][S37]; the log's count of comments handled will
  therefore differ from the platform's visible count. Record both.
- Held comments on YouTube are kept for 60 days before they
  expire [S6]; log a held item the day it is seen, not at the
  weekly close.
- Platform insights keep a limited window (Instagram's reach back 90
  days); export weekly figures into the log rather than rely on them.

## Advanced method: the percentile first response

Report the median and the 90th percentile of first response by class,
computed from the row times (see the
[percentile note](../frameworks/measuring-answers.md)). The 90th
percentile shows the customers who waited longest; the median hides
them. A class with a good median and a bad 90th percentile has a
hand-off problem, not a speed problem.

## Traps

- Editing a time to fit the window.
- Logging at the end of the day: times are guessed.
- Counting items closed, not items answered in window.
- Names or phone numbers in the log.
- A percentage from a sample of 12.

## Choosing

- A week under 30 items: counts, labelled indicative. Not rates.
- A reporting client that wants one number: share inside window per
  class. Not the average reply time.
- A tool and the log disagree: the log wins, with the reason. Not an
  average of both.
- A class never answered in window: look at the hand-off first. Not at
  the drafter.
