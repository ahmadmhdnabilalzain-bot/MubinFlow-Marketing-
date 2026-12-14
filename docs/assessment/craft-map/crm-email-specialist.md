# Craft map: crm-email-specialist

Unit M2 (4gt, 4gw). Packs read: `crm-email-specialist`, `app-marketing`,
`compliance`, `document-shapes`, `ecommerce`, `industry-playbooks`,
`measurement`, `platform-specs`, `taste`, `uae-market`.

Topics: 75. Held: 51. Thin: 23. Missing: 1.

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
- HTML email coding and client quirks: **held**.
  `crm-email-specialist/library/g6/email-client-rendering.md`,
  `crm-email-specialist/library/g6/mjml-build.md`
- Accessibility and plain-text versions: **held**.
  `crm-email-specialist/library/g6/accessible-email.md`
- Arabic and right-to-left email: **held**.
  `crm-email-specialist/library/g6/rtl-email-build.md`
- Copy for email and CTAs: **held**.
  `crm-email-specialist/playbooks/email-campaign.md`
- Testing: A/B, small lists, holdouts: **held**.
  `crm-email-specialist/frameworks/testing-small-lists.md`
- Campaign build sheets and QA: **held**.
  `crm-email-specialist/templates/email-campaign.md`, `checklists/pre-send.md`
- Send time and timezone strategy: **held**.
  `crm-email-specialist/library/g6/send-time-method.md`
- Newsletter and content programmes: **thin**.
  `crm-email-specialist/playbooks/email-campaign.md`; no editorial calendar or
  newsletter-growth method
- Transactional and service email: **held**.
  `crm-email-specialist/library/g6/transactional-and-newsletter.md`
### Deliverability

**Technical**

- SPF, DKIM, DMARC and BIMI: **held**.
  `crm-email-specialist/playbooks/deliverability.md`,
  `frameworks/dmarc-reports.md`
- Bulk sender rules (Google, Yahoo, Microsoft): **held**.
  `crm-email-specialist/library/g6/bulk-sender-thresholds.md`
- Domain and IP warm-up and volume ramp: **held**.
  `crm-email-specialist/frameworks/volume-ramp.md`
- Sender reputation, postmaster tools and blocklists: **held**.
  `crm-email-specialist/playbooks/incident-misend-deliverability.md`
- Bounces, complaints and list hygiene: **held**.
  `crm-email-specialist/frameworks/stop-rules.md`
- Spam filters, content and engagement signals: **held**.
  `crm-email-specialist/library/g6/spam-filter-model.md`
- Inbox placement and seed testing: **held**.
  `crm-email-specialist/library/g6/inbox-placement-tests.md`
- Mail privacy protection and metrics after it: **held**.
  `crm-email-specialist/frameworks/metrics-after-mpp.md`
- DMARC reports and monitoring: **held**.
  `crm-email-specialist/frameworks/dmarc-reports.md`
- Misend incidents and containment: **held**.
  `crm-email-specialist/playbooks/incident-misend-deliverability.md`
- Sending infrastructure (ESP, SMTP, dedicated IP): **held**.
  `crm-email-specialist/library/g6/esp-and-ip-choice.md`,
  `crm-email-specialist/library/g6/esp-reference.md`
### Messaging

**Channels**

- WhatsApp Business API and templates: **held**.
  `crm-email-specialist/playbooks/whatsapp-marketing.md`
- WhatsApp conversation costs and quality rating: **held**.
  `crm-email-specialist/frameworks/whatsapp-cost-model.md`
- SMS, sender IDs and UAE rules: **held**.
  `crm-email-specialist/playbooks/sms-marketing.md`
- RCS, push and in-app messages: **held**.
  `crm-email-specialist/library/g6/push-and-rcs.md`
- DM funnels (Instagram, Messenger): **held**.
  `crm-email-specialist/playbooks/dm-funnels.md`,
  `frameworks/dm-platform-limits.md`
- Chatbots and AI replies: **held**.
  `crm-email-specialist/frameworks/chatbots-ai-replies.md`,
  `crm-email-specialist/library/e3/chatbot-voice-callback.md`
- Voice, call-centre and callbacks: **held**.
  `crm-email-specialist/library/e3/chatbot-voice-callback.md` (callback and
  WhatsApp calling; no phone-menu build, which needs the owner)
- Message queues and stale rules: **held**.
  `crm-email-specialist/frameworks/message-queue-and-stale-rules.md`
- Opt-in capture and list growth: **held**.
  `crm-email-specialist/frameworks/list-growth-optin.md`
- Health reminders and recycled numbers: **held**.
  `crm-email-specialist/frameworks/health-reminders-recycled-numbers.md`

Continues in crm-email-specialist-2.md.
