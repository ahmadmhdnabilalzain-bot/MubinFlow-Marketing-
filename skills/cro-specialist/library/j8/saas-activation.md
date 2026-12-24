# SaaS trial, onboarding and activation

Verified: 2026-12-14. Read for a client selling software by subscription
(booking, accounting, delivery tools for UAE firms) with a free trial or
demo account. App-store pages: [listing tests](listing-tests.md); in-app
product work: [app-marketing](../../../app-marketing/SKILL.md).

Decision rule: define activation as the first action that predicts
retention, written from the client's own data, before changing any
sign-up page. Sign-ups that never activate are not wins.

## Define activation from data

1. List early actions in the first 7 days (first invoice sent, first
   booking taken). For each, compare 60-day retention for users who did
   and did not do it.
2. Choose the action with the largest gap that the product can prompt.
   Done when it is named with a time window (for example "within 3 days
   of sign-up").
3. This is correlation. Confirm by a test that prompts the action and
   reads retention; otherwise the flag is a lead [judgment].

## The funnel and where to test

Visit, sign-up start, sign-up done, activated, paid. Read each step by
device, source and language. Starting point: the biggest drop between
sign-up done and activation is usually the best test, because those users
asked for the product.

## Onboarding rules

- Tutorials interrupt, are often skipped and are forgotten (NN/g, 2023-02-12,
  re-read 2026-12-14); contextual help the user pulls, when it is needed,
  performs better than a forced tour [S8413]. Test a tour against pull help
  before building either.
- Ask for as little as possible before first value; collect company
  details later. Every language the product offers needs a working
  set-up path (Arabic and English where both are offered):
  [Arabic and RTL evidence](../../frameworks/arabic-rtl-evidence.md).
- An empty state with a sample record shows value before data entry.
- Trial length is a test with a revenue guardrail (paid conversion and
  refunds), not a copy change.

## Choosing

- Pull help: fits tools used a few times a week by busy staff.
- A short tour: fits one critical set-up step with no way back.
- A sample workspace: fits products with a blank-page problem.
- A card-up-front trial: fits low-support products and raises paid
  conversion of trials but lowers sign-ups; read both.

## Measuring

Primary: activation rate within the window (activated / sign-ups).
Guardrails: paid conversion at day 30, refunds, support contacts per 100
sign-ups. With under 400 sign-ups a month [judgment], an A/B test on
activation cannot detect less than a large change; use before-and-after with
cohort reads and [low-traffic methods](../../playbooks/low-traffic-pages.md).

## Trap

Counting sign-ups as success; copying another firm's activation event;
reading a retention gap as a cause. Failure modes: activation not
defined, onboarding tested on desktop only, a set-up path in one
language of a two-language product.
