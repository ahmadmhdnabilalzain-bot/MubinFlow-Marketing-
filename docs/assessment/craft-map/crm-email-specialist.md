# Craft map: crm-email-specialist

Unit M2 (4gt, 4gw). Packs read: `crm-email-specialist`, `app-marketing`,
`compliance`, `document-shapes`, `ecommerce`, `industry-playbooks`,
`measurement`, `platform-specs`, `taste`, `uae-market`.

Topics: 71. Held: 48. Thin: 21. Missing: 2.

## Sources the map is built from

HubSpot Academy (Email Marketing, Marketing Software, Inbound), Salesforce
Trailhead (Marketing Cloud, Pardot), Klaviyo and Mailchimp certifications, Braze
and MoEngage learning, Zoho CRM academy; Litmus and Email on Acid guides; M3AAWG
sender best practices; Google and Yahoo bulk sender requirements; RFC 5321 5322
and SPF DKIM DMARC specifications; WhatsApp Business Platform documentation;
Chaffey and Smart Insights lifecycle models; Reichheld and Bain on loyalty;
Really Good Emails and Email Design Reviews; senior CRM, lifecycle and
email-marketing job descriptions.

## How to read the marks

- Held: the pack teaches it, in the file named.
- Thin: touched, but a method, table or decision rule is missing; what is
missing is stated.
- Missing: no file teaches it.

## The tree

### Strategy

**Lifecycle**

- Lifecycle models and journey maps: **held**.
  `crm-email-specialist/frameworks/lifecycle-models.md`,
  `playbooks/lifecycle-map.md`
- Welcome, onboarding and activation flows: **held**.
  `crm-email-specialist/playbooks/core-flows.md`
- Abandoned cart, browse and checkout recovery: **held**.
  `crm-email-specialist/playbooks/core-flows.md`
- Post-purchase, review and cross-sell flows: **held**.
  `crm-email-specialist/playbooks/core-flows.md`
- Winback, reactivation and sunset policy: **held**.
  `crm-email-specialist/frameworks/frequency-sunset.md`
- Retention, loyalty and referral programmes: **held**.
  `crm-email-specialist/playbooks/retention-loyalty.md`
- Renewal, upgrade and subscription flows: **held**.
  `crm-email-specialist/playbooks/lead-nurture-renewal.md`, `upgrade-flow.md`
- B2B long-cycle nurture: **held**.
  `crm-email-specialist/frameworks/b2b-long-cycle-nurture.md`
- Lead scoring and routing: **held**.
  `crm-email-specialist/playbooks/lead-scoring-routing.md`
- Sales and marketing SLA: **held**.
  `crm-email-specialist/frameworks/sales-marketing-sla.md`
- Segmentation and personalisation: **held**.
  `crm-email-specialist/playbooks/segmentation-personalisation.md`
- Dynamic content and product recommendations: **held**.
  `crm-email-specialist/frameworks/dynamic-content.md`
- Frequency, fatigue and preference centres: **held**.
  `crm-email-specialist/frameworks/frequency-sunset.md`
- Triggered versus broadcast strategy: **held**.
  `crm-email-specialist/playbooks/core-flows.md`
- Small-business and low-budget CRM: **held**.
  `crm-email-specialist/playbooks/small-business-budget.md`
### Email

**Craft**

- Subject lines, preheaders and sender names: **held**.
  `crm-email-specialist/frameworks/subject-lines.md`
- Email design, layout and dark mode: **held**.
  `crm-email-specialist/frameworks/email-design.md`
- HTML email coding and client quirks: **thin**.
  `crm-email-specialist/frameworks/email-design.md` (128 lines); no
  client-by-client rendering table, no MJML or ghost-table reference
- Accessibility and plain-text versions: **thin**.
  `compliance/digital-accessibility.md`; no email-specific accessibility rules
  (alt text, contrast, reading order)
- Arabic and right-to-left email: **thin**. `uae-market/digits-and-bidi.md`; no
  RTL email build rules (dir attributes, mirrored layout, Outlook)
