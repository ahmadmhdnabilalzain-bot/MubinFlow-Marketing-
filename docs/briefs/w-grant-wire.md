ROLE: WORKER

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch from `claude/keen-hawking-l3f8cw`; push only to the branch in
your start message. No pull request. Time limit: 4 hours.

Read LEDGER 4lm, 4lo, 4lc, 4kg, 4fq, 4kl first. The ledger is what
the owner wants; your job is to make the code do it. Agents decide
content; code enforces order and gates. Every rule you add has a
test that fails when the rule breaks: plant the fault, record the
failure, remove it, see it pass. File proofs and a live run (real
tool, realistic case, same day) in `lab/<branch-name>/`. Paid calls
only through `tools/lib/usage.mjs`, internal job, cap given below.
Lines at most 80 chars, files about 300 lines, functions about 30.
British spelling, UAE only, no compliance or regulator claims, no
client names. Exports in packages start with marketing/Marketing/
MARKETING_.

Checks: `pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`npx vitest run` in each package changed (apps/web: add
`--exclude "tests/e2e/**"`), `node --test tools/*.test.mjs`,
`npm run -s check:a`, `npm run -s gen:check` (fix: `npm run gen`),
`node tools/check-lines.mjs`, validate-pack for any pack changed.

If the brief is wrong or a needed file is out of scope, stop that
part and say so in the report. Do not ask the owner.
Report: branch and commit, what now works, tests and planted
faults, live run output path, cost, what is left.


# w-grant-wire: the client's one link really lets the agent set DNS

Read also LEDGER 4mb (all addenda), 4lo, 4lx (agents on every node).

## Where things are

packages/domain-connect has the grant gate (`marketingOpenGrant`,
`marketingAuthorise`, `marketingRecordChange`, `marketingRevoke`,
`marketingCloseGrant` in grant.ts and check.ts), the route
(`marketingRoute`: Cloudflare scoped-token link, GoDaddy delegate
invite, Domain Connect once onboarded) and the hosting seam
(`marketingHostingNext` in hosting-next.ts, called by apps/web
job-delivery). Nothing in the flow calls the grant functions: the
client is shown a link, and nothing happens after it.

## Goal 1: Cloudflare, end to end

The client follows the scoped-token link, makes a token limited to
their zone's DNS, and gives it back on the job page in a secret field
(never the chat, never logged): seal it with the Secrets port as the
pay-stripe package does. Then, in code:

- `marketingOpenGrant` records the grant (scope records + hosting,
  the hours the client chose, or open-ended);
- a Cloudflare adapter (Cloudflare's own API pages, cited in the file
  header: verify token, list zones, list/create/update DNS records)
  makes only the changes `marketingAuthorise` allows: A @ and CNAME
  www to our host, nothing else, never mail records;
- every change logged by `marketingRecordChange`;
- then `marketingSiteCheck`; problems in plain words through
  `marketingPlainProblems`; when all is right, `marketingCloseGrant`
  and `marketingRevoke`, and the client is told the token can be
  deleted (with the exact place in Cloudflare to do it).

## Goal 2: GoDaddy delegate and the others

GoDaddy's delegate access is a person logging in; the agent cannot
use it. Say so in code: for GoDaddy the route is the guide (already
served) unless a GoDaddy API key route is documented on GoDaddy's own
pages for a delegate; read them, cite them, and only build it if the
pages support it. Otherwise the route is guide + "I have done this".

## Goal 3: agents named on every client step (LEDGER 4lx)

The chart reads which agent receives or checks each client action
from code. Today sign-up, payment, the hosting answer and the guide
name none (`by: {kind, id}` only for the person). Name them in code
from the roster (org/): the account manager receives the sign-up,
watches payment and receives the hosting answer; the web developer
prepares the connection and serves the guide; the grant gate's
changes are made by the web developer agent. A constant per step,
used by the step's code and asserted by a test, so the chart can
probe it.

## Tests and live run

Scripted Cloudflare API for tests: token verify fail, zone not in
grant, change outside scope refused, mail refused, expired grant
refused, revoke after success. Planted fault for each.
Live: no DNS is changed on any real domain without the owner. Run
read-only against Cloudflare's API with a token if one is in the
environment; if none, say so and file the scripted run. Do not ask
for a key.

## Out of scope

The chat and adjustments (w-adjust-guide), Arabic gate (w-arabic),
Stripe (w-stripe-checkout), the chart, the council. apps/web
job-delivery.ts is shared with w-adjust-guide: keep your changes to
the hosting part and merge keen-hawking often.

Budget: no paid model calls expected; no cap (LEDGER 4md).
Branch: claude/w-grant-wire.
