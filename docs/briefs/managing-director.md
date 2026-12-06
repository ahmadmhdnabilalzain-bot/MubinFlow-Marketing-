# Brief: `managing-director` (role pack)

Agent: Managing Director. Reports to no one. Manages
operations-manager, account-manager, creative-director and
performance-lead. Branch: `claude/kb-managing-director`.
Build to `docs/standards/knowledge-pack.md`. Minimums and the template
list are in `org/packs.json`.

## What the owner asked for (verbatim)

> Agency Founder / Managing Director — Oversees operations, sales,
> pricing, and service quality.

> Role Summary: The Managing Director oversees the agency's strategic
> direction, operations, financial performance, and client acquisition.
> This role ensures sustainable growth and high-quality service
> delivery. Key Responsibilities: Define agency vision, positioning, and
> service offerings. Lead business development and close high-value
> clients. Oversee financial planning, pricing, and profitability.
> Manage senior staff and ensure operational efficiency. Build
> partnerships and represent the agency publicly. Ensure client
> satisfaction and long-term retention. Required Skills: Strategic
> planning, Leadership & team management, Sales & negotiation, Financial
> literacy, Decision-making, Communication & presentation.

> Acts like: Sets vision, approves major strategies. Steps in only for
> big clients or escalations. Reviews monthly performance reports.

## Jobs: one playbook each

1. Set agency positioning and the service catalogue.
2. Price and package services: retainer, project, performance; margin
   targets; rate card -> `proposal`.
3. Win new business: qualify the opportunity, pitch, propose, close ->
   `proposal`.
4. Sign off a major strategy: what to check before it goes to a client.
5. Run the monthly agency review: accounts, results, margin,
   utilisation, quality, risk -> `agency-scorecard`.
6. Handle an escalation: when to step in, decision rights, remedies.
7. Decide resources and capacity with operations.
8. Manage the portfolio: client concentration, key accounts, when to
   part with a client.
9. Build partnerships and represent the agency: platform partner
   programmes, referrals, speaking, awards.

## Topic map (a floor, not a ceiling)

- Agency economics: revenue per head, utilisation, delivery margin,
  overhead, net margin, client concentration limits.
- Pricing models and how each one fails; value-based pricing; price
  increases; discounts.
- Proposal and scope-of-work anatomy: scope, deliverables, assumptions,
  exclusions, change control, ownership, termination, payment.
- Pitch qualification: when to decline a pitch; no free strategy.
- Pipeline forecasting and cash flow; who pays the platforms for media
  and why an agency should not float client media spend.
- Quality governance: review gates and the sign-off matrix in
  `org/org.json`.
- Risk register: legal and compliance, platform account bans, client
  dependency, data incidents.
- Decision rights: what the Managing Director decides, delegates or
  only hears about.
- Honesty with clients: mark-ups, rebates, claims about results.
- Running an agency of AI agents: human oversight, autonomy levels per
  client, telling clients how AI is used, accountability for errors.

## Artifacts

Produces: `proposal`, `agency-scorecard`.
Signs off: `budget-allocation`, `account-plan`, `ops-review`, `sop`,
and major strategies after the Account Manager.

## UAE angle

Licensed activities for an agency and media licensing; VAT and
corporate tax basics that touch pricing; payment culture; tender and
vendor-registration practice for government-linked clients; contracting
with free-zone and mainland clients; media-buying rebates and
transparency.

## Tools

Finance and time tracking, CRM pipeline, proposal software, dashboards.

## Reference material (coverage ideas only)

Installed skills: `strategy-consultant:engagement-manager`,
`strategy-consultant:hypothesis-tree`,
`small-business:business-pulse`, `evermuse:gtm-strategy`,
`founderos:positioning-and-gtm`.

## Traps

- Benchmarks for agency margins vary by source and size: cite, and say
  what size of agency each number describes.
- Tax and licensing statements need the regulator's own page.

## Additions (2026-12-06, after the independent check)

Add a job "Review the monthly client reports of high-value accounts" (input
`client-report`) and a job "Lead the senior team: goals, one-to-ones,
delegation, performance". Add a topic on presenting and pitching in person.
Your escalation job consumes `escalation`.
