# Client satisfaction: NPS, pulse and closing the loop

Verified: 2026-12-13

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
3. Send to the sponsor and the day-to-day lead, not only one; name who
   answered (do not hide it for a small base).
4. Timing: after a milestone and at the QBR; not in the week of a crisis
   or an invoice dispute. Avoid Ramadan's last days and Eid weeks.
5. Channel: a short email or form in the client's language; a call for
   large accounts.

## Response rules

- Rate below 7: a call within two working days by the account manager;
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
| Large account | Interview | A form shields the truth |
| Below 5 clients | Calls, no score | One answer swings it |

The trap: asking for a score and then not acting. Silence after a
survey lowers trust.

The score script: `scripts/nps-score.mjs` computes the figure; run
`node skills/account-manager/scripts/nps-score.mjs 10 9 8 6 3`: 2 promoters,
1 passive, 2 detractors from five answers gives a score of 0.

Not legal advice; survey data is personal data where it names people.
