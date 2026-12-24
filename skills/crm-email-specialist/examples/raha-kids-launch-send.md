# Launch send plan: Raha Kids, "School Week" (fictional)

**Advice only: not a service we sell.**

- Client: Raha Kids, UAE children's retailer (fictional)
- Version: v1, 2027-07-12
- Author: `crm-email-specialist`
- Status: draft for sign-off by `performance-lead`
- Release: the client's authorised user releases each send below
  (LEDGER 4a); the agent sends nothing

Today is Monday 12 July 2027. The old platform shuts Friday 6 August.
The sale opens Monday 23 August and runs to Friday 27 August. The new
dedicated IP sits on the existing `mail.` subdomain, so the domain
keeps its history. About 38 per cent of the engaged list is on Gmail.

## 1. The list, split by evidence

Method: five groups by evidence, never by wish; the counts must add
to the export total, and the sum is written under the list.

960,000 contacts in the old platform.

- A, clicked in 90 days: 96,000
- B, opened (not Apple Mail alone), no click: 164,000
- C, active in 12 months, neither: 310,000
- D, dormant over 12 months: 150,000
- E, 2023 school-fair prize-draw file, wording covers the draw only:
  190,000
- F, hard-bounced or invalid: 50,000
- Check: 96,000 + 164,000 + 310,000 + 150,000 = 720,000 consented;
  plus 190,000 and 50,000 = 960,000.

Decisions: E is not mailed. Consent to enter a draw is not consent to
marketing, and a "send once to ask" is a marketing message.
Re-permission runs at checkout, on site, in store, in the app, each
storing source, date and wording. F is suppressed before any send.
D stays out of the launch; a re-engagement of up to three mails, then
sunset, starts after 3 September.

## 2. Day-by-day ramp, 19 July to 20 August

Method: the domain keeps its history, so start at step 2 on tier A;
grow at most 50 per cent a day, hold on Fridays, add a tier after two
green sends, round up. Figures are distinct recipients that day.

- Prep, 12 to 16 Jul: suppression import, DNS and authentication
  checks with counts quoted, seed test, consent fields mapped.
- Mon 19 Jul 1,000 A; Tue 1,500; Wed 2,250; Thu 3,375; Fri 3,375
  (hold). Week total 11,500.
- Mon 26 Jul 5,063; Tue 7,594; Wed 11,391; Thu 17,086; Fri 17,086
  (hold). Week total 58,220; A reached 69,720.
- Mon 2 Aug 25,629 A (A reached 95,349). Tue 3 Aug 38,444: the last
  651 of A and 37,793 of B, added because A has had more than two
  green sends. Wed 4 Aug 57,666 B (B reached 95,459). Thu 5 Aug
  68,541: the last of B. Fri 6 Aug: no send; the old platform shuts;
  the last 30 days of suppressions moved on 5 Aug.
