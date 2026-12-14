# GA4 and GTM mastery questions (T2, part 2)

Technical interview questions answered from the pack alone;
no hands-on task (LEDGER 4gs). Verified: 2026-12-13. Level `expert`
marks a question that needs a trap or a diagnosis, not recall.

### Q21
Name the four consent mode types and what v2 added.
- Answer: ad_storage, analytics_storage, ad_user_data, ad_personalization. v2
  added ad_user_data and ad_personalization; if they conflict with
  allow_ad_personalization_signals, personalisation is off.
- Level: senior
- File: gtm-consent-mode.md

### Q22
Basic against advanced consent mode: what does each send before a choice?
- Answer: Basic loads no Google tags until the banner choice and sends nothing,
  so there is no modelling. Advanced loads tags with a denied default and sends
  cookieless pings, which enable modelling.
- Level: senior
- File: gtm-consent-mode.md

### Q23
What are the eligibility numbers for GA4 behavioural modelling, and what should
a small UAE site assume?
- Answer: 1,000 events a day with analytics_storage denied for 7 days and 1,000
  daily granted users on 7 of the previous 28 days, with no guarantee. A small
  site should assume no modelling and report observed numbers as a floor.
- Level: expert
- File: gtm-consent-mode.md

### Q24
Why use wait_for_update and what is a safe starting value?
- Answer: An asynchronous banner may not have called update before tags send;
  wait_for_update gives it milliseconds to do so. The documented example is 500
  ms. Without it the first page view is sent as denied.
- Level: expert
- File: gtm-consent-mode.md

### Q25
A returning visitor who accepted last week is treated as denied. What is the
likely fault?
- Answer: The update call fires only on the click, not on page load from the
  saved choice. Read the CMP cookie on every page and call update.
- Level: expert
- File: gtm-consent-mode.md

### Q26
What does Additional Consent Checks offer on a tag, and which setting for a Meta
pixel?
- Answer: Not set, No additional consent required, or Require additional consent
  for tag to fire (fires only if all listed types are granted). The Meta pixel
  gets Require additional consent, with ad_storage.
- Level: senior
- File: gtm-consent-mode.md

### Q27
What does url_passthrough need, and what is its trade-off?
- Answer: The Conversion Linker tag with Enable linking on all page URLs (or the
  parameter set before the snippet). It keeps click ids in URLs when cookies are
  denied, so URLs carry gclid; the client's adviser decides.
- Level: expert
- File: gtm-consent-mode.md

### Q28
How many workspaces does a free GTM container allow and what is the rule for
releases?
- Answer: The default plus 2 more (unlimited in 360). One change per workspace
  and version, Preview then QA environment then Live, and read the Workspace
  Changes list before Submit.
- Level: senior
- File: gtm-web-container.md

### Q29
What are the GTM permission levels and the two ownership rules?
- Answer: Account: view or administer. Container: read, edit, approve, publish.
  Keep at least two administrators and keep the account owned by the client
  organisation, not the agency.
- Level: senior
- File: gtm-web-container.md

### Q30
Why clear the ecommerce object before each ecommerce push?
- Answer: The data layer merges objects; without pushing ecommerce: null first,
  items from the earlier event persist into the next event.
- Level: expert
- File: gtm-web-container.md

### Q31
When is a server container justified and when not?
- Answer: Justified when ad spend makes a 10 to 20 percent recovery pay hosting,
  pages are slow with many third-party tags, CRM events must be hashed off-
  page, or long-lived first-party cookies are wanted. Not by default: it adds
  cost and a second place for faults and does not fix missing events.
- Level: senior
- File: gtm-server-side.md

### Q32
What does Google estimate a Cloud Run tagging server costs, and what minimum is
advised?
- Answer: About USD 45 a month per server (1 vCPU, 0.5 GB, CPU always
  allocated), with at least 2 instances advised, plus a preview server. 2 to 10
  servers handle about 35 to 350 requests a second.
- Level: senior
- File: gtm-server-side.md

### Q33
Why map a subdomain of the client site to the tagging server?
- Answer: The server can then set HttpOnly cookies that page scripts cannot
  read, and cookies are first-party. The client owns the DNS record and Cloud
  project; a CNAME on an agency domain defeats the purpose.
- Level: expert
- File: gtm-server-side.md

### Q34
Server events for Meta double count against the pixel. What is missing?
- Answer: A shared event_id passed from the browser and matching event names, so
  the platform merges them; also check fbp/fbc and user data for match quality.
- Level: expert
- File: gtm-server-side.md

### Q35
What does the standard GA4 BigQuery export hold and what are the limits?
- Answer: Raw unsampled events in daily tables events_YYYYMMDD; standard
  properties up to 1 million events a day; streaming has no volume limit, costs
  USD 0.05 a GB and omits new-user and new-session traffic source data. Google
  signals data is not exported; a past export cannot be repeated.
- Level: senior
- File: ga4-bigquery-and-api.md

### Q36
Daily revenue from BigQuery is off by evening orders against the interface. Why?
- Answer: event_timestamp is in microseconds UTC; grouping by UTC date moves
  four hours of each Dubai evening to the next day. Convert to Asia/Dubai first.
  Late events also update daily tables for up to 3 days.
- Level: expert
- File: ga4-bigquery-and-api.md

### Q37
What makes a Measurement Protocol event join the right session?
- Answer: client_id (or app_instance_id) from the tagged visit, plus session_id
  and engagement_time_msec; session_id lets the session's geography and device
  apply when sent within 24 hours of the session start.
- Level: expert
- File: ga4-bigquery-and-api.md

### Q38
What are the three layers you check, in order, when a tag does not fire?
- Answer: Page (data layer values and timing), container (trigger, variables,
  consent), network (request and parameters), then the property (receipt, key
  event, processing). Stop at the first fault.
- Level: senior
- File: gtm-debugging.md

### Q39
Why can a client not see your Tag Assistant preview on their phone?
- Answer: The debug interface shows only in the browser that started preview.
  Share an environment preview link for a client.
- Level: senior
- File: gtm-debugging.md

### Q40
What does the checker say to a plan that is active on the internal filter but
untested?
- Answer: An error: the filter is active but was not tested, and excluded data
  is lost permanently. Set it to testing, check traffic_type in DebugView, then
  activate.
- Level: senior
- File: scripts/check-tracking-plan.mjs
