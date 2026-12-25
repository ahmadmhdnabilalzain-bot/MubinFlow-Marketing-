# HubSpot reference: objects, properties, workflows, limits

Verified: 2026-12-13

For a client on HubSpot, this is what a builder needs before touching
the account. The pack's [CRM platforms](../../frameworks/crm-platforms-uae.md)
file covers choosing between systems; this one covers working inside
HubSpot. The free CRM is free; paid tiers "need the managing-director agent".

## When to use, and when not

Use to spec or audit a HubSpot build: properties, lists, workflows,
integrations. Do not use for the tier price or feature list on the day:
read HubSpot's pricing page then; plans change.

## Objects and ids [S6110]

- Contacts `0-1`, companies `0-2`, deals `0-3`, leads `0-136`,
  communications `0-18` (SMS, LinkedIn and WhatsApp messages logged),
  custom objects `2-XXX`. The type id is what imports and the API use.
- Records hold **properties**; records link by **associations**
  (contact to company, contact to deal). A property has an internal
  name (lowercase, underscores), a label and a type (text, number,
  date, enumeration, checkbox).
- Lifecycle stage is a single contact property that moves forward;
  lead status is the sales team's working field. Keep them separate.

## Limits [S6111]

- Per app: 100 requests per 10 seconds on free and starter; 190 on
  professional and enterprise. Per account per day: 250,000 free and
  starter, 625,000 professional, 1,000,000 enterprise. A limit
  increase adds 250 per 10 seconds and 1,000,000 a day, up to two.
- A breach returns 429; errors should stay under 5 per cent of
  requests. Some single-send endpoints are exempt and are not logged,
  so log them yourself.
- Not read today: the workflow action cap, list size caps, contact
  tier quotas and email send caps. Read them in the account.

## Build rules: rule, start, depart, trap

1. **Properties first.** Start: one source property (original source
   plus a UTM set), one consent property set that records source, date,
   wording ([consent playbook](../../playbooks/consent-and-preferences.md)),
   one language property (ar, en, other) for
   [segments](../../playbooks/segmentation-personalisation.md).
   Trap: free-text fields for what a dropdown should hold.
2. **Active lists for segments, static lists for one-off sends.**
   Trap: a static list reused for a flow; it never updates.
3. **Workflows have an enrolment rule, an exit and a re-enrolment
   rule.** Start: write all three on the [lifecycle
   map](../../templates/lifecycle-map.md).
   Trap: re-enrolment on, so a contact receives a welcome every time a
   property changes.
4. **Use batch endpoints and back-off** for imports; read the
   remaining-limit headers. Trap: a loop of single calls that spends
   the day's allowance by noon.
5. **Marketing contacts cost.** Contacts you email must be set as
   marketing contacts, which are billed; a clean-up of non-engaged
   contacts is a cost decision for the client file. Not priced here.
6. **Data region and residency.** Choose the account region at
   creation; it cannot be moved cheaply [judgment]. Not read today.

## Choosing

- **HubSpot free CRM plus a paid marketing tier** fits a client who
  wants contacts, deals and email in one place; not one that needs
  deep custom objects and approvals, which pushes toward Salesforce.
- **HubSpot workflows** fit lead routing and nurture; not heavy
  data transformation, which belongs in an integration tool
  ([integrations](integrations.md)).

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Objects and properties listed with internal names; consent and
language properties present; each workflow has enrolment, exit,
re-enrolment; API use inside the daily cap; tier facts dated.
