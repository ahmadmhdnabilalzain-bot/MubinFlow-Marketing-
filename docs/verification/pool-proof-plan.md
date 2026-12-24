# Pool use: plan for the live proof

No money has been spent on this plan. Goal: every one of the 31 agents
does one recorded piece of work and names what it worked from
(`worked: <file> :: <rule>`), checked at the door.

## Mend first, before paying for a run

- A loop seat (most document work) writes through tools. Its claim is
  recorded, but checked against its last answer only, so it shows as
  "unshown". The check must also read what the run wrote. Without this
  the runs below cannot prove those seats.
- The door asks for the claims only on a call with guides: a call on an
  order, or a known step. Checked without spend: all 31 seats get the
  ask when on an order. A seat in a step with no listed actions gets
  headline guides, so keep every run on a document step.

## The three jobs, in order

"Calls" counts maker, reviewers and signer of each document. Figures
are USD, model calls only; pictures and video are extra.

|job|documents|calls|new seats|expected|most|
|---|---|---|---|---|---|
|1. Our own site order|13|39|15|12|196|
|2. Logo test|6|22|3|6|109|
|3. Invented UAE business|25|57|13|13|300|
|Total|44|118|31|31|605|

### 1. Our own site order (mubinflow-ae-site)

Seats that run here (15): web-developer, account-manager,
marketing-strategist, creative-director, copywriter, arabic-editor,
gulf-reader, operations-manager, quality-reviewer, seo-specialist,
cro-specialist, performance-lead, generation-specialist,
project-manager, managing-director.

Documents still to make: arabic-brand-sheet, website-brief,
website-copy (all three waiting for sign-off), concept-preview,
concept-cards, card-preview, website-motion-choice, website-motion,
landing-page-build, qa-report, website-launch, and two that the build
needs first: landing-page-spec and usage-report.

Documents already signed are not re-run, so graphic-designer (134 calls
on record) is not reached here.

The two extra documents come from the lifecycle's list of needs. I have
not checked that the engine asks for them on this order. If it does not,
performance-lead and managing-director are still reached in job 3.

### 2. Logo test

Documents: client-brief, logo-brief, logo-routes, brand-guidelines,
business-kit, usage-report. New seats (3): client-onboarding,
logo-designer, business-kit-designer. If the test is only the three
logo styles (no business kit), business-kit-designer moves to job 3.

### 3. One small order for an invented UAE business

Seats that only a wider order reaches (13):

|seat|reached through|service the order must buy|
|---|---|---|
|graphic-designer|assessment-design|marketing, any|
|social-media-manager|assessment-social, content-calendar|organic social|
|trend-analyst|trend-watch|organic social|
|community-manager|community-rules|organic social|
|ppc-specialist|assessment-paid|paid ads|
|crm-email-specialist|assessment-lifecycle|email and messaging|
|costing-analyst|cost-model|agency only (our own books)|
|marketing-analyst|performance-report|marketing, any|
|film-producer|production-plan|marketing, with video|
|film-editor|rough-cut, video-deliverable|marketing, with video|
|colourist|grade-pass|marketing, with video|
|sound-designer|sound-pass|marketing, with video|
|compositor|composite-pass|marketing, with video|

The order's other documents are what these need first. Conditional
needs are not counted, so the document count is a lower bound.

## How the prices were made

- Expected: each call at the median stored cost of that seat (three
  calls or more on record), else the median of all stored calls of its
  model family. 18 seats have fewer than three calls of their own.
- Most: each call at the seat's largest stored call (family: the top
  five per cent mark), three times over for two returns by the signer.
- Stored calls ran on earlier model versions; the current price rows
  are in `tools/lib/usage-prices.json`.
- I found no fixed limit on a call's size. If every call were as large
  as the largest one stored, with nothing read from cache, the three
  jobs would cost about USD 1,100. That is a ceiling check only.

## What one run would not prove

- A document made by code has no model call, so its maker gets no
  record (measurement-plan was one). Check each seat after each job:
  `node --import tsx tools/pool-proof.mjs --agent <id>`.
- A claim shows a rule was taken and is visible in the work. It does
  not show the work is good.
