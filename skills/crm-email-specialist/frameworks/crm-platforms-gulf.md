# Framework: CRM platforms as used in the Gulf

Verified: 2026-12-10. Prices and region lists move; every figure here
carries its source and date, and a price is read on the vendor's live
page on the day you quote it.

Use when a client is choosing a CRM, inherits one, or asks "where does
our data sit". Do not use to recommend a platform for a client under
200 contacts with no sales team (see the
[data model framework](crm-data-model.md)). The objects, fields and
de-duplication rules are in that file and apply on every platform below;
this file covers what differs in the Gulf. CRM-to-ad-platform routes are
in measurement first-party-data-stack.md, through the
[measurement](../../measurement/SKILL.md) pack.

## 1. The four platforms in brief

Bitrix24
- Data model: lead, deal, contact, company in one workspace with tasks,
  chat and telephony; a flat price per organisation, not per user
  [S87]. Strong where a small team wants one tool for the sales desk.
- UAE data region: a customer on the UAE site (bitrix24.ae) is stored
  in AWS Europe, Frankfurt with Dublin for some services; a region
  move is possible on request [S85]. No UAE-hosted cloud was found;
  UAE residency would need a self-hosted or partner-hosted set-up
  [unverified].
- WhatsApp inside the CRM: the plan lists omnichannel communications
  with WhatsApp among its features [S87]; the setup steps were not read,
  so confirm the Meta connection on the day [unverified].
- Portal lead import: a Marketplace app, PropBridge by a Dubai
  partner, brings Property Finder, Bayut and Dubizzle leads into the
  CRM as leads and de-duplicates them by phone and email; Property
  Finder uses an enterprise API with token authentication, Bayut and
  Dubizzle a pull API and a WhatsApp push webhook [S86]. It is vendor
  material (tier X): test with five real leads before relying on it.
- Price: flat per organisation by plan, billed in USD; a free plan
  covers 1 to 2 users [S87].

Zoho CRM
- Data model: leads, contacts, accounts, deals as modules; editions
  Standard, Professional, Enterprise and Ultimate, priced per user, with
  AED among the billing currencies [S88].
- UAE data region: Zoho opened data centres in Abu Dhabi and Dubai,
  announced January 2026, to host Zoho and ManageEngine cloud products
  [S82]. Whether a given CRM account sits there depends on the data
  centre chosen at sign-up; confirm on the account's own domain and in
  Zoho's data-centre page [S33], and never move an account without a
  data-protection check [judgment].
- WhatsApp inside the CRM: a native business-messaging channel exists
  in Setup under Channels; it needs a verified Meta business and an
  admin to connect [unverified: the help page did not load].
- Portal lead import: no native Property Finder, Bayut or Dubizzle
  connector was found; use a webhook, a form-style email parser or a
  marketplace app, and test it [unverified].

HubSpot
- Data model: contacts, companies, deals and tickets, with a
  lifecycle stage and lead status on the contact; marketing and service
  hubs add email, forms and the WhatsApp channel.
- UAE data region: HubSpot lists data centres in the European Union,
  Canada, Australia and the United States only; a paid customer is
  assigned by the location of the sign-up IP address, a free-only
  customer to the United States [S83]. A UAE client wanting UAE-hosted
  data cannot have it on HubSpot.
- WhatsApp inside the CRM: connects to the conversations inbox with
  Marketing Hub or Service Hub Professional or Enterprise; up to 25
  numbers per WhatsApp Business account; only new messages sync; after
  connecting, messages no longer show in the phone app unless the
  coexistence route is used; a limit of 1,000 template messages a
  month is shared across connected accounts; more than 50
  business-initiated conversations a day needs a verified Meta
  Business Manager [S89]. Price the 1,000 cap into any campaign plan.
- Portal lead import: no native connector found; use a webhook or a
  partner app [unverified].
- Price: per seat and per hub, in USD or local currency; read the
  live page.

