# Worked example: a regulated launch chain and a change request

Sahaab Skin Clinic (fictional): a laser hair removal campaign for men
and women in Dubai, drawn from `roadmap-90d`. This is an excerpt of the
project plan (version 1), then the change request that moved it to
version 2.

## 1. The chain, version 1

Tracking was fixed on 15 January (booking events and call tracking
pass the test). Health advertisements need a licence number on the
approved material [S3] and the Dubai standard needs the medical
director's approval of content naming the clinic [S18]. The review
is planned at three working days, the figure on the Ministry page [S3];
Sahaab's licensing contact confirmed it in writing on 12 January.
Dr Reem reviews claims before filing.

| ID | Task | Owner | Days | Start | End | After |
|----|------|-------|------|-------|-----|-------|
| S1 | creative-brief | cd | 1 | 18 Jan | 18 Jan | |
| S2 | Copy AR, EN (12 ads) | cop | 2 | 19 Jan | 20 Jan | S1 |
| S3 | Design, 3 sizes | gd | 3 | 19 Jan | 21 Jan | S1 |
| S4 | Creative sign-off | cd | 1 | 22 Jan | 22 Jan | S2,S3 |
| S5 | Claim review, Dr Reem | cli | 3 | 25 Jan | 27 Jan | S4 |
| S6 | Health ad licence review | cli | 3 | 28 Jan | 1 Feb | S5 |
| S7 | Client approval, Faisal | cli | 3 | 28 Jan | 1 Feb | S5 |
| S8 | Trafficking | ppc | 1 | 2 Feb | 2 Feb | S6,S7 |
| S9 | Platform review | ext | 1 | 3 Feb | 3 Feb | S8 |
| S10 | Gate and go or no-go | pm | 1 | 4 Feb | 4 Feb | S9 |

Owners as in the Daleel example, plus gd Graphic Designer and pm
Project Manager. S6 is owned by the client's licensed contact with
the Account Manager preparing the filing; the review time is the
figure confirmed in writing (planned at 3 days [S3]).

- Critical path: S1 -> S3 -> S4 -> S5 -> S6 -> S8 -> S9 -> S10 (10
  working days, 18 January to 4 February).
- Buffer: 2 working days (Friday 5 February and Monday 8 February).
  Forecast live Thursday 4 February; committed Monday 8 February.
- The chain is hard at S5 and S6: nothing is spent on paid distribution
  until the licence number is on the ads. Production of all 12 ads
  runs before the filing, so a rejected claim costs rework only.
- Rule from the plan: any change to an ad after S6 starts creates a new
  filing task.

## 2. Change request CR-02 (Tuesday 26 January)

Request: during the claim review, Dr Reem asks to remove an outcome
claim ("clear in three sessions") from 3 of the 12 ads and to state the
doctor's consultation as the first step.

Classification: Major. It touches a regulated claim and moves the date.

Impact, in days:

- Copy fix for 3 ads, 1 day (Wednesday 27 January).
- Creative re-sign-off, 1 day (Thursday 28 January).
- Dr Reem re-review of 3 ads, 1 day (Friday 29 January).
- Filing of the 3 revised ads moves to 1 to 3 February; licence
  expected Wednesday 3 February; trafficking Thursday 4; platform
  review Friday 5; live Monday 8 February with zero buffer left.

Options (trade-off in one line each):

- **A** Hold one filing: all 12 ads live Monday 8 February; buffer
  is gone; any slip passes straight to the client's date.
- **B** Split: file the 9 unchanged ads on 28 January as planned,
  launch them Thursday 4 February; file the 3 revised ads on 1
  February, live Monday 8 February. Cost: two filings (two
  applications instead of one) and 2 Designer hours to prepare the
  second batch. The first batch starts the consultation drive 2
  working days earlier than option A.
- **C** Move the launch to Thursday 11 February: 3 days of buffer back;
  costs 3 days of the consultation drive: at AED 25,000 a month in
  media, about AED 3,400 of media not spent, which at the AED 260 target
  would have bought about 13 booked consultations.

Recommendation: B. The Account Manager takes it to Faisal and Dr Reem
the same day; Operations Manager signs off the extra filing effort.

Decision recorded: Tuesday 26 January 15:10, Faisal approves B. Plan
version 2 issued 27 January with "What changed: S5 to S10 split
into batches; first launch 4 February; second 8 February; buffer 2
days on batch 1, 0 on batch 2".

## 3. What the Project Manager checks at the gate (excerpt)

- Licence number on every ad in batch 1, and its dates cover the run.
- Phone number and WhatsApp link are the clinic's; booking tag fires.
- Arabic text passes the Arabic gate and the attested-usage check
  (`../../gulf-reader/frameworks/attested-usage.md`); prices match the clinic's
  list.
- Nothing about results promised; before-and-after imagery absent.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
