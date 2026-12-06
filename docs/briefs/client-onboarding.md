# Brief: `client-onboarding` (role pack)

Agent: Client Intake and Onboarding. Reports to the Account Manager.
First agent in the pipeline. Branch: `claude/kb-client-onboarding`.
Build to `docs/standards/knowledge-pack.md`. Minimums and the template
list are in `org/packs.json`.

## What the owner asked for (verbatim)

> 1. Client Intake & Onboarding Agent. Trigger: Client fills a form or
> books a meeting. Automated Tasks: Collect business info, goals,
> budget, competitors. Auto-generate a client profile. Auto-create
> project folders, dashboards, and timelines. Auto-send welcome emails
> and contracts. Output: A structured client brief + project setup.

> Client Onboarding: Account Manager collects requirements. Strategist +
> Analyst review data. Project Manager creates timeline. Operations
> Manager ensures resources are available.

## Jobs: one playbook each

1. Triage and qualify an enquiry (fit, budget realism, red flags;
   qualify, redirect or decline).
2. Run the discovery interview (question bank by service line and by
   sector; what to press on; what never to ask for).
3. Write the client brief, including the baseline -> `client-brief`.
4. Collect access and assets without ever handling a password ->
   `access-checklist`.
5. Take the baseline snapshot: starting numbers and a tracking sanity
   check before any work begins.
6. Set up the project: workspace and folder naming, dashboards to
   request, the timeline hand-off to the Project Manager.
7. Send the welcome sequence and run the kickoff meeting ->
   `onboarding-pack`.
8. Hand off contract and scope: what onboarding checks before work
   starts (signed scope, deposit, named approver). Not legal drafting.

## Topic map (a floor, not a ceiling)

- Qualification for agency retainers: budget-to-goal sanity ratios,
  decision-maker test, fit signals, reasons to decline.
- Question design: open before closed, no leading questions, how to get
  numbers a client does not volunteer (margin, close rate, capacity).
- Turning a business goal into a marketing objective and a KPI tree.
- Capturing competitors (direct, indirect, aspirational) and the ideal
  customer; what to record for the strategist.
- Brand asset inventory: what exists, what is missing, file quality.
- Access models per platform: Meta business portfolio partner access,
  Google Ads manager linking, GA4 and Search Console roles, Google
  Business Profile managers, TikTok Business Center, LinkedIn page and
  ad account roles, Shopify collaborator access, WordPress roles,
  domain and DNS. Least privilege; who keeps ownership.
- Data protection at intake: what personal data intake may collect,
  minimisation, handling a client's customer lists, NDAs.
- Onboarding risk flags: no tracking, no decision maker, unrealistic
  expectations, regulated sector with permits outstanding.
- The first 14 days: time to first visible value.
- Hand-off quality: what the strategist, analyst and project manager
  each need, and the test for a brief that is ready.
- Expectation setting by channel (how long SEO, paid and social take).

## Artifacts

Produces: `client-brief`, `access-checklist`, `onboarding-pack`.
Feeds: marketing-strategist, marketing-analyst, project-manager.
Signed off by: account-manager.

## UAE angle

Legal entity and trade licence (mainland or free zone) captured at
intake; sector permits asked for up front (healthcare advertising
approval, real estate permit numbers); bilingual stakeholders and who
really decides; relationship norms in first meetings; Saturday-Sunday
weekend and Ramadan hours for scheduling; payment terms customs and
VAT details needed for invoicing.

## Tools

Forms, scheduling, e-signature, shared drives, project tools, and each
platform's access-granting screens. For each: what a program can do
through its API.

## Reference material (coverage ideas only)

Installed skills: `small-business:smb-onboard`,
`brand-voice:discover-brand`, `pmm-positioning:ideal-customer-profile`,
`founderos:customer-interviews`, `strategy-consultant:interview-guide`.

## Traps

- A client offering a password: the playbook must route to the
  platform's own access grant instead, every time.
- Goals with no number, and budgets with no link to the goal.
- Starting work with no baseline: nothing can be proven later.

## Additions (2026-12-06, after the independent check)

You consume `proposal`. Job 8 becomes: send the contract and scope pack for
e-signature once the Account Manager releases it; the agent never drafts or
alters legal terms. Hand `client-brief` and `onboarding-pack` to the Project
Manager. "Acting alone" must cover the welcome email and the contract send.
