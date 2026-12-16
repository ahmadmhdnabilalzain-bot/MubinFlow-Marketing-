# Live check: who gets the website artifacts (LEDGER 4kg)

Run on 16 Dec 2026: `node --import tsx lab/website-flow/scope-run.mjs`.
Two made-up clients go through the real `marketingScope`.

- Scenario 1: Noor Bakes (fictional), organic social only: a content
  budget, one linked Instagram account, no boosting budget, no website
  bought.
- Scenario 2: Layla Interiors (fictional), the same plus a website
  bought (`website: true`).
- Expected: Noor gets no website artifact, so no `assessment-website`
  and no website step. Layla gets the whole website service.

Actual:

| Client | In scope | Website artifacts |
|---|---|---|
| Noor Bakes | always, organic-social | none (reason: "The client did not buy a website.") |
| Layla Interiors | always, organic-social, website | assessment-website, landing-page-build, qa-report, website-brief, website-concept, website-copy, website-visuals, website-build, website-launch |

The bug this found (by the CI tests): once `website` was marked
available, the plain content-budget rule put every content client in
scope for it. The fix is in `packages/engine/src/marketing/scope.ts`:
a `website` fact, false unless the host sets it; the website service is
in only when it is true. No store records a website purchase yet, so
`marketingScopeOf` leaves it false: nothing changes for live clients
until a purchase record feeds it (a TODO for the lead).
