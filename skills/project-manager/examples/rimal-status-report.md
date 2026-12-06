# Status report (`status-report`)

- Client: Rimal Roastery (fictional)
- Version: v1, 2027-03-01
- Period: 2027-02-22 to 2027-02-26
- Report number: 9
- Author: `project-manager`
- Status: in review
- Built from: `project-plan` v2, `task-log` v9

Eid gifting campaign. Ramadan is estimated to have begun about
2027-02-08 and Eid al-Fitr to fall on 2027-03-09 or 2027-03-10, by month
length; they are estimates until announced, from
[the UAE market pack](../../uae-market/SKILL.md). The plan holds
2027-03-09 to 2027-03-12 as non-working.

## Overall

- Issued: 2027-03-01 12:00, Gulf Standard Time
- Colour: amber. The gift campaign is forecast to go live on
  2027-03-03 against the committed 2027-03-01; the two days late use
  most of the buffer, and one red item needs a decision today.
- Committed date 2027-03-01; forecast date 2027-03-03; gap 2 working
  days. Date at the 85th percentile: 2027-03-04.
- Buffer: 4 days, 3 used (75 per cent), with 80 per cent of the
  critical path done. Last report: 1 of 4 used.
- Trend: worsening. The calendar buffer before Eid (two working days
  before the estimate, from 2027-03-05) is intact.

## Red and amber items

- T31 Arabic email flow copy: owner `copywriter`; colour red. Cause:
  client input (voice approval) 3 working days late. Impact: the flow
  is not scheduled, and the send slot of 2027-03-03 is at risk. Action:
  `account-manager` calls Layla on 2027-03-01; decision 1 below.
  Escalation level reached: 2.
- T26 gift-box product page: owner `web-developer`; colour amber.
  Cause: product photos arrived 2 working days late from Omar. Impact:
  page live on 2027-03-02; the paid build and tracking test wait for
  it. Action: photos are in; QA at 14:00 on 2027-03-01, tracking test at
  10:00 on 2027-03-02.
- T28 Meta evening ad set: owner `ppc-specialist`; colour amber. Cause:
  waits for T26. Impact: ads live on 2027-03-03. Action: build started
  on the old page as a draft; swap the link after T26.

## Progress

- Delivered: 14 items. In review: 5 (`creative-director` 3,
  `account-manager` 2; oldest 1.5 days). Started: 6. Due next period: 9.
- Throughput 14 items. On-time 11 of 14 (79 per cent): amber, the first
  week under 80. Rework 3 of 13 reaching sign-off (23 per cent).
- Copy class (10 items in four weeks): median cycle 2.0 days, 85th
  percentile 3.5 days. Design class: 4 items, too few for a percentile.
  Oldest item in progress: T31, 6 days, over the 3.5 days: amber from
  age alone.
- Capacity: `creative-director` 19 of 22 hours next week (86 per cent);
  all others under 80 per cent.
- Next milestones: T26 live 2027-03-02; paid campaign live 2027-03-03;
  gift flow scheduled 2027-03-03. Holidays: Eid al-Fitr from 2027-03-09
  as an estimate.
- Alerts sent: 2027-02-22 09:30 digest, T26 photos overdue (photos came
  on 2027-02-25); 2027-02-24 10:00, T31 blocked 1 day (reminder sent);
  2027-02-26 09:30, T31 red, `operations-manager` informed.

## Open items

| Item | Owner | Due |
|------|-------|-----|
| decision 1: voice sample or Arabic after Eid | Layla, founder | 2027-03-02 |
| decision 2: developer capacity on 03-02 | `operations-manager` | 2027-03-01 |
| blocked T31: voice approval, 3 days late | `account-manager` | 2027-03-03 |
| risk R4 gift-box page late (6): triggered | `web-developer` | 2027-03-02 |
| risk R6 COD returns over 12% (4) | `account-manager` | 2027-03-05 |

Decision 1 consequence if late: the Arabic flow misses the pre-Eid
week, which the plan expects to hold 22 per cent of gift orders
[judgment]; the alternative ships English on 2027-03-03 and Arabic on
2027-03-15. Change request CR-03 (a TikTok gift reel) was not accepted
on 2027-02-25: the trade-off was 6 Designer hours or 1 day of delay.

## Hand-off

| To | What they do next | By |
|----|-------------------|----|
| `account-manager` | Edit the client version; call Layla | 2027-03-01 |
| `operations-manager` | Take decisions 1 and 2 | 2027-03-01 |
| `web-developer` | QA the gift-box page at 14:00 | 2027-03-01 |
