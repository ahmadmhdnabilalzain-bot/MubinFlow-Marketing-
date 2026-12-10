ROLE: WORKER

# Brief: code build, round 3 (CB8 to CB13)

Owner (`LEDGER.md` 4dg): every capability the agents rely on must
exist in our own code, not only as a skill text. Where a public tool
does the job and its licence does not allow use, we write our own
version from its documented behaviour, never copying its code. The
audits in `docs/assessment/code-coverage/` rank what is missing; read
the rows for your unit first (`cc2*.md`, `cc3*.md`, `cc4*.md`).

## Rules for every unit

- Read the package you work in first and follow its style exactly:
  module split, zod checks, refusal wording, test style.
- Facts (limits, rules, API fields) come from current primary pages,
  cited in a comment at the top of the file with the date read.
- Tests only with stand-ins: no paid call, no live campaign, no post,
  no message to a real person, no key in any file. Where a key is
  needed, read it only through the package's existing keys path.
- A shared index file: add export lines only; the lead joins them.
- The agent's written figures are not trusted: code computes them
  from records, and a document check compares the two and names each
  figure that differs.
- Lines at most 80 characters, files about 300 lines, functions about
  30. British spelling. No claim of compliance, certification or
  regulator acceptance: a gate says "within the rules we hold".
- Checks: `pnpm install --frozen-lockfile`, then `npm run check` in
  full must pass. If you add a dependency, commit the lockfile change
  and say so.
- Out of scope for everyone: `packages/edit`, `packages/studio`,
  `packages/scene-kit`, `packages/media-gen`, `packages/connect-meta`,
  `packages/delivery-profiles`, and engine files named `admath-*`,
  `utm-*`, `gulf-calendar-*`, `arabic-copy-*`; other units work there.

## Units

- **CB8 Agency metrics and schedules.** New files
  `packages/engine/src/marketing/agency-*.ts` and `schedule-*.ts` with
  tests. Metrics computed from the audit log, task log and cost
  records we already keep: lead time, work in progress, utilisation,
  first-attempt share, margin per client and per piece. Schedules:
  back-scheduling from a due date, critical path, load levelling
  across agents, slip forecast. Wire a check that the `ops-review`,
  `agency-scorecard`, `project-plan` and `status-report` figures
  match the computed ones.
- **CB9 Site inspection.** `packages/site-look/src/` new files
  `tags-*.ts` and `audit-*.ts` with tests. A tag, pixel and consent
  inspector on a rendered page (which tags fire before and after
  consent, Meta pixel and dataset, Google tag, TikTok and Snapchat
  pixels, the consent banner's choices); a multi-page audit: rendered
  crawl within a page cap, redirects, sitemap and hreflang parse,
  structured data validity, robots rules per crawler including AI
  crawlers, `llms.txt`. Prove on a small local site you serve in the
  test, never a third party's site.
- **CB10 Community and crisis.** New engine files
  `marketing/community-*.ts` and `marketing/spike-*.ts` with tests.
  Community metrics (first response time, share answered inside the
  window, median, p90) from the comments records we hold; spike and
  crisis detection (volume against a baseline, negative share, named
  trigger words in English and Arabic) that raises one alarm per cause,
  reusing the pattern in `figures-alarms.ts`, and holds automatic
  replies (safe stop) until a person clears it.
- **CB11 Google read connectors.** `packages/connect-google/src/` new
  files `gsc-*.ts`, `ga4-*.ts` and `gtm-*.ts` with tests: Search
  Console (search analytics by query, page, country and device; URL
  inspection; sitemaps), GA4 Data API (run report and realtime with
  our standard dimensions and metrics, quota handling), Tag Manager
  (read containers, tags, triggers, versions). Read only; OAuth by the
  package's existing pattern. Stand-in answers only.
- **CB12 Proposals and account health.** New engine files
  `marketing/proposal-*.ts` and `marketing/health-*.ts` with tests.
  Price from our rule (estimated API cost times five, 4ch; no minimum
  package, 4cl; one piece resized per platform, 4df), a discount
  calculator that refuses going under the margin floor, change-order
  pricing; an account health score from delivery, response, results
  and payment records with thresholds that open an escalation.
- **CB13 Pre-flight gates.** New engine files
  `marketing/preflight-*.ts` with tests: code gates before anything is
  published or sent, by topic: claims (superlatives, numbers, health
  and finance words without evidence attached), offers (price, terms,
  end date shown), endorsement (paid creator label), consent (a
  contact list's basis), platform ad policy topics (restricted
  sectors). English and Arabic word lists, each entry with its source.
  A gate passes, holds with the reason and place, or sends to a
  person; it never claims the piece is legal.

## Time, branch and report

- Time limit: 120 minutes.
- Branches: `claude/cb8-agency`, `claude/cb9-site`,
  `claude/cb10-community`, `claude/cb11-google`, `claude/cb12-proposal`,
  `claude/cb13-preflight`. Push only to yours; no pull request.
- Report to the lead with `send_message` to the session named in your
  first message: what you built, every file, test counts, the full
  check result, the sources read, and anything you could not do and
  why.