- Copy for email and CTAs: **held**.
  `crm-email-specialist/playbooks/email-campaign.md`
- Testing: A/B, small lists, holdouts: **held**.
  `crm-email-specialist/frameworks/testing-small-lists.md`
- Campaign build sheets and QA: **held**.
  `crm-email-specialist/templates/email-campaign.md`, `checklists/pre-send.md`
- Send time and timezone strategy: **thin**.
`crm-email-specialist/frameworks/flow-timing.md`; no send-time method (Ramadan,
  Friday, Gulf time)
- Newsletter and content programmes: **thin**.
  `crm-email-specialist/playbooks/email-campaign.md`; no editorial calendar or
  newsletter-growth method
- Transactional and service email: **thin**. Named in
  `crm-email-specialist/frameworks/b2b-long-cycle-nurture.md`; no transactional
  and service email rules
### Deliverability

**Technical**

- SPF, DKIM, DMARC and BIMI: **held**.
  `crm-email-specialist/playbooks/deliverability.md`,
  `frameworks/dmarc-reports.md`
- Bulk sender rules (Google, Yahoo, Microsoft): **thin**.
`crm-email-specialist/playbooks/deliverability.md`; Google, Yahoo and Microsoft
  thresholds not set out line by line
- Domain and IP warm-up and volume ramp: **held**.
  `crm-email-specialist/frameworks/volume-ramp.md`
- Sender reputation, postmaster tools and blocklists: **held**.
  `crm-email-specialist/playbooks/incident-misend-deliverability.md`
- Bounces, complaints and list hygiene: **held**.
  `crm-email-specialist/frameworks/stop-rules.md`
- Spam filters, content and engagement signals: **thin**.
  `crm-email-specialist/playbooks/deliverability.md`; no content-filter and
  engagement-signal model
- Inbox placement and seed testing: **thin**.
  `crm-email-specialist/playbooks/deliverability.md`; no seed-list and
  placement-test method
- Mail privacy protection and metrics after it: **held**.
  `crm-email-specialist/frameworks/metrics-after-mpp.md`
- DMARC reports and monitoring: **held**.
  `crm-email-specialist/frameworks/dmarc-reports.md`
- Misend incidents and containment: **held**.
  `crm-email-specialist/playbooks/incident-misend-deliverability.md`
- Sending infrastructure (ESP, SMTP, dedicated IP): **thin**.
`crm-email-specialist/frameworks/crm-platforms-uae.md`; no ESP selection, shared
  against dedicated IP and SMTP relay rules
### Messaging

**Channels**

- WhatsApp Business API and templates: **held**.
  `crm-email-specialist/playbooks/whatsapp-marketing.md`
- WhatsApp conversation costs and quality rating: **held**.
  `crm-email-specialist/frameworks/whatsapp-cost-model.md`
- SMS, sender IDs and UAE rules: **held**.
  `crm-email-specialist/playbooks/sms-marketing.md`
- RCS, push and in-app messages: **thin**.
  `crm-email-specialist/frameworks/platform-braze-moengage.md`; push and RCS not
  set out as channels
- DM funnels (Instagram, Messenger): **held**.
  `crm-email-specialist/playbooks/dm-funnels.md`,
  `frameworks/dm-platform-limits.md`
- Chatbots and AI replies: **thin**.
  `crm-email-specialist/frameworks/chatbots-ai-replies.md`; no bot design, flow
  and handover method
- Voice, call-centre and callbacks: **missing**. No call-centre, callback and
  voice-agent method
- Message queues and stale rules: **held**.
  `crm-email-specialist/frameworks/message-queue-and-stale-rules.md`
- Opt-in capture and list growth: **held**.
  `crm-email-specialist/frameworks/list-growth-optin.md`
- Health reminders and recycled numbers: **held**.
  `crm-email-specialist/frameworks/health-reminders-recycled-numbers.md`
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

