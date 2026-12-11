# mix-model

A marketing mix model for a client's spend and revenue history. A
Python job (`py/`) fits it with pymc-marketing (Apache-2.0, see
`NOTICE`); a TypeScript wrapper runs it and checks the answer with zod.

## What it gives

- Contribution of each channel to revenue, and the baseline.
- Return on spend per channel, each with a 90 per cent interval.
- Adstock (how long an ad keeps working) per channel.
- A budget re-allocation for the next 30 days with the expected gain,
  its interval and the chance the move helps. If that chance is under
  80 per cent the action is `hold`.
- A trust verdict. Under 26 weeks of data, an unsettled sampler,
  divergent samples or a channel whose spend barely varies all give
  `do_not_trust`, with the reasons in plain words. Fewer than 8 weeks is
  refused.

## What it does not give

It reads history, so it shows association, not cause. A lift test
(`packages/lift`) is the check on a result that will move real money.
The re-allocation is a steady-state view: it ignores the weeks a new
split takes to settle, and each channel moves at most half to double.

## Input

`{ spend: [{date, network, spend}], revenue: [{date, revenue}],
currency }`. The spend rows match the ad-report `DailySpend` row
(`claude/r52-ar1`) in the fields used here, so a joined set of those
rows can be passed in; the type is defined locally until that package
is on the base branch. Campaign rows for one channel and day are summed.

## Run

```
python3 -m venv .venv && .venv/bin/pip install -r py/requirements.txt
MIX_MODEL_PYTHON=$PWD/.venv/bin/python pnpm test
.venv/bin/python -m pytest py/tests
```

Without `MIX_MODEL_PYTHON` the end-to-end tests in `tests/run.test.ts`
do not run (they need the Python packages); the schema and wording tests
always run. Tests use synthetic data with known effects and no network.
