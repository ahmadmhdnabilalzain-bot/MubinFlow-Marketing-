# w-broker-screens: real screens of MubinFlow - Insurance Brokers

Date: 17 Dec 2026. Branch claude/w-broker-screens. No paid calls, cost 0.

## Where the pictures are

`lab/client-zero/tree/clients/C-0001/jobs/C-0001-J001-website/media/
product-screens-broker/`: 14 screens, desktop (1440 wide) and phone
(390 wide), 28 PNGs, named `<screen>-<size>.png` like the Marketing
set, plus `inventory.json` in the same shape (added fields:
`product: "insurance-brokers"`, `marked: true`). Tall pages stop at
2200 px (desktop) or 2600 px (phone); the clients list stops higher so
it shows company rows only.

## How the app was run

The platform (ahmadmhdnabilalzain-bot/MubinFlow, public, commit 58e0dab,
cloned read-only beside this repo) ships a browser-only demo in
apps/web: no backend, no secrets, fictional data from
`@payroll/demo-data`. Nothing in the platform repo was edited.

```
pnpm install --frozen-lockfile --filter @payroll/web...
cd apps/web && npx vite build
npx vite preview --port 4173
NODE_PATH=$(npm root -g) node lab/w-broker-screens/capture-broker.mjs \
  http://localhost:4173 <outDir>
```

Company: "Sahra Demo Insurance Brokers" (`?tenant=sahra&reset=1`),
signed in at the brokerage door as the principal broker. The demo's
"today" is Tuesday 27 October 2026. Every insurer, company and
vehicle is marked Demo; emails end `.demo.example`; phones use the
555 pattern. The app's own top bar says "MubinFlow demo: fictional
data". Each picture also carries a yellow "Example" mark (top right),
added at capture; the script throws if the mark is not visible.

## What each screen shows

- broker-home: book at a glance, renewals due, needs attention, to-do
- broker-clients: client records (companies first), filters
- broker-client-360: one company client: policies, renewals, invoices
- broker-policy: one group medical policy: facts, invoices, endorsements
- broker-renewals / broker-renewals-list: renewals desk and list
- broker-quotes: quotations list; broker-quote-compare: three insurers
  side by side with the recommended one; broker-quote-new: the builder
- broker-claims-desk: claims with the insurer, what to send, who to call
- broker-motor-claim: one motor claim in garage repair
- broker-tasks: the inbox (reminders and task list)
- broker-overdue-premiums: overdue premium invoices
- broker-commission-statements: insurer commission statements

## Checks and planted faults (proofs/)

- tools/broker-screens.test.mjs (3 tests): full set, widths, Example
  mark, example-only contact details. Pass: proofs/pass-after-restore.txt
- Fault 1, mark not injected: capture fails on every screen
  (proofs/fault-no-mark.txt). Fault 2, inventory says unmarked: test
  fails (proofs/fault-test-unmarked.txt). Both removed, both pass again.
- node --test tools/*.test.mjs 2099 pass; check:a, gen:check,
  check-lines pass. No package changed, so no typecheck or vitest run.

## Eyes-on check, and one open point for the lead

I looked at every desktop and phone picture. No real company, phone,
email, licence number or Emirates ID is shown (the ID is masked). The
open point: the platform seed uses invented personal names that are
not marked Demo, so a reader cannot tell them from real people. They
appear in: the signed-in seat (Yousef Al Hammadi), contact persons
(Khalid Hashmi), staff (Jerome Castillo, Daniel Whitfield), quote and
claim and overdue rows (Daniel Malik, Mohammed Mansoor, Anand Nasser,
Faisal Barakat and others), endorsement rows. I chose company clients
for the client, policy and claim pages to keep them to a minimum, but
did not edit pixels or text. If the owner wants only plainly-example
names, the platform seed needs renaming (out of scope here).

## Left

Customer and company doors (client app, fleet, group medical) and the
online quote journey were not taken: the brief named the broker's
desk. The platform's docs/broker/look/d3 has 54 older screens of them.
