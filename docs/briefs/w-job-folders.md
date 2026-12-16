ROLE: WORKER

# Brief: a folder per client, a sub-folder per job

Branch `claude/w-job-folders`, from `claude/keen-hawking-l3f8cw`.
Report to the lead session `session_013JoX2eddMELLGbc2YcgGe7` with
`send_message`, and repeat the report as your final message.
Timebox: 3 hours. No paid calls.

## Goal (LEDGER 4ki, read it and 4kh, 4kf, 4kg)

Sign-up creates a client and its folder; each request opens a job
with a readable number; everything a job produces is filed under it
with an append-only history. Today the Store keeps records by client
(`MarketingClientId`), `MarketingServiceOrder` is one order of a
service, and `MarketingAgentRun` ties to a client and a task, not to
an order; there is no job number a person can read and no single place
that shows one job's whole history.

## Done when

1. **Read first**: `packages/contract/src/marketing-product-*.ts`
   (signup, service-order, request, agent, documents),
   `packages/marketing/src/marketing/ports/collections.ts` and
   `store.ts`, `packages/signup/src/`, `packages/host-file/src/` and
   `packages/host-pg/src/` (both hosts must behave the same), and
   `org/step-record.json` on branch `claude/w-website-flow` (fetch it;
   it may still change). Write `docs/design/job-folders.md` (at most
   about 120 lines): what exists, what you add, and why.
2. **Numbers.** A client number given at sign-up (for example
   `C-0042`) and a job number per request under it (`C-0042-J007`),
   never reused, readable in every report. Keep the internal ids.
3. **The job.** A service order is a job: it carries its job number
   and title. Tasks, agent runs, stored documents, media, cost
   entries, step records and live test runs carry the job they belong
   to (optional where old data has none, required for new writes;
   refuse a new write without it).
4. **The history.** An append-only job history: one entry per event
   (job opened, step started, point raised, answered, closed, version
   saved, review filed, test run, cost, sign-off, client approval,
   delivered), with time, who (agent, person or client) and what.
5. **The folder.** A function that gives one job as a folder tree and
   one that gives a client's folder (all its jobs). On the file host,
   write it to disk as:
   `clients/C-0042/profile.json`,
   `clients/C-0042/jobs/C-0042-J007-website/order-file/`,
   `.../steps/<step>/v1/`, `.../steps/<step>/record.json`,
   `.../reviews/`, `.../tests/`, `.../media/`, `.../costs.json`,
   `.../history.jsonl`. The Postgres host gives the same tree from its
   tables. Sign-up creates the client folder.
6. **Tests** for numbering, refusals, history order, and both hosts.
7. **Live run (LEDGER 4kg)**, on the file host in a scratch folder
   outside the repository: sign up a test client through the real
   sign-up flow, open a website job, file a step with one review point
   raised, answered and closed, a version, a review, a test run and a
   cost; then open a second job (a social media service) for the same
   client. Print the folder tree and the website job's history. File
   the printout in `lab/job-folders/live-run.md` with expected and
   actual. Fix and re-run anything that fails.

## Scope

In: `packages/contract` (not the `marketing-art-*` files another
worker is adding), `packages/marketing`, `packages/signup`,
`packages/host-file`, `packages/host-pg`, their tests, the design
note, the lab file, and `npm run gen` output if it asks.
Out: `org/`, `skills/`, `site-v3/`.

## Decisions made

- The repo is public: test data uses made-up names only. UAE only.
  Lines at most 80 characters, files under about 300 lines, functions
  under about 30. No new dependency without a reason in the design
  note.

## Checks to run

Tests and typecheck of every package you touch, `npm run -s check:a`,
`node --test tools/*.test.mjs`, `npm run -s gen:check`. Run
`pnpm install --frozen-lockfile` first; never delete a lockfile.

## Report

The design in ten lines, the live run tree, files, checks. Push to
your branch only; open no pull request.
