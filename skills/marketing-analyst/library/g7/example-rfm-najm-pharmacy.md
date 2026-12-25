# Example: customer groups, Najm Pharmacy (invented)

Invented business: a three-branch pharmacy chain in Abu Dhabi with a
loyalty app. All figures are invented.

Question: who should get the winter refill reminder and who is slipping
away?

1. Data check: 18,400 loyalty members; 612 duplicate pairs found after
   normalising Arabic spellings and phone numbers; merged where the
   mobile matched ([Arabic name matching](arabic-name-matching.md)).
2. Consent: 14,900 members agreed to WhatsApp and email; only those are
   listed. The client's adviser confirmed the lawful basis for refill
   reminders. The
   pharmacy sends them; we only build the list.
3. RFM over 12 months, quintiles ranked first: seven groups. Champions
   12 percent of members, 41 percent of revenue; At risk 9 percent, 14
   percent of revenue; Bought once 31 percent.
4. Model: churn defined as no purchase in the next 120 days for members
   active now (usual gap 70 days). Logistic regression on a time split:
   AUC 0.78, top-decile lift 3.1, Brier 0.12, calibration within 2
   points. Rule list "no purchase in 100 days" had top-decile lift 2.4.
5. Holdout: 10 percent of At risk kept out of the reminder.
6. Result after 4 weeks: reminder group returned 19.5 percent, holdout
   14.0 percent; extra 5.5 points on the 1,206 reminded members (9
   percent of 14,900, less the holdout) = about 66 extra returners.
7. Why not clusters: only five usable features and RFM already
   separated behaviour; why not uplift: a holdout existed only after
   this send.

Quality gate: each segment has size, profile and action; holdout set
before sending; list limited to segment code and WhatsApp number.
