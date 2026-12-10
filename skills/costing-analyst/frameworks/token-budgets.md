# Token budgets

Use to size Claude cost for each agent run. These are planning
figures [judgment]: no run log exists yet to measure from. Replace
them with the mean of the last ten logged runs of the same task as
soon as the log has them ([variance](../playbooks/monthly-variance-check.md)).

## What a run is
One agent doing one task on one post: it loads its pack files (input),
reads the brief and prior work (input), writes its result (output).
Input is priced at the model's input rate with no cache credit
(conservative). Revisions are in the multiplier below.

## Budgets per run, thousands of tokens (input / output) [judgment]
Shared by every post:
- Copywriter, Arabic and English: 40 / 4.
- Arabic Language Editor: 30 / 3.
- Gulf Arabic Reader: 30 / 2.
- Creative Director review: 30 / 2.
- Quality Reviewer: 30 / 2.
- Social Media Manager, up to three platforms: 20 / 1.5.
Added by type:
- Picture: Graphic Designer 40 / 3; Generation Specialist 50 / 5.
- Carousel: Graphic Designer 40 / 5; Generation Specialist 50 / 8.
- Film: Generation Specialist 60 / 8; Film Editor 40 / 4; Sound
  Designer 30 / 3; Colourist 30 / 2; Compositor 30 / 3.
Monthly, once per client:
- Strategist 60 / 8; Marketing Analyst 80 / 8; Account Manager 40 / 4;
  Operations Manager 30 / 3; Creative Director direction 50 / 5.

## Revision multiplier
Multiply every run by 1.3: three runs in ten are sent back once for a
revision of the same size [judgment]. The Creative Director, Reviewer
and Editor loops are where the revisions fall.

## Cost of one run (Fable 5.2, rates in the [rate card](rate-card.md))
Cost = (input k x 8 + output k x 40) / 1,000 x 1.3, in USD.
Worked: Copywriter 40 / 4: (320 + 160) / 1,000 = 0.48; x 1.3 = USD
0.624. A picture post's shared runs plus its own: about USD 4.0; a
film post's: about USD 5.6 [judgment].

## When a different model is used
A worker briefed on Sonnet 5.5 costs about a quarter per token
(input 2, output 10 [S1]); price that line at its own model and say
which. Never assume a cheaper model than `org/runtime.json` gives.

## Failure modes
- A budget copied for a different pack size: pack files grow; re-read
  the pack file count when a pack changes by a third.
- Output tokens under-counted for Arabic: Arabic text takes more
  tokens than English [unverified]; the Copywriter and Editor budgets
  already assume both languages.
- Caching assumed without a log: the saving is real but unproven here.
