# Framework: the CRM data model

Use when designing or auditing a CRM, or when two tools disagree about
who a customer is. Skip for a client with under 200 contacts and no
sales team: a spreadsheet and a form tool will do.

## Core objects

- Contact: a person. One record per person; email or phone is the key.
- Company: an organisation. B2B only; contacts link to one primary
  company.
- Deal (or opportunity): one chance of revenue with an amount, a
  stage, an owner and a close date. Many deals per company.
- Activity: call, meeting, email, WhatsApp, note. Logged, never
  retyped into fields.
- Ticket or job: service work after the sale, where used.

Rule: a fact lives once. Lead source lives on the contact (first
touch) and the deal (the touch that created it); stage lives on the
deal; consent lives on the contact with channel, date and wording.

## Field groups a senior sets up first

- Identity: name, email, mobile in E.164 (+ then country code, digits only),
  preferred language, company link.
- Consent per channel: status, date, source, wording version, proof
  link. Never one global "subscribed" flag.
- Source: first-touch source, medium, campaign; latest-touch values;
  see [lead sources](lead-source-taxonomy.md).
- Lifecycle: stage, stage date, owner, lead status.
- Value: first-order date, last-order date, order count, lifetime
  value, deal amount, currency (AED unless stated).
- Quality: lead score, fit flag, lost reason (picklist, mandatory).

## Pipeline stages

Name stages by buyer evidence, not seller activity: "Discovery call
held" beats "Qualifying". Every stage has an entry test a manager can
check and a maximum age; a deal past it shows in a stale list.
Keep to five to seven open stages. [judgment]

## De-duplication rules

- Match key: normalised email first; then mobile in E.164; then
  name plus company. Normalise before matching: lower-case email,
  strip spaces, hyphens and brackets; drop the leading 0 of a UAE
  national number and add +971; keep any other country code as given.
- Merge keeps the oldest creation date, the earliest source, the
  strictest consent state (an opt-out wins), and all activity.
- Never auto-merge on name alone. Review queue for fuzzy matches.

## Worked mini-example

Daleel Home Care keeps jobs in a spreadsheet. Model: contact (the
household), job (a custom object: date, service, AED value, technician)
and a contract deal. Mobile in E.164 is the key because customers use
WhatsApp, not email. A repeat-job flow reads "last job date" and
"service type" from the job object, so the AC-service reminder fires
11 months after the last service.

## Failure modes

- Free-text lead source: reports become unusable. Use picklists.
- Consent copied by import without proof: the list may be unsendable.
- Deals created with no amount: pipeline value reads zero and nobody
  trusts the report. Make amount mandatory at the proposal stage.

## Vendor behaviour, read 2026-12-14 [S15102]

HubSpot deduplicates contacts by email address and companies by domain
name on every create, import and form submission. An import with a
matching email updates the existing contact, only for mapped columns,
and deletes nothing. A secondary email used as the unique identifier
can replace the primary on the existing contact: include the primary
Email column to stop it. Contacts with no email (phone and WhatsApp
only) are not de-duplicated by email; give them a custom unique-value
property holding the E.164 mobile, or they will multiply [judgment].
Companies can use a custom unique ID property instead of domain.

## Zoho CRM duplicates, read 2026-12-14 [S16205]

- Prevent first: mark email or mobile a unique field; a second record
  with the same value alerts or is blocked on create.
- Find and Merge, from one record: matching criteria with six field
  slots, up to three records merged at a time, master record chosen
  by you. Needs the Find and Merge permission.
- De-duplicate, from the list view: up to three fields at a time (for
  example Email and Company). Exact copies merge by themselves; any
  conflict (same name and company, two phones) is merged by rule (the newest
  verified record is the master) and logged. Trap: a scan on Email alone misses
  people entered
  with two addresses.
- Merge keeps the strictest consent: check the opt-out field survived.

## Salesforce duplicate rules, read 2026-12-14 [S16206]

Metadata API fields, as set in Setup > Duplicate Rules:

- `actionOnInsert` and `actionOnUpdate`: Allow or Block. Allow with
  `operationsOnInsert` alert shows a dialog (`alertText`, only valid
  with Allow); report adds the event to the duplicates report. Block
  stops the save and returns an API error.
- API loads: an Allow rule returns an error unless the call sets
  `allowSave` true in the DuplicateRuleHeader; a Block rule cannot be
  passed. A bulk load needs the header or a blocked row fails.
- `securityOption`: EnforceSharingRules means a duplicate the user
  cannot see is not found, so the save proceeds with no message;
  BypassSharingRules finds it. Trap: a rep with a narrow view makes
  duplicates the rule cannot see.
- `sortOrder` sets which rule runs first; a rule can match across
  objects (a Lead against Contacts) through an object mapping.
- `isActive` false means the rule does nothing: check after deploy.
- Matching rules, read 2026-12-14 [S17926]: each item names a field
  and a method, Exact or a fuzzy one (first name, last name, company
  name, phone, city, street, zip, title). Blank behaviour defaults to
  NullNotAllowed: two records with a blank phone do not match on it;
  MatchBlanks makes them match, which merges unrelated people. A
  rule is per object and must be Active to deploy as such. The help
  page on each fuzzy method rendered empty, so how a fuzzy method
  treats Arabic spellings is [unverified]: test with five known
  pairs before trusting it.

## Choosing

- Under 200 contacts, no team: spreadsheet and form. Not a CRM.
- B2C home services on WhatsApp: contact keyed on mobile, a job
  object, no company object.
- B2B with long cycles: company, contact and deal, deal stages named by
  buyer evidence.
- Retail with an e-commerce store: the store is the source of order
  data; sync orders, do not retype; contact keyed on email.
- Group company with several brands: one parent company and brand as a
  property or child company, so the group sees one customer.
- Clinic: contact and appointment only; clinical notes stay in the
  clinic's own system.

## Traps

- A second "subscribed" flag per tool: they drift. One consent record
  per channel on the contact.
- Currency left blank on deals when a client quotes in USD.
- Mobile numbers stored as typed (050..., +971 50..., 0097150...):
  normalise at the form.
- Merging two contacts and losing the opt-out: the strictest state
  wins.
- Stage names changed mid-year with no mapping: reports break.
