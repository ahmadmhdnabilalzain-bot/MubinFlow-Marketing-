# Testing and CI for sites

Verified: 2026-12-13 and again 2026-12-14 (Playwright CI page read
again, S18923; Vitest, GitHub Actions pages read 2026-12-13; Vitest
run here).

Use when: a build has logic worth protecting (prices, forms, filters), a flow
must not break (checkout, booking, lead form), or a repository needs a pipeline.
Not for: manual pre-launch checks (see
[pre-launch QA](../../playbooks/pre-launch-qa.md)), accessibility scans (see
[automated UX checks](../../playbooks/automated-ux-checks.md)).

Map: what to test from "The test pyramid for a site"; Playwright from
"End-to-end with Playwright"; visual tests from "Visual regression";
lint and per-stage checks from "Lint, types and every stage"; the
pipeline from "GitHub Actions"; the choice from "Choosing".

## The test pyramid for a site

- Rule: test where the risk is. Pure logic (price maths, date and
  currency format, validators) gets unit tests; a component with
  states gets a component test; the two or three money paths get
  end-to-end tests. [judgment]
- Starting point: Vitest for unit and component tests. It is a test
  framework built on Vite, so it reuses the project's config and
  transforms. [S5425]
- Budget: a lead-form site needs 1 end-to-end test (submit, success,
  event fired) and a handful of unit tests; a store needs add to cart,
  checkout start and a failed payment. More tests than that on a
  brochure site are maintenance without protection. [judgment]
- Trap: testing implementation (a state variable) not behaviour (what
  the visitor sees). The test breaks on every refactor.
- Ran here: a Vitest file with two cases (a normal VAT amount and a
  zero edge) ran green in under a second.

## End-to-end with Playwright

- Rule: each test is isolated, with its own storage, cookies and data;
  no test relies on another. [S5422]
- Use locators the way a visitor finds things: role and name
  (`getByRole('button', { name: 'Sign in' })`), not CSS paths. This
  also proves the control has an accessible name. [S5422]
- Starting point: one project per browser that matters (Chromium, plus
  WebKit for iPhone Safari), `baseURL` from config, a phone viewport
  project, and a test for the Arabic route with `dir="rtl"`.
- Do not test third-party sites. Stub the payment and the CRM with
  network routing and check your side of the call. [S5422]
- CI: the workflow installs the test browsers with the Playwright
  install step (see the reference block below), prefer the Docker
  image on Linux agents, and set `workers` to 1 in
  CI for stability unless the suite is slow and the runner is large.
  [S5424]
- CI settings read 2026-12-14: the Playwright CI page recommends
  `workers: process.env.CI ? 1 : undefined`, a pre-built image
  (`mcr.microsoft.com/playwright:v1.66.0-noble` in its examples) on
  Linux agents, and `actions/checkout@v6` in its workflow. It says
  to always set `globalTimeout` (its example is one hour) because
  a run has no upper bound by default, and a hung suite killed by
  the runner leaves no report; Playwright then stops first. Sharding
  across jobs is the way to cut a slow suite. [S18923]
- Trap: waiting with fixed timeouts. Rely on auto-waiting and
  web-first assertions (`await expect(locator).toBeVisible()`).
- Trap: a flaky test left on retry hides a real race. Retry once in CI,
  keep the trace (`trace: 'on-first-retry'`), and fix the flake the
  same week. [judgment]
- Depart when: the flow runs inside a payment provider's hosted page
  or a captcha. Test up to the hand-off and after the return, with a
  sandbox account for the provider; never automate the live checkout.

## Lint, types and every stage

- Rule: run lint and the type check after each build stage, not only in
  CI at the end; a stage is done when both pass. [judgment]
- Starting point: one linter config in the repository (the framework's
  own preset, plus the accessibility rules where the framework ships
  them); the theme checker for Shopify themes. Fix a warning or write
  why it stays; never disable a rule file-wide to go green.
- Git: one branch per task, small commits, a message that says why;
  never commit to the production branch directly or force-push a shared
  branch. Where the workspace tool holds the repository, use its
  restore point in place of a branch. [judgment]
- Trap: all checks at the end; the failure list is long and the cause
  is buried. Test after each stage and keep the output as evidence for
  the `qa-report`.

## Visual regression

- Rule: a screenshot comparison needs a stable environment. Baselines
  are per browser and platform, and the docs say to run tests where the
  baselines were generated. [S5423]
- Starting point: generate and compare baselines in the same Docker
  image or CI runner; mask dynamic regions (dates, carousels, video);
  set `maxDiffPixels` or a `threshold` rather than demanding zero.
  [S5423]
- Trap: updating snapshots blindly (`--update-snapshots`) turns the
  test into a rubber stamp. Review the image diff in the pull request.
- Depart when: the design is changing weekly (baselines churn) or the page is
  mostly motion; check by eye at [every width of the
  list](../../playbooks/eight-widths.md) (320, 390, 768, 1024, 1440, 1920 px and
  a phone held sideways) instead.

## GitHub Actions

- Rule: give the workflow the least privilege. Set top-level
  `permissions:` to `contents: read` and widen per job only where a job
  needs it. [S5426][S5427]
- Never use `pull_request_target` or `workflow_run` with a checkout of
  untrusted pull request code; those workflows are privileged and can
  expose secrets and the repository. [S5426]
- Pin third-party actions to a full commit SHA, not a moving tag, and
  keep secrets in repository or environment secrets, never in the
  workflow file. [S5426][judgment]
- Starting point (job order): clean install from the lock file, lint,
  type check, unit tests, build, then end-to-end tests against the
  built output; upload the Playwright report and trace on failure.
- Add `concurrency` so a new push cancels the older run, and a
  `timeout-minutes` on every job, kept comfortably above the
  Playwright `globalTimeout` so Playwright stops first and the
  report is written. [S5427][S18923]
- Deploys: preview per pull request on the host's own integration; production
  only from the main branch, behind a release gate on our own site; a client
  releases
  their own (4rz) (see
  [staging and rollback](../../frameworks/staging-and-rollback.md)).
- Trap: caching `node_modules` instead of the npm cache hides lock
  drift. Cache `~/.npm` and still do the clean install.

## Workflow commands (reference)

Written into the workflow file with `site_workspace`; the client's CI
runs them, the agent does not.

```sh reference
npm ci
npx playwright install --with-deps
npx tsc --noEmit
```

## Choosing

- Unit and component tests only: fits a site with logic and no
  critical path (a calculator, a content site with filters).
- Unit plus 1 to 3 end-to-end tests: fits a lead-generation site, a
  booking flow or a store; the usual starting point.
- Visual regression: fits a design system or a long-lived store with
  many templates. Misfit: a campaign page live for six weeks.
- No automated tests: fits a static brochure edited by the client in a
  builder. Say so in the hand-over and rely on the pre-launch QA
  checklist; the guide tells the client what to watch (4rz).

## Quality gate

Done when the pipeline runs on every pull request in under about ten
minutes; the workflow has read-only default permissions and pinned
actions; each money path has an end-to-end test that fails when the
event, the field or the redirect breaks; and traces are kept for
failed runs.
