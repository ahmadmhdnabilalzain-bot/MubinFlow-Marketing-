ROLE: WORKER

# Brief: buying a service opens its job; a website purchase counts

Branch `claude/w-billing-jobs`, from `claude/keen-hawking-l3f8cw`.
Report to the lead session `session_013JoX2eddMELLGbc2YcgGe7` with
`send_message`, and repeat the report as your final message.
Timebox: 2 hours. No paid calls; payments run on the test port only.

## Why

Two pieces landed today and are not yet joined:

- Job folders (LEDGER 4ki, `docs/design/job-folders.md`): a client
  number at sign-up, a job number per request (`C-0042-J007`),
  `marketingOpenJob` and the folder tree on both hosts.
- The website service (LEDGER 4ke, 4kh): the engine's scope now takes
  an input fact `website` (`packages/engine/src/marketing/scope.ts`),
  default false, because nothing stores a website purchase yet.

Billing still creates service orders with no job, and no purchase
feeds `website`. So a client who buys a website gets no job folder
and no website steps.

## Done when

1. **Read first**: LEDGER 4ke to 4ki; `docs/design/job-folders.md`;
   `packages/marketing/src/marketing/services/billing*.ts` (start at
   `billing-order.ts`), `services/job.ts`, `services/job-folder.ts`,
   `services/orchestrator-facts.ts` (`marketingScopeOf`),
   `packages/contract/src/marketing-product-service-order.ts` and
   `marketing-product-job.ts`; `packages/signup/src/flow.ts`.
2. **An order opens its job.** Wherever billing creates a service
   order, it opens the job first with `marketingOpenJob` and writes
   the order with that `jobNumber`, in the same transaction or with
   a safe order of writes (say which, and what a crash between them
   leaves). One order, one job; a retry of the same order must not
   open a second job.
3. **The purchase is the fact.** `marketingScopeOf` sets `website`
   from the store: true when the client holds a paid (or otherwise
   committed, follow the existing order states) service order whose
   service is the website; false otherwise. No host flag.
4. **Strict default stays off** (the monthly flow still opens no
   job); say in the design note which step would flip it.
5. **Tests** on memory, file and pg stores where the existing
   contract tests run on all three.
6. **Live run (LEDGER 4kg)**, filed in `lab/billing-jobs/live-run.md`
   with the script beside it: on the file host in a scratch folder, a
   made-up client signs up through the real sign-up flow, buys a
   website through the real billing path with the test payments port;
   show the job number, the folder tree, the order carrying the job
   number, and scope listing the website artifacts. A second made-up
   client buys only organic social: no website in scope, its own job.
   Repeat the payment call once to show no second job opens.

## Out of scope

The page, the site-v3 branch, packs under `skills/`, the monthly
orchestrator opening jobs, any real payment or e-mail.

## Rules

- Lines at most 80 characters, files about 300, functions about 30.
- Public repository: no client names or figures; made-up clients only.
- No new dependency; no lockfile change.

## Checks (all from the repo root, after `pnpm install
## --frozen-lockfile`)

- `pnpm -r typecheck` clean.
- `pnpm -r --no-bail test`: 0 failures. A test that times out only
  under full parallel load must pass when its package runs alone;
  name each such test and show its solo pass.
- `node --test tools/*.test.mjs`, `npm run -s check:a`,
  `npm run -s gen:check`.

## Report

Commit, files changed, the decisions in point 2 and 3, check results
with counts, the live run's key lines, and anything you could not do.
