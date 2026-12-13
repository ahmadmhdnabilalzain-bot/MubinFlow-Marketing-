# clv

Customer lifetime value for a client's order history. A Python job
(`py/`) fits two models with the pymc-marketing CLV module
(Apache-2.0, see `NOTICE`); a TypeScript wrapper runs it and checks the
answer with zod.

## What it gives

- BG/NBD: how often each customer buys and the chance they have left
  for good (probability alive).
- Gamma-Gamma: what an order is worth, for repeat buyers.
- For the next 28 to 730 days (default 365): expected orders and value
  per customer and for the whole known base, each with a 90 per cent
  interval. Totals are summed per posterior draw, so a total's range is
  not the sum of the ranges of its parts.
- RFM segments (best customers, loyal, big spenders, slipping, lapsed,
  recent and light), our own scoring in `py/rfm.py`: scores 1 to 4 for
  recency, order count and order value, ties sharing a score. Each
  segment shows its size, mean value and mean probability alive.
- `atRisk()` lists repeat buyers who have probably left, for a win-back
  message.
- A trust verdict, as in `packages/mix-model`. Too little history, too
  few customers, too few repeat buyers, a forecast longer than the
  history, an unsettled sampler (rhat above 1.05), divergent samples,
  order value that rises with order count, or an unstable order-value
  fit each give `do_not_trust`, with the reasons in plain words. Under 5
  weeks of history, under 20 customers, or no customer who bought
  twice is refused.

## What it does not give

- New customers: only people already in the history are forecast.
- Profit: value is revenue, not discounted, with no cost of goods.
- Cause: it reads past orders and knows nothing of price changes,
  campaigns or seasons that were not in the history. Do not use it to
  prove a campaign worked; that needs a lift test (`packages/lift`).
- A certain answer for one customer. Customer-level numbers are a
  guide to who to contact first, not a promise.

## Things to know when reading a result

- Orders by one customer on the same day count as one purchase.
- BG/NBD treats a customer with one order as still alive. Their
  probability alive is high however long ago they bought. Their value is
  the model's population average, which on the synthetic data runs a
  little above the true mean (heavy-tailed order values). Treat the
  one-order group as unknown, not as healthy.
- `orderValue` is the average over repeat buyers, each pulled towards
  the group by the model. Its range covers model uncertainty only.
- Pass a shop or CRM customer id, never an email address or phone
  number.

## Input

`{ transactions: [{customerId, date, amount}], currency, horizonDays }`.
Rows with an amount of zero or less (refunds, free items) are left out
and counted in `history.ignoredRows`.

## Run

```
python3 -m venv .venv && .venv/bin/pip install -r py/requirements.txt
CLV_PYTHON=$PWD/.venv/bin/python pnpm test
.venv/bin/python -m pytest py/tests
```

Without `CLV_PYTHON` the end-to-end tests in `tests/run.test.ts` do not
run (they need the Python packages); the schema and wording tests always
run. `fast: true` uses fewer draws, for tests and quick looks.

## Tests

Synthetic customers with known behaviour (`py/synth.py`: Gamma purchase
rates, Beta drop-out, Gamma-Gamma order values with a true mean of 120).
The model is fitted on 52 weeks and checked against the 13 weeks it did
not see: expected orders within 12 per cent of the real count, order
value within 8 per cent of the true mean. Also: a short history, a
forecast longer than the history and too few customers are flagged or
refused; refunds are left out. No network is used.
