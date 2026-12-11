# Launch send plan: Mirsaal Home, "Ramadan Week" (fictional)

- Client: Mirsaal Home, UAE and GCC home retailer (fictional)
- Version: v1, 2027-01-11
- Author: `crm-email-specialist`
- Status: draft for sign-off by `performance-lead`
- Release: the client's authorised user releases each send below
  (LEDGER 4a); the agent sends nothing
- Playbook: [launch send](../playbooks/launch-send.md)

## 1. The list, split by evidence

1,820,000 contacts in the old platform.

- A, clicked in 90 days: 212,000
- B, opened (not Apple Mail alone), no click: 301,000
- C, active in 12 months, neither: 520,000
- D, dormant over 12 months: 277,000
- E, 2022 partner file, no wording: 360,000
- F, hard-bounced or invalid: 150,000
- Check: 212,000 + 301,000 + 520,000 + 277,000 = 1,310,000
  consented; plus 360,000 and 150,000 = 1,820,000.

Decisions: E is not mailed. A partner sale carries the partner's
terms, not ours, and a "send once to ask" is a marketing message.
Re-permission runs at checkout, on site, in store, in the app, each
storing source, date and wording. F is suppressed before any send.
D stays out of the launch; a re-engagement of up to three mails, then
sunset, starts after 8 March.

## 2. Day-by-day ramp, 25 January to 26 February

New dedicated IP on the existing `news.` subdomain: domain history
kept, so the ramp starts at step 2 on tier A. Figures are distinct
recipients that day. Growth at most 50 per cent a day; Friday holds;
a tier is added after two green sends.

- Prep, 11 to 22 Jan: suppression import, DNS and authentication
  checks with counts quoted, seed test, consent fields mapped.
- Mon 25 Jan 1,000 A; Tue 1,500; Wed 2,250; Thu 3,375; Fri 3,375
  (hold). Week total 11,500.
- Mon 1 Feb 5,063; Tue 7,594; Wed 11,391; Thu 17,086; Fri 17,086
  (hold). Week total 58,220; A reached so far 69,720.
- Mon 8 Feb 25,629 A; Tue 38,444 A; Wed 57,666 A (A reached
  191,459). Thu 11 Feb 86,499: the last 20,541 of A and 65,958 of B,
  added because A has had more than two green sends. Fri 12 Feb 86,499
  B (hold). The old platform shuts on 12 Feb; the last 30 days of
  suppressions moved on 11 Feb.
- Mon 15 Feb 129,749 B (B reached 282,206). Tue 16 Feb 194,624:
  the last 18,794 of B and 175,830 of A. Wed to Fri: no send, read the
  week; this is the largest green day, 194,624.
- Tue 23 Feb 256,500 (A 106,000, B 150,500); Thu 25 Feb 256,500 (the
  other halves). Each at most 1.5 times 194,624 (291,936).
- Fri 26 Feb: no send; GCC delivery cut-off in the copy; final seed
  test; stop lines printed; release requests lodged.

Gate to move on: complaints under 0.1 per cent, hard bounces under 2
per cent, no provider deferring over 5 per cent, Postmaster domain
and IP not lower than the day before, two green sends before a tier.
A red day does not repeat: drop one step, wait a day, find the cause.

## 3. Stop lines in counts

Launch audience A and B: 513,000. Gmail is about 46 per cent:
about 235,980; Gmail 0.10 per cent is 236 complaints, 0.30 per cent
is 708 (Postmaster rate counts Gmail only).

- Complaints hold at 0.1 per cent: 513 of 513,000 delivered.
- Complaints stop at 0.3 per cent: 1,539 (safe stop, logged, told to
  the performance lead the same hour).
- Hard bounces stop at 2 per cent: 10,260.

Per batch (cumulative delivered; hold; stop; bounce stop): 30,000
(30; 90; 600); 75,000 (75; 225; 1,500); 165,000 (165; 495; 3,300);
315,000 (315; 945; 6,300); 513,000 (513; 1,539; 10,260).

## 4. Launch week

Ramadan evening: email after iftar. Mon 1 Mar, five batches of A
(most recent clickers first) then B, each at most 1.5 times
everything already sent and read green.

- 20:30 batch 1, 30,000. Read 21:00: platform complaints, bounces,
  deferrals by provider, seed placement, Yahoo and Outlook reports.
- 21:00 batch 2, 45,000 (cumulative 75,000). Read 21:30.
- 21:30 batch 3, 90,000 (165,000). Read 22:00.
- 22:00 batch 4, 150,000 (315,000). Read 22:30.
- 22:30 batch 5, 198,000 (513,000). Read at midnight, then the
  Postmaster morning read on Tue 2 Mar (data lags a day).

Tue 2 Mar after a green Postmaster read: C, first 260,000. Wed 3 Mar:
C, second 260,000, only after a green day. Thu 4 Mar: reminder to A
and B who have not bought, at most 513,000. Fri 5 Mar: last-day mail
to non-buyers who had fewer than two mails that week, at no more than
Thursday's count. Nobody gets more than two in the week.

## 5. WhatsApp plan

- 240,000 opted in; tier 10,000 unique recipients a day.
- AED 40,000 at AED 0.2115 buys at most 189,125 delivered marketing
  messages. One message to all 240,000 is AED 50,760, over by AED
  10,760, and takes 24 days at 10,000 a day.
- Plan about 50,000 in the launch week (10,000 a day, most recent
  buyers first): AED 10,575 if all are delivered; about AED 8,988.75
  at 85 per cent delivered [judgment]. One message a person.
- Ask Meta for the tier rise now; reserve AED 29,425; provider fees
  from the provider's quote (not yet read). A code in a reminder is
  marketing, not utility.

## 6. Forecast: a range, not AED 9 million

Revenue per delivered recipient is the number. From the old
platform take the last three sale sends: revenue per recipient for
each. Hold out 10 per cent of A, B and C (103,300 of 1,033,000) who
receive nothing; incremental revenue is (revenue per recipient sent
minus holdout) times the number sent.

AED 9,000,000 over 1,033,000 reached is AED 8.71 each, and AED
17.54 each over 513,000. Illustrative only, to be replaced by the
client's own history: at AED 0.80, 1.10 and 1.60 each the range
is AED 826,400, 1,136,300 and 1,652,800. AED 9 million stays a
target, named as an assumption, not a promise.

## 7. Replies

To Zainab (CMO): "We can launch to the 513,000 who clicked or opened
on 1 March, in five batches that evening, and to C on 2 and 3 March.
Mailing all in 24 hours, or the 360,000 partner contacts, would put
the new IP and the sender name at risk and we cannot recommend it. A
partner's customers are not ours to mail; we can ask them at
checkout."

To Imran: agreed on the slow ramp, with the table above; the launch
day is batches because it is a ramp inside a day.

To Faisal: WhatsApp fits at about AED 10,575 for 50,000 delivered
messages in the week and AED 29,425 held back; provider fees follow
the quote. The email and WhatsApp figure is a range with a holdout,
not AED 9 million.
