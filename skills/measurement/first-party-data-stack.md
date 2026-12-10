# First-party data stack

Verified: 2026-12-10. Platform limits, eligibility and region lists
change; re-open the source before quoting a figure to a client.

Use when a client wants to turn its own customer and sales data into
audiences or conversion signals: a warehouse, a CRM feeding an ad
platform, Customer Match or Meta custom audiences, a clean room, the
Google tag gateway or the Data Manager API. Do not use for browser
tags and pixels (see [tracking stack](tracking-stack.md)) or for
de-duplication (see [server-side events](server-side-and-dedup.md)).

## The stack in five layers

1. **Collect**: forms, checkout, call and chat tracking, CRM stages.
2. **Store**: the CRM, a shop platform or a warehouse, one customer key.
3. **Decide**: filter by consent, suppression and purpose. This layer
   is the one most stacks lack; build it before any upload.
4. **Activate**: audiences and conversion events sent to platforms.
5. **Measure**: read results back and test lift (see
   [incrementality](incrementality.md)).

The order is the rule: a feed built from layer 1 straight to layer 4
sends people who declined. Layer 3 is the gate.

## Do you need a warehouse?

Decide by the join you cannot do today, not by fashion [judgment].

- **No warehouse**: under about 5,000 customers, one shop platform or
  one CRM, no offline sales. Use the platform's native connectors and a
  monthly export. A warehouse here is cost without a question to answer.
- **Light warehouse (BigQuery or similar)**: two or more sources must
  be joined (shop, CRM, call tracking, ad cost), or analytics events
  are needed at row level. Start here when a lead-to-sale join is the
  question.
- **Full stack with transformation and reverse sync**: several brands,
  a data person on the client side, and audiences rebuilt daily.

Google Analytics 4 exports raw events to BigQuery. A standard property
exports up to 1 million events a day to the daily export; 360 up to 20
billion; streaming export has no volume cap but is billed per gigabyte
on the BigQuery side [S147]. Check daily event volume against the cap
before promising an export; the page offers filtering to stay under the
cap, and what happens above it is not stated there [unverified].

## Where the data sits (UAE)

- BigQuery runs in three Middle East regions: Dammam, Doha and Tel
  Aviv; none is in the UAE [S148].
- AWS has a UAE region, `me-central-1` [S153]. Azure lists UAE North and
  UAE Central [S154].
- Any platform or warehouse hosted outside the UAE is a cross-border
  transfer under the data law, and an audience upload is also one. The
  rules and the legal position are in the compliance pack: see its data
  protection file through [compliance](../compliance/SKILL.md). Record
  vendor, country and purpose in the client's processing record.
- Rule [judgment]: if a client or its sector insists that data stays in
  the UAE, host the warehouse in a UAE region and send platforms only
  the hashed fields needed for the use case. Say plainly that the
  platform then holds the hashed data abroad.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.

## CRM to ad platform: three routes

