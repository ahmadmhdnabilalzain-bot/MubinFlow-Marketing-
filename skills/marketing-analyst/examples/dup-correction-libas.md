# Worked example: Libas Boutique, a correction and its daily check

Client: Libas Boutique (fictional Dubai fashion store). Figures
invented. Method: step 5 of the duplicate-event test in
[platform vs analytics](../frameworks/platform-vs-analytics.md) and
the daily check in [anomaly alerts](../playbooks/anomaly-alerts.md).

## The correction, and its limits
Meta reported 1,540 purchases in a week; the shop's order system
held 1,060. The browser and server events carried no shared id on the
checkout page. 1,540 / 1,060 = 1.45. The first fix: divide Meta
purchases by 1.45 until the tag owner adds the id.
Limits, written next to the corrected figure:
- It is an average. The ratio moved from 1.2 to 1.7 across the week.
- It is uneven across campaigns: retargeting double counts more than
  prospecting, so campaign-level corrected figures are not reliable.
- It cannot repair events with no shared id: the WhatsApp checkout
  link orders carry no browser event at all.

## The daily ratio check
Levels quoted from the claim-ratio row of "Tolerances" in the
measurement pack's data-quality checklist: amber above 1.3, red above
1.5. Each morning, before 10:00 Gulf time, for the day before:

    node skills/marketing-analyst/scripts/pull-checks.mjs dup-ratio \
      --platform 240 --orders 180 --amber 1.3 --red 1.5
    240 / 180 = 1.33   excess over orders: 60   level: amber

| Day | Platform | Orders | Ratio | Excess | Level |
|---|---|---|---|---|---|
| 10 Dec | 240 | 180 | 1.33 | 60 | amber |
| 11 Dec | 300 | 190 | 1.58 | 110 | red |
| 12 Dec | 184 | 180 | 1.02 | 4 | green |

- Owner: Marketing Analyst runs it; Performance Lead reads amber in
  the daily note; the tag owner (the client's authorised user) is
  asked for the shared id by 17 December.
- Stop rule: red on two days running stops any quote of platform
  return to the client; amber on three days running goes to the
  Account Manager.
- Decision basis: backend orders and the blended return until the id
  is fixed. Budget moves wait for them.

## The record
Instruction: "Decide on backend orders and blended return until the
shared id is live." Given by the Account Manager, 13 December 2026, in
the hand-off note. Re-check the factor each Monday; remove the
correction when three weeks of daily checks read green.
