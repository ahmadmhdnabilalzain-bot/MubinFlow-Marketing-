# @payroll/marketing-watch

What the operator sees of the machine: health as data, alerts raised
by rules, a notifier port, and logs that carry ids only.

## Health

`HealthPort.read(now)` answers a `HealthSnapshot`: queue depth and the
oldest unit by kind (with each kind's bound), runs by state, failures
of the last day with a cause code, each vendor key's use of its minute
and day limit (with the page and date the limits were read, and any
"slow down" until), cost today by client and by vendor against
budgets, connector grants with their end, and each client's daily read.
`src/view.ts` derives what a screen shows (failures by cause in the
hour and day, late units, a vendor's state, lapsing grants, one
client's slice). `scriptedPort`, `quietDay`, `scriptedDay` and
`unjoinedHealth` are the stand-ins.

### What part Q must supply

A `HealthPort` over its tables: units waiting by kind (`depth`,
`oldestSince`, `boundMs`, `personFacing`); run states; the last
hour's finished and failed counts; failures with `client`, `unit`,
`kind`, `cause`; the vendor counters; the cost records with budgets;
grants; the daily-read records. It must give a client's ids and
counts only, never a client's words. Where it is not ready it answers
`not-connected`, and the console says so.

## Alerts

Rules are data (`DEFAULT_RULES`): a unit waiting past its bound, a
failure rate, a client or vendor budget at 80 and 100 percent, a
vendor refusing, a grant lapsing in seven days. `evaluate` gives
causes, each with a key that stays the same while the cause does.
`watchPass` reads health, raises the causes not yet in the
`AlertBook` (memory, or `kvBook` over any key-value store), sends each
through the notifiers, and retries a failed send up to three times
without raising again. `webhookNotifier` posts JSON to an address read
from the host's secret `watch-webhook-url`, with the key from
`watch-webhook-key` in the `Authorization` header after `Bearer`;
neither is ever in an address, a log or an error. With the address
missing it refuses `not-connected` and names the secret.
`scriptedNotifier` is the test one.

## Logs

`createLogger(sink, now)`: one JSON line with `client` and `unit`
always present. Fields that name content (text, body, caption, name,
token, key…) are dropped; values that look like a secret are replaced
by `[redacted]`; long strings are cut. `tests/log.test.ts` greps the
output and the sources for both.
