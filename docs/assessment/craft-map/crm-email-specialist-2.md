# Craft map: crm-email-specialist (part 2)

Continues crm-email-specialist.md.

### CRM

**Data and platform**

- CRM data model and objects: **held**.
  `crm-email-specialist/frameworks/crm-data-model.md`
- CRM set-up, clean-up and deduplication: **held**.
  `crm-email-specialist/playbooks/crm-setup-clean.md`
- Lead source taxonomy and UTMs in CRM: **held**.
  `crm-email-specialist/frameworks/lead-source-taxonomy.md`
- HubSpot, Zoho, Salesforce in the UAE: **thin**.
  `crm-email-specialist/frameworks/crm-platforms-uae.md` (155 lines for three
  CRMs); no object, property, workflow and permission reference per platform
- Klaviyo, Mailchimp, Braze, MoEngage: **held**.
  `crm-email-specialist/frameworks/platform-klaviyo-mailchimp.md`,
  `platform-braze-moengage.md`
- Platform migration: **held**.
  `crm-email-specialist/playbooks/platform-migration.md`
- Workflow automation and integrations (Zapier, webhooks): **missing**. No
  Zapier, Make, n8n and webhook integration method
- Customer data platforms and identity: **thin**.
  `crm-email-specialist/frameworks/platform-braze-moengage.md`; no identity
  resolution and CDP method
- Conversion feedback to ad platforms: **held**.
  `crm-email-specialist/frameworks/conversions-to-ad-platforms.md`
- Sales enablement and pipeline reporting: **thin**.
`crm-email-specialist/frameworks/sales-marketing-sla.md`; no pipeline-stage and
  forecast reporting
- Data privacy, consent and preferences: **held**.
  `crm-email-specialist/playbooks/consent-and-preferences.md`,
  `frameworks/privacy-duties.md`
- Refused practices and stop rules: **held**.
  `crm-email-specialist/frameworks/refused-practices.md`
### Measurement

**Reporting**

- Lifecycle reporting and cohorts: **held**.
  `crm-email-specialist/playbooks/lifecycle-report.md`
- Revenue per recipient and attribution: **thin**.
  `crm-email-specialist/playbooks/reporting-optimisation.md`; no revenue
  attribution and last-touch rules for email
- Send-log reconciliation: **held**
  (`crm-email-specialist/playbooks/send-log-reconciliation.md`,
  `measurement/SKILL.md`, `document-shapes/optimisation-plan.json`)
- Incrementality and holdout testing: **thin**.
  `crm-email-specialist/frameworks/testing-small-lists.md`; holdout design for
  flows not worked
- Benchmarks for UAE sectors: **thin**. `measurement/benchmarks.md`; no UAE
  email, WhatsApp and SMS benchmark table
- Governance, mentoring and review: **held**.
  `crm-email-specialist/playbooks/mentoring-governance.md`
- Flow go-live and monitoring: **held**.
  `crm-email-specialist/checklists/flow-go-live.md`
### UAE

**UAE**

- PDPL, TDRA and electronic marketing rules: **held**.
  `compliance/electronic-marketing.md`,
  `crm-email-specialist/frameworks/privacy-duties.md`
- Ramadan, Eid and sale calendars in CRM: **thin**.
  `uae-market/calendar-moving.md`; no CRM calendar of sends, quiet hours and
  suppression
- WhatsApp-first buying behaviour: **held**. `crm-email-specialist/uae.md`
- Arabic names, salutations and gender in merge fields: **thin**.
  `crm-email-specialist/checklists/pre-send.md`; no merge-field rules for Arabic
  names, titles and gender
- Expatriate languages and segment language preference: **thin**.
  `uae-market/languages.md`; no language-preference capture and routing rule
### Choosing the approach

**Choosing the approach**

- Choosing channel (email, WhatsApp, SMS) for a message: **thin**.
  `crm-email-specialist/frameworks/whatsapp-cost-model.md`; no fit and misfit
  table by purpose and consent
