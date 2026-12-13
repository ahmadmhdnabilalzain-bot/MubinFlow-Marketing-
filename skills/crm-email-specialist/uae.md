# UAE: what changes for the email, CRM and automation role

Verified: 2026-12-13. Shared facts on people, calendar and buying
behaviour live in [uae-market](../uae-market/SKILL.md); law lives in
[compliance](../compliance/SKILL.md). This file keeps the consequences
for this craft.

## Channel mix

- WhatsApp is the first channel most UAE consumers answer on
  [judgment]; no national figure was confirmed on a page opened for this
  pack, so state none to clients. Treat WhatsApp as the conversation and
  booking channel, email as the receipt, long-form and B2B channel, SMS
  as the reach and reminder fallback.
- Many small clients run on one dispatcher's WhatsApp (Daleel) or
  reception phone (Sahaab). Build for hand-over to that person first.

## Language and direction

- Offer Arabic and English by stated preference. Build separate
  versions; Arabic is right-to-left with its own subject line and test
  render; see [email design](frameworks/email-design.md).
- Urdu and Hindi customers exist (Daleel): WhatsApp replies may need
  those languages; hand over to the client's team for them.
- Language comes from the person's stated choice, never from a name,
  a country code or a guess. Capture for contacts with none stored,
  in this order: the language of the sign-up page or form; the
  language of their last reply; then a one-tap link
  ("العربية | English") in the footer and top line of the next
  message they already consented to, whose answer is stored with the
  date. Until answered, send the language of the sign-up and nothing
  promotional in the other. Never message a contact only to ask if
  they have no consent for that channel.
- Names: store given and family names in separate fields; never infer
  nationality or gender from a name.

## Calendar

- The federal government week runs Monday to Thursday with a half day on
  Friday (7:30 to 12:00); the weekend is Saturday and Sunday [S60].
  Sharjah's government works four days, and most private companies close
  only on Sundays, others on Saturday and Sunday: ask the client which
  days customers are reachable. See the working-week file of the
  [uae-market](../uae-market/SKILL.md) pack.
- Ramadan 2027 begins about Mon 8 Feb 2027 and Eid al-Fitr falls on Tue
  9 or Wed 10 Mar; every date is an astronomical estimate until
  announced [S23]. The dates live in the
  [uae-market](../uae-market/SKILL.md) pack (calendar files). Plan
  sends with evening-heavy engagement (after iftar to late evening);
  adjust copy tone; avoid daytime food imagery in consumer sends.
  [judgment]
- Ramadan channel and time table [judgment, test per client]:
  - Email: after iftar, about 20:30 to 22:30 Gulf time; a second
    window shortly before suhoor is a test, not a default.
  - WhatsApp promotion: inside the 09:00 to 18:00 working rule, for
    example 15:30; never 10:00 for every channel at once.
  - SMS promotion: the same window as WhatsApp.
  - Service and order replies: any hour inside the open window.
  - Avoid the Friday congregational prayer window and iftar time
    itself on every channel.
- Eid wording: say "before Eid" and give real dates; the date of
  Eid is an estimate until announced [S23]. Do not name a day as
  Eid in copy before it is announced.
- Gifting peaks before Eid and in December (Rimal): start flows 3 weeks
  early; set delivery cut-off dates in the copy.
- Salary and payday timing near month end lifts consumer response; test
  per client. [judgment]
- Summer: demand drops as residents travel; AC services peak instead
  (Daleel). Capacity limits can require slowing sends.

## SMS and calls

- The rules for marketing SMS, calls and social-app messages sit in the
  compliance pack's electronic marketing file (consent, sender names,
  the Do Not Call register, the windows). Working rule here: promotional
  SMS and WhatsApp between 09:00 and 18:00 Gulf time. A wider window
  is not confirmed unless the client's own written material or an
  automated check confirms it; the shorter window is the safe
  default [judgment]; screen every promotional list against
  the register. Gateways add their own sender registration steps [S66].
- Details and the playbook: [SMS](playbooks/sms-marketing.md).

## Data and consent

- The federal personal-data law is in force; as at 2026-11-25 a law
  firm reports its executive regulations are still unpublished, so
  re-check before advising on deadlines [S18][S19]. The detail lives in
  the compliance pack's data-protection file
  ([compliance](../compliance/SKILL.md)). DIFC and ADGM clients follow
  their own regimes [S19].
- Do not store health or tax details in marketing tools; keep them in
  the client's regulated systems. Sector rules (healthcare advertising
  approval) come from [compliance](../compliance/SKILL.md).
- Hosting: Zoho opened UAE data centres in Dubai and Abu Dhabi in
  2026 [S82][S33]; Salesforce offers UAE storage on Hyperforce [S84];
  HubSpot has no UAE region [S83]; Bitrix24's UAE site is hosted in
  Europe [S85]. Platform detail in the
  [Gulf CRM framework](frameworks/crm-platforms-gulf.md).

## WhatsApp specifics

- The UAE is a named market on Meta's rate card and AED is a billing
  currency [S10]; read the rate card that day, every quarter. Dated
  snapshot, not current: the card effective 1 October 2026 priced a
  delivered marketing message to a UAE number at AED 0.2115 and
  utility, authentication and service at AED 0.0576 [S79]; the full
  model and the snapshot rule are in the
  [cost model](frameworks/whatsapp-cost-model.md).
- Click-to-WhatsApp ads are common; a first reply opens a free entry
  window of up to seven days (not for Meta Business Agent messages)
  [S10].
- Service replies were free for two years and are charged again from
  1 October 2026, after 1,000 a month per number [S10][S4010]; tell
  clients who budgeted on the old rule. The developer pricing page read
  on 13 Dec 2026 states both the charge after 1,000 and a free entry
  window of up to seven days [S4010]. An earlier read of the consumer
  site (11 Dec 2026) gave different wording (service not charged, 72
  hours); where pages differ, the developer page and the card file
  govern, and the quote says which page and which date.

## Etiquette

- Greetings: "Dear Mr or Ms" or first name by client style; Arabic
  formal greetings for older or senior contacts. Eid and Ramadan
  greetings are welcome; keep them free of offers unless the client
  intends them. [judgment]
- Renewal and reminder customs: reminders by WhatsApp from a known
  number with a named person are welcomed; automated cold-sounding
  notices lose the relationship. [judgment]
- Prayer times: avoid scheduling consumer pushes at the Friday
  congregational prayer window. [judgment]

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