1. **Native connector** (the CRM's own Google or Meta link): fastest,
   least control, hard to audit what was sent.
2. **Platform hub** (Google Ads Data Manager): connect a source once,
   reuse it for several destinations [S140]. Direct connections cover
   BigQuery, Snowflake, Salesforce, HubSpot, Zoho CRM, Shopify, Google
   Sheets, cloud storage and databases; which sources serve Customer
   Match and which serve offline conversion import differ, so read the
   table before promising a route [S141].
3. **API from your own job**: the Data Manager API, or Meta's APIs, run
   from a scheduled job that reads the warehouse. Most control, most to
   maintain. Use it when the filter in layer 3 must be code the client
   can audit.

Database and SFTP connections need Google's IP ranges allowlisted in
the client's firewall; the Data Manager page lists them [S140].

## Customer Match (Google)

What it is: a list of customers matched to signed-in Google users, used
on Search, Shopping, YouTube, Gmail and Display [S135].

Eligibility and limits:
- The account needs a good policy and payment history [S136].
- Every policy-compliant account can use lists for observation and
  exclusions. Targeting and manual bid adjustments need 90 days of
  history and more than USD 50,000 lifetime spend [S136]. A small UAE
  account often fails the spend line: it can still use a list as an
  exclusion (existing customers out of acquisition) and as a Smart
  Bidding signal.
- Membership expires after 540 days; a list stays eligible only if at
  least 100 members are added or refreshed inside that window [S136].
- Lists feed Smart Bidding and optimised targeting automatically unless
  the account opts out; manual bidding ignores them [S135].
- Upload only data collected in a first-party context, say in the
  privacy policy that customer data goes to third parties acting on the
  business's behalf, and get consent where law or Google policy needs
  it [S136]. Under 13, sensitive categories and health products are out
  [S136].
- A list that targets a very small audience is not allowed [S136].

Formatting (file or API) [S138][S131]:
- Trim whitespace, lowercase, SHA-256, then hex or Base64 encode.
- Phone in E.164 with the plus sign and country code: a UAE mobile is
  `+9715xxxxxxxx`. A local `05x` number without the code does not match.
- Gmail and Googlemail addresses: remove dots before the `@` and any
  plus part. Other domains: keep dots and plus parts.
- A postal address needs first name, last name, country and postal code
  together, or none of it; a partial address fails the whole request.
  UAE addresses rarely carry a postcode, so rely on email and phone.
- Do not hash mobile IDs or IP addresses [S131]. Do not hash an empty
  string: it passes syntax and wrecks match rate [S130].

Google keeps uploaded files only as long as needed to build the audience
and check policy, and does not use them to enrich profiles [S137].

Confidential matching runs by default for direct connections in Data
Manager: matching happens in a trusted execution environment, and
encryption is optional [S139]. It does not replace consent.

## The Data Manager API

One endpoint sends audiences and events to Google Ads, Display & Video
360, Analytics and Floodlight; Google states that new functionality
will arrive there first [S128]. The Google Ads API is no longer the
advised route for new Customer Match builds [S135].

Facts an integration needs:
- Per Google Cloud project: 300 requests a minute; 100,000 a day for
  ingestion; 50,000 a day for other services [S129].
- A request carries up to 10,000 audience members or 2,000 events, and
  up to 10 identifiers per record [S129]. Batch to those sizes and send
  up to 10 requests at once [S130].
- Validation is fast-fail: one bad record rejects the whole request
  [S130]. Test with `validateOnly: true` first, then read request
  diagnostics after every real send; a clean validation does not prove
  clean processing [S130].
- A daily-quota error means stop until the reset at midnight Pacific
  time; a per-minute error means retry with backoff [S129].
- Multi-source conversions add server data beside the tag. Their data
  does not feed bidding for a 14-day trial period [S134]. Adjust a
  recorded conversion by sending the same `transactionId` [S134].
- The `Consent` object is described as Digital Markets Act consent
  settings [S133]. It does not carry the UAE position; consent for UAE
  contacts is checked in layer 3 before the record leaves.
- Encrypted uploads use Google Cloud KMS or AWS KMS, with support
  differing by use case [S132].

Escalate to the web developer for any build: this pack defines what to
send, not the code.

## Meta custom audiences

- Customer file audiences take SHA-256 hashed email, phone and name
  fields; identifiers such as external IDs and mobile advertiser IDs are
  sent as they are [S145]. Provide several keys per person to raise the
  match rate [S145].
- Meta's own rule for phone: remove symbols, letters and leading zeros,
  with the country code (971 for the UAE) [S145][S3].
- An audience can also be built from Conversions API events without a
  separate upload [S145]: usually the cleaner route for site visitors.
- The advertiser is the controller and Meta the processor for the
  uploaded list; the advertiser warrants it has the rights and a lawful
  basis, and that no one who opted out is included [S146]. Audiences may
  not be sold or transferred [S146].
- Keep the exclusion list as live as the target list: a won customer
  still in a prospecting audience is the commonest waste.

## List hygiene (all platforms)

- Refresh cadence [judgment]: daily for exclusions and stage changes,
  weekly for broad lists. A stale exclusion list costs money every day.
- Suppression: when a person opts out, remove them from every list and
  every outbound event within one day, matching the rule in
  [consent and privacy](consent-and-privacy.md).
- Remove refused cash-on-delivery customers from lookalike seeds
  [judgment]; they teach the platform the wrong buyer.
- Seed by value, not volume: repeat buyers and annual-contract holders
  beat all purchasers [judgment].
- Log each upload: source, count, filter, date, who released it.

## Clean rooms

A clean room lets two parties match and analyse data without handing
over raw rows [S149][S151]. Types met in practice:
- **Platform join**: Google's Ads Data Hub joins Google ad data with the
  advertiser's own data in BigQuery and returns aggregated output only
  [S150]. Amazon Marketing Cloud is built on AWS Clean Rooms and takes
  pseudonymised inputs [S152].
- **General**: BigQuery data clean rooms and AWS Clean Rooms [S149]
  [S151]. BigQuery's are limited to its sharing regions and analysis
  rules do not guarantee that no extraction is possible [S149].

When a UAE client needs one [judgment]: rarely. Reach for one only when
all of these hold: a partner (retailer, bank, telco, publisher) holds
data the client cannot get otherwise; both sides can describe the
question in one sentence; the lawful basis covers the partner join; and
the client has about AED 1 million a month in media or the partner
brings the room. Below that, use first-party lists, Conversions API and
a lift test.

What to do otherwise: a lift or geo test (see
[incrementality](incrementality.md)), a consented first-party list, and
the retailer's own closed-loop report where one exists.

A clean room does not make a join lawful. The legal check comes first.

## Google tag gateway for advertisers

What it is: the Google tag loads from the client's own domain through
its CDN, load balancer or web server, and some measurement requests go
to Google through that domain [S142]. Google recommends it for the most
durable setup [S142].

Choices [S143]:
1. Gateway with CDN: scripts served from the first-party domain.
2. Gateway with server-side tagging: the server does both jobs.
3. Gateway with CDN plus server-side tagging: Google's recommended
   option. The CDN serves scripts; a separate path on the same domain
   routes data to the server container.

Rules that bite [S143]:
- The CDN route needs same-origin paths, such as `/scripts` and
  `/metrics`; the two paths must differ.
- A subdomain works for the server container, but the combined setup
  uses same-origin paths for both.
- Setup is in the Google tag UI or by hand at the CDN [S144].

What it does not do: it does not collect what a visitor declined, and
it does not replace consent mode (see [tracking stack](tracking-stack.md)
and [consent and privacy](consent-and-privacy.md)). Google gives no
uplift figure on its pages, so promise none; measure it (below).

## Tests and records (to measure in the first real job)

Match rate test:
1. Upload the same consented list to the platform; read list size and
   matched members after processing.
2. Pass line: record the rate; flag below the client's own prior upload
   by more than 10 points [judgment]. No outside benchmark is quoted.
3. Record sheet: date, source, rows sent, rows after filter, rows
   matched, identifiers per row, fields used.

Gateway test:
1. Before the change, record the count of Google tag conversions for two
   weeks, with ad-block share if known.
2. After, record the same two weeks; compare against the backend order
   count, not against the first fortnight alone.
3. Pass line: gap to the order system narrows, or stays inside the
   tolerance in [data-quality checklist](data-quality-checklist.md).

Result: to measure in the first real job.

## Worked example: Rimal Roastery (fictional)

Of 9,400 addresses, 6,100 have consent on record. The founder wants a
lookalike of buyers.
1. Layer 3 keeps the 6,100, removes anyone suppressed, and removes
   customers whose cash-on-delivery order was refused.
2. Seed: customers who reordered within 90 days (34 percent of
   customers), not all buyers.
3. Upload email and phone as hashed fields to Meta; phone as `971...`.
   Upload the same filtered list to Google only if the account's
   eligibility allows it; otherwise use it as an exclusion.
4. Exclusion list: all buyers in the last 30 days, refreshed daily.
5. Record the sheet above. The list is released by Layla, not by the
   agent.

## Worked example: Sahaab Skin Clinic (fictional)

The operations manager wants to upload the patient list to find similar
women. Stop. Patient records reveal a health condition: Customer Match
forbids health-related targeting and sensitive categories [S136], and
the data law treats health data as sensitive (see the compliance pack
through [compliance](../compliance/SKILL.md)). Offer instead: website
visitors who consented, enquiry-form leads who ticked advertising use,
and Conversions API events with no treatment detail. Send the question
to the account manager and the clinic's medical director.

## Failure modes

- List size shows zero or tiny: wrong hash, missing country code,
  empty strings hashed, file not UTF-8 [S138][S130].
- Request rejected whole: one bad record in a fast-fail batch [S130].
- Members vanish: 540 days passed with fewer than 100 refreshed [S136].
- Targeting option missing: the account misses 90 days or the USD 50,000
  spend line [S136].
- Conversion counts jump after a gateway change: double firing; check
  event IDs (see [server-side events](server-side-and-dedup.md)).
- Daily quota error at midday: too many small requests; batch [S129].
- Upload without consent proof: stop and escalate.