- Choosing platform for the client's size: **held**.
  `crm-email-specialist/playbooks/small-business-budget.md`,
  `frameworks/crm-platforms-uae.md`
- Choosing flow set and sequence length: **thin**.
  `crm-email-specialist/playbooks/core-flows.md`; no rule by business type
- Recording why alternatives were not used: **thin**. Build sheet; no why-not
  field

## Tools of a top practitioner

Each: can the agency use it, and is it taught to vendor depth.

- HubSpot (free CRM and Marketing Hub). Use: free tier; paid tiers need the
owner. Depth: partly. `crm-email-specialist/frameworks/crm-platforms-uae.md`; no
  vendor-depth reference
- Zoho CRM and Zoho Campaigns. Use: paid, needs the owner. Depth: partly.
  `crm-email-specialist/frameworks/crm-platforms-uae.md`; paid, needs the owner
- Mailchimp, Klaviyo, Brevo. Use: free tiers; paid needs the owner. Depth:
  partly. `crm-email-specialist/frameworks/platform-klaviyo-mailchimp.md`
- Braze and MoEngage. Use: paid, needs the owner. Depth: partly.
  `crm-email-specialist/frameworks/platform-braze-moengage.md`; paid, needs the
  owner
- WhatsApp Business Platform (Cloud API). Use: free API, per-message cost, needs
  the owner. Depth: partly.
  `crm-email-specialist/playbooks/whatsapp-marketing.md`; no template-API field
  reference
- Google Postmaster Tools and Microsoft SNDS. Use: free. Depth: partly.
  `crm-email-specialist/playbooks/deliverability.md`
- MXToolbox, mail-tester and DMARC analysers. Use: free tiers. Depth: no. Named
  only in `crm-email-specialist/tools.md`
- Litmus and Email on Acid. Use: paid, needs the owner. Depth: no. Named only;
  paid, needs the owner
- MJML and open HTML email frameworks. Use: open-source. Depth: no. Not taught
- Zapier, Make and n8n. Use: n8n open-source; others paid. Depth: no. Not taught
- Twilio and local SMS gateways. Use: paid, needs the owner. Depth: no. Named
  only; paid, needs the owner
- Looker Studio and CRM reports. Use: free. Depth: no. Not taught for CRM

## Gaps ranked by UAE client need

1. Unit E1, email build and deliverability depth (13 topics): HTML
   email
rendering table, MJML, RTL email build, accessible email, bulk
   sender rules
line by line, inbox placement and seeds, spam-filter
   model, ESP and IP
choice, send-time method, transactional email,
   newsletters, revenue
attribution for email, flow holdouts. Adds
  
`frameworks/email-client-rendering.md`, `frameworks/rtl-email-build.md`,
  
`frameworks/bulk-sender-thresholds.md`, `frameworks/inbox-placement-tests.md`,
  
`playbooks/transactional-and-newsletter.md`,
`frameworks/email-attribution.md`.
2. Unit E2, platform references (8 topics):
HubSpot, Zoho and
   Salesforce object and workflow references, vendor-depth
reference
   per ESP, WhatsApp template-API field reference, identity and CDP,
  
pipeline reporting, integrations (Zapier, Make, n8n, webhooks),
   push and RCS.
Adds `frameworks/hubspot-reference.md`,
   `frameworks/zoho-reference.md`,
`frameworks/salesforce-reference.md`,
   `frameworks/whatsapp-template-api.md`,
`playbooks/integrations.md`.
3. Unit E3, UAE content rules (5 topics): Arabic
merge-field rules,
   language-preference capture, Ramadan and Eid send
calendar, UAE
   benchmark table, chatbot design and voice or callback. Adds
  
`frameworks/arabic-merge-fields.md`, `frameworks/crm-calendar-uae.md`,
  
`frameworks/chatbot-design.md`.

