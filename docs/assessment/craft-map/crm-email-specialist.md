# Craft map: crm-email-specialist

Unit M2 (4gt, 4gw). Packs read: `crm-email-specialist`, `app-marketing`,
`compliance`, `document-shapes`, `ecommerce`, `industry-playbooks`,
`measurement`, `platform-specs`, `taste`, `uae-market`.

Topics: 75. Held: 49. Thin: 24. Missing: 2.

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

Continues in crm-email-specialist-2.md.
