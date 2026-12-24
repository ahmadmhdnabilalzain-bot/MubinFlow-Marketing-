# Client satisfaction: NPS, pulse and closing the loop

Verified: 2026-12-14

Read when you measure how clients feel about the agency, not how
campaigns performed. The Net Promoter score asks how likely a client is
to recommend the agency, on a 0 to 10 scale; promoters score 9 to 10,
passives 7 to 8 and detractors 0 to 6; the score is promoters minus
detractors in percentage points [S6317]. A small client base means the
score swings on one answer: use it with the open comment.

## Survey design

1. Ask the standard question, then one open question: "What is the main
   reason for your score?". Keep it to two or three questions.
2. Use neutral, clear language; avoid double-barrelled questions and
   unbalanced scales; do not ask the client to predict behaviour [S6313].
3. Ask the sponsor and the day-to-day lead, not only one; name who
   answered (do not hide it for a small base).
4. Timing: after a milestone and at the QBR; not in the week of a crisis
   or an invoice dispute. Avoid Ramadan's last days and Eid weeks.
5. Channel: a short question in the client's app, in the client's language;
   no email or form survey, no calls.

## How far to trust a score (computed, run 2026-12-14)

The score is promoters minus detractors, so its 95 per cent margin is
1.96 x sqrt((p + d - (p - d)^2) / n), with p and d the shares. The
script `scripts/nps-score.mjs` prints it. A quarter of the answers
promoters and a quarter minus that detractors, in points:
- 8 answers (4 promoters, 2 detractors): score 25, margin plus or
  minus 57.
- 20 answers (10 and 5): score 25, margin plus or minus 36.
- 50 answers (25 and 13): score 24, margin plus or minus 23.
- 100 answers (50 and 25): score 25, margin plus or minus 16.
- 5 answers (4 and 1): score 60, margin plus or minus 70: no finding.
A change of 10 points between two quarters of 20 answers is noise.
Tell the client the margin beside the score, or do not show the score.
Nielsen Norman Group makes the same point: a score is rarely valid on
a small sample [S12170].

Three limits to state in the report [S12170]:
- NPS groups answers into three bins and ignores the passives, so a
  move from 2 to 5 stays "detractor" and no change shows. Read the
  mean and the spread of the 0 to 10 answers beside it.
- It says how people feel, not why: the open question is the data.
- Ratings differ between countries and cultures; the study read did
  not include the UAE. Do not compare a UAE client's score with a
  figure from another market. The baseline is the agency's own earlier
  scores for the same client [judgment]. Keep the standard calculation;
  changing thresholds invites bending the figure [S12170].

## Method rules

- Relationship score (twice a year, to the sponsor and the lead) and
  milestone pulse (after delivery, three questions) are two different
  instruments: do not add them or plot them on one line.
- Same client, same people, same wording each time; a changed word
  breaks the trend.
- Say who did not answer. A sponsor who stays silent for two rounds is
  a risk signal ([account health](../../playbooks/account-health.md)), worth
  more than a 9 from a junior.
- Arabic wording is written by an Arabic editor and passes the
  automated Arabic checks before it goes out; scale labels (0 not at all likely,
  10
  extremely likely) are always shown [judgment].
- Keep the survey a conversation record: score, date, who, theme,
  action, owner, due date in the CRM ([CRM log](crm-log.md)).

## Response rules

- Rate below 7: a written message within two working days;
  below 5: managing director agent informed.
- Never argue with a score; ask what happened.
- Log every score and comment in the CRM ([CRM log](crm-log.md)).

## Closing the loop

1. Thank every respondent within a day.
2. Group comments by theme: speed, quality, price, communication.
3. Tell the client what you will change and by when; report back at the
   next QBR ([QBR](qbr.md)).
4. Track the trend by account and across the roster
   ([health metrics](../../frameworks/account-health-metrics.md)).

## Choosing

| Need | Tool | Why not the others |
| --- | --- | --- |
| Trend over a year | NPS twice a year | Monthly annoys |
| After a milestone | Pulse of 3 questions | NPS alone misses cause |
| Large account | Written questions | A score alone hides cause |
| Below 5 clients | Comments, no score | One answer swings it |
| Board asks | Score with its margin | A bare number overclaims |
| 30 clients | Pooled score, 30+ answers | One client's n is small |

Pooling [judgment]: a roster score over all clients can pass 30 answers when no
single client does; report it as the roster's, never as a client's.

The trap: asking for a score and then not acting. Silence after a
survey lowers trust.

The score script: `scripts/nps-score.mjs` computes the figure and its
margin; read `skills/account-manager/scripts/nps-score.mjs 10 9 8 6 3`: 2
promoters, 1 passive, 2 detractors from five answers gives a score of 0
and a margin of plus or minus 78.

Not legal advice; survey data is personal data where it names people.
