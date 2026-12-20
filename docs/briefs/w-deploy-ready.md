ROLE: WORKER

# W-DEPLOY-READY: the production build works and a deploy runbook
# exists (nothing is deployed)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The owner plans to launch on Wednesday 23 December 2026. Before
anything goes public the lead must know the app builds for
production, which settings and secrets it needs, and how to deploy
and roll back. Deploying is the owner's decision (it changes what the
public sees); this unit prepares and proves, it deploys nothing.

## Goal

1. `pnpm --filter <web app> build` (apps/web, `next build`)
   succeeds from a clean install. Fix build errors at their cause in
   apps/web only; anything outside apps/web is written down for the
   lead.
2. `next start` serves the built app locally; a Playwright smoke
   (Chromium is pre-installed) loads /, /sign-up, /support, /start,
   /sign-in in English and Arabic with no console error and no 5xx.
3. docs/plan/deploy-runbook.md: the host the code is set up for (read
   the repo: render.yaml, vercel, Docker or host-prod docs; say which
   and the evidence), every environment variable and secret the app
   and the worker read (name and purpose only, never a value), the
   database and its migrations, the worker or clock process, the
   Stripe webhook address, the domain and TLS steps, the smoke test,
   and the rollback. Mark each item ready or missing.

## Done when

- Build succeeds; the smoke passes; output in
  docs/verification/w-deploy-ready.txt.
- The runbook exists, every line at most 80 characters, no secret
  value in it, no client name.
- apps/web vitest for the files you changed passes; tsc clean.

## Files

In scope: apps/web build and config files, docs/plan/
deploy-runbook.md, docs/verification/w-deploy-ready.txt, a new smoke
script under tools/ if needed. Out of scope: deploying anywhere,
creating accounts, any change outside apps/web except the new files,
apps/web/src/app/start/ads/**, LEDGER.md, HANDOVER.md, docs/briefs.

## Branch and report

Branch `claude/w-deploy-ready`, from
`origin/claude/magical-wright-yhgtbn`; push there only; no pull
request. Time limit 90 minutes. Report: build result, smoke result,
the runbook's missing items.