Salesforce
- Data model: lead, contact, account, opportunity, with the standard
  objects extended by custom ones; heavier to administer, suited to
  groups with a CRM administrator.
- UAE data region: Hyperforce in the UAE, run with AWS, lets Sales
  Cloud and Service Cloud data stay in the UAE [S84]. Availability
  differs by product: check the Trust and Compliance pages before
  promising residency for a given cloud [unverified].
- WhatsApp inside the CRM: an enhanced WhatsApp messaging channel in
  Setup; each WhatsApp Business account links to one org; templates
  are required for automated messages [unverified: help page did not
  load; sourced from a search summary].
- Portal lead import: through an AppExchange partner app, a webhook
  or middleware [unverified].
- Price: per user per month in several currencies; read the live page
  [unverified until read].

## 2. How to choose

1. Does the contract or sector demand UAE-hosted data? Hospitals,
   banks and some government suppliers often do; read the client's
   contracts and ask the client for their lawyer's written answer (see the
   [compliance pack](../../compliance/SKILL.md)). If yes, shortlist
   Salesforce (Hyperforce UAE) and Zoho (UAE data centres), and drop
   HubSpot [S83][S84][S82]. Braze and MoEngage list no UAE data
   centre either; MoEngage's Singapore centre is closed to new
   onboarding, so it is not an option for a new account
   ([Braze and MoEngage](platform-braze-moengage.md)). Done when the
   answer is written with its source.
2. Count users who will log in daily. Under about 5: a flat-price
   tool fits [judgment]; over 25: per-user pricing needs a quote.
3. Name the lead sources that must arrive in the CRM: portals, ads,
   website forms, WhatsApp. A property brokerage lives on portal
   leads, so the portal connector decides the platform.
4. Check the WhatsApp route against the cost model: the CRM's
   template cap and the provider's mark-up sit on top of Meta's rates
   (see the [cost model](whatsapp-cost-model.md)).
5. Choose the smallest tool that carries the data model and the SLA;
   record the reason on the `lifecycle-map`.

## 3. Portal lead import: the rules

- A portal enquiry reaches the CRM within a minute or it is late: the
  [sales-marketing SLA](sales-marketing-sla.md) clock starts at portal
  receipt, not at CRM entry.
- De-duplicate by normalised phone first (E.164, no spaces), then email;
  a portal lead who is already a deal is attached to it, not a new lead.
- Store the portal name, the listing reference and the agent as
  fields; they feed the [lead-source taxonomy](lead-source-taxonomy.md).
- Portal leads carry no marketing opt-in for the client's own
  campaigns: an enquiry permits a reply to that enquiry. Add consent
  before any later broadcast
  ([consent playbook](../playbooks/consent-and-preferences.md)).
- Portal fees and API access are billed by the portals; ask the client
  for the account manager's name before building [S86].

## 4. Worked example: Marjan Properties (fictional, not a fixture client)

A 9-agent Dubai brokerage takes about 600 portal enquiries a month,
mostly by WhatsApp. Question: Bitrix24 or Zoho?

- Data residency demanded by no contract; the client's concern is
  speed of reply. Step 1 does not eliminate any platform.
- Portal sources: Property Finder, Bayut, Dubizzle. Bitrix24 has an
  existing connector for all three [S86]; Zoho has none found.
- Users: 9 agents and 2 managers, so 11; Bitrix24 flat price fits.
- Decision: Bitrix24, with a five-lead test of PropBridge, and the
  note that data is stored in Europe, told to the client in writing
  [S85]. Revisit if the client wins a government contract.
- Not done: no message was sent; the test uses internal numbers.

## Failure modes

- Choosing on price alone and discovering later that data sits outside
  the UAE when a contract asks.
- Trusting a portal connector without a test: leads arrive without the
  listing reference and agents cannot route them.
- Counting WhatsApp inside the CRM as free: Meta's rates, the
  provider's mark-up and the CRM's caps all apply.
- Treating an enquiry as consent to market.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