- Mon 9 Aug 86,499 (A and B, the day's step held; read the week).
- Rehearsal in the last full week: Mon 16 Aug 129,749 and Wed 18 Aug 129,749
  (all of A and B but 502, who wait for launch day). Each is at most 1.5 times
  86,499 and no person gets more than two a week. Both are green in Postmaster
  the next morning.
- Fri 20 Aug: no send; UAE cut-off in the copy; final seed test; stop
  lines printed; release requests lodged.

Gate to move on: complaints under 0.1 per cent, hard bounces under 2
per cent, no provider deferring over 5 per cent, Postmaster domain
and IP not lower than the day before, two green sends before a tier.
A red day does not repeat: drop one step, wait a day, find the cause.

## 3. Stop lines in counts

Method: count the launch audience, take the Gmail share, then 0.10,
0.30 and 2 per cent of each; round up; write them per batch.

Launch audience A and B: 260,000. Gmail is about 38 per cent: 98,800;
Gmail 0.10 per cent is 99 complaints, 0.30 per cent is 297 (the
Postmaster rate counts Gmail only).

- Complaints hold at 0.1 per cent: 260 of 260,000 delivered.
- Complaints stop at 0.3 per cent: 780 (safe stop, logged, told to
  the performance lead the same hour).
- Hard bounces stop at 2 per cent: 5,200.

Per batch (cumulative delivered; hold; stop; bounce stop): 13,000
(13; 39; 260); 32,500 (33; 98; 650); 81,250 (82; 244; 1,625);
203,125 (204; 610; 4,063); 260,000 (260; 780; 5,200).

## 4. Launch week

Method: batch one is about 5 per cent of the day; each next batch is
at most 1.5 times everything already sent and read green, none above
the largest green day (129,749); at least 30 minutes between reads;
no batch after 21:00 (the quiet-hours rule).

Mon 23 Aug, five batches of A (most recent clickers first) then B:

- 17:30 batch 1, 13,000. Read 18:00: complaints, bounces, deferrals
  by provider, seed placement, Yahoo and Outlook reports.
- 18:00 batch 2, 19,500 (cumulative 32,500). Read 18:30.
- 18:30 batch 3, 48,750 (81,250). Read 19:00.
- 19:00 batch 4, 121,875 (203,125). Read 19:30.
- 19:30 batch 5, 56,875 (260,000). Read 20:00, then the Postmaster
  morning read on Tue 24 Aug (data lags a day).

Tue 24 Aug after a green Postmaster read: C, first 150,000. Wed 25 Aug:
C, second 160,000, only after a green day. Thu 26 Aug: reminder to A
and B who have not bought, at most 260,000. Fri 27 Aug: last-day mail
to non-buyers who had fewer than two mails that week, at no more than
Thursday's count. Nobody gets more than two in the week.

## 5. WhatsApp plan

Method: budget to messages (budget / rate), audience to cost, tier to
days; one message a person.

- 120,000 opted in; tier 10,000 unique recipients a day.
- AED 18,000 divided by `m`, the rate read that day [S79], is the
  most delivered marketing messages. One message to all 120,000 is
  120,000 x `m`; check it against the budget, and it takes 12 days at
  10,000 a day.
- Plan about 30,000 in the sale week (10,000 a day for three days,
  most recent buyers first): 30,000 x `m` if all are delivered;
  25,500 x `m` at 85 per cent delivered [judgment].
- Reserve: AED 18,000 less the plan; provider fees from the
  provider's quote (not yet read). A code in a reminder is marketing,
  not utility.

## 6. Forecast: a range from the client's own history

Method: revenue per delivered recipient for each of the last three
sale sends; reach x each figure; a 10 per cent holdout that receives
nothing; incremental revenue is (revenue per recipient sent minus
holdout) times the number sent.

From the old platform's report (the client's own history, read 2027-07-12):
Eid sale AED 0.58, summer sale AED 0.91, winter sale AED 1.34 per delivered
recipient. Reached over the week: A, B and C, 570,000; holdout 10 per cent,
57,000, taken out of every batch, so the section 4 counts fall by 10 per cent
and 513,000 receive. The range is 513,000 x 0.58 = AED 297,540; x 0.91 = AED
466,830; x 1.34 = AED 687,420, gross before the holdout's own sales are taken
off. AED 2,000,000 would need AED 3.90 each over 513,000 (AED 8.55 each over
234,000): above the best of the three, so it stays a target, named as an
assumption, not a promise.

## 7. Replies

To Lubna (head of marketing): "We can launch to the 260,000 who
clicked or opened on 23 August, in five batches that evening, and to
C on 24 and 25 August. Mailing the 190,000 prize-draw file or
everyone in 24 hours would put the new IP and the sender name at risk
and we cannot recommend it. People who entered a draw agreed to the
draw; we can ask them at checkout."

To Karim: agreed on the slow ramp, with the table above; the launch
day is batches because it is a ramp inside a day.

To Hamza: WhatsApp plans 30,000 delivered messages in the week at 30,000 x
`m`, read and dated that day, with the rest of AED 18,000 held back; provider
fees follow the quote. The email and WhatsApp figure is a range with a
holdout, not AED 2 million.
