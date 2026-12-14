# Worked example: chance-corrected agreement (Burj Lane Studio, Dubai)

Invented agency, invented figures. Use it with the Error log in
[quality system](../playbooks/quality-system.md).

**Case.** Two reviewers, Reviewer A and Reviewer B, each coded the
cause of the same 41 rework items from November, blind to each other.
Six cause codes: brief, copy, design, data, build, publish. The
quality lead wants to rank causes and fix the top one.

## Step 1. Same items

Both lists cover items 1 to 41. Done.

## Step 2. The counts

| A said | B said | Items |
|---|---|---|
| brief | brief | 21 |
| copy | copy | 7 |
| design | design | 1 |
| publish | publish | 1 |
| data | data | 1 |
| brief | copy | 5 |
| copy | brief | 4 |
| build | copy | 1 |

Raw agreement = 31 / 41 = 0.756. It looks comfortable.

Chance: A used brief 26, copy 11, design 1, publish 1, data 1, build 1
times; B used brief 25, copy 13, design 1, publish 1, data 1. Expected
by chance = (26 x 25 + 11 x 13 + 1 + 1 + 1) / 41^2 = 0.474. Two codes
carry almost every item, so two coders guessing would agree about
half the time.

```
node scripts/agreement-kappa.mjs nov-codes.csv
n 41
raw agreement 0.756
chance agreement 0.474
kappa 0.537
verdict: not reliable (below 0.6: fix the codes before ranking causes)
disagreeing items: 32, 33, 34, 35, 36, 37, 38, 39, 40, 41
```

## Step 3. Read kappa, not the raw figure

Kappa is 0.54: below about 0.6 the codes are not yet reliable. The
ranking "brief is the top cause, 63 per cent" is not acted on. The
nine disagreements are all brief against copy, plus one build.

## Step 4. Fix the codes, then re-code

The nine items show the confusion: a brief that was complete but not
read was coded "copy" by one reviewer and "brief" by the other.
Definitions: **brief** means the brief lacked a fact the writer
needed; **copy** means the fact was in the brief and the writer missed
it. Build joins publish ("release error"). A new sample of 30 items in
December is coded blind again. Invented result for the log: raw 0.87,
chance 0.41, second kappa 0.78. Only now is the cause ranked, and one
fix chosen with a metric and a read date.
