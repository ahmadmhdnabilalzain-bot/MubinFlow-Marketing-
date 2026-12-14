# Google Ads conversion upload, adjustment and the Data Manager API

Verified: 2026-12-14 on Google's own pages: Google Ads API offline
conversions [S31407] and adjustments [S31408], the Data Manager API
guides and limits [S31409][S31410][S31411][S31412] and the Google Ads
Help page on importing conversions [S31413]. The routes changed in
2026; read the dates below before advising on any new build.

Read when a CRM sale, call or lead stage must reach Google Ads, a
value must be corrected after the fact, an upload fails, or someone
asks which API to use. GA4 and Meta uploads are in [offline events
to GA4](offline-events-to-ga4.md); consent fields in [consent and
privacy](consent-and-privacy.md).

## Map

- Lines 22-52: which route to build on, and the dates.
- Lines 53-96: identifiers, precedence, hashing, time stamps.
- Lines 97-137: adjusting, retracting and restating.
- Lines 138-174: limits, delays, errors and a worked case.
- Lines 175-212: dated history of ad API conversion changes.

## Which route, and the dates

1. **New builds use the Data Manager API.** Since 15 June 2026 new
   offline conversion and enhanced-conversions-for-leads
   implementations must use it, not the Google Ads API [S31407].
2. **Google Ads API uploads fail for projects that were idle.**
   `UploadClickConversions` returns
   `CUSTOMER_NOT_ALLOWLISTED_FOR_THIS_FEATURE` if the Cloud project
   (or the legacy developer token) made no offline conversion upload
   request between 17 December 2025 and 15 June 2026 [S31407].
3. The legacy developer token sunset on 9 September 2026; access is
   per Cloud project [S31407].
4. Google calls offline conversion import a legacy feature without
   the durability of enhanced conversions for leads, and points to
   the Google Ads Data Manager interface [S31413].
5. A **conversion action** must exist first, of type `UPLOAD_CLICKS`
   and status ENABLED for click uploads. After creating a new
   action wait 4 to 6 hours before the first upload [S31407][S31413].
6. Enhanced conversions for leads needs the customer data terms
   accepted and enablement ON; the Ads API exposes them as
   `accepted_customer_data_terms` and `enablement_setting`
   [S31407]. Failing that, errors such as
   `CUSTOMER_NOT_ENABLED_ENHANCED_CONVERSIONS_FOR_LEADS` follow
   [S31407].

Decision: a UAE clinic, showroom or real-estate client with leads
that close offline: capture `gclid` on the form, store it with the
lead, and send the closed deal through the Data Manager API with the
hashed email or phone as well. Done when a test lead appears as an
imported conversion in the conversion action's diagnostics.

## Identifiers, precedence, hashing, time stamps

- Send every click identifier you captured. When several are set,
  Google Ads uses `gclid`, then `wbraid`, then `gbraid` [S31407].
- When it falls back to `wbraid` or `gbraid` (no `gclid`), it
  ignores any user identifiers on that conversion; cart data and
  custom variables are also unsupported without a `gclid` [S31407].
  So always keep the `gclid` next to the hashed email or phone.
- Do not set custom variables or external attribution data on a
  conversion that carries user identifiers: Google Ads then ignores
  the user data [S31407].
- One to five user identifiers per conversion in the Ads API
  (hashed email, hashed phone); the Data Manager API takes up to 10
  identifiers per event [S31407][S31409].
- Normalise before hashing: trim whitespace, lowercase, SHA-256 as
  hex or Base64 [S31414]. For `gmail.com` and `googlemail.com` only,
  remove dots and everything from the first `+` in the local part.
  Phones in E.164 with the plus sign and country code (UAE numbers
  start `+971`). Do not strip dots for other domains [S31407].
- Do not hash country, state, city or postcode; hash names and
  street address [S31407]. Given name, family name, region code and
  postcode must all be present if an address is sent [S31411].
- Conversion time carries a time zone offset in the Ads API
  (`yyyy-mm-dd HH:mm:ss+|-HH:mm`) and must be after the click. Any
  valid zone is accepted; use the account's zone so the counts match
  the interface [S31407]. The Data Manager API takes RFC 3339 [S31411].
- Set the conversion's consent field (`ad_user_data` GRANTED or
  DENIED). If it is left unset, the conversion may not be
  attributable [S31407].
- `order_id` (Data Manager: `transactionId`) is optional but
  strongly recommended: it deduplicates and is the key for every
  later adjustment. If you set it on import you must use it for
  adjustments [S31407][S31411].
- Within one conversion action the Data Manager API keeps the first
  event for a transaction id and treats later ones as adjustments
  [S31411].
- Data Manager events need at least one of: an ad identifier
  (`gclid`, `gbraid` or `wbraid`, landing page IP address, lead id,
  match id), session attributes, user data or device IP. Lead id
  and match id are accepted but not yet used for attribution, so an
  event with only those is not attributed [S31411].
- Hotel commissions: only same-month clicks; uploads after 4 am
  Pacific on the first day of the next month are ignored [S31407].

## Adjusting, retracting and restating

Ads API route (legacy) [S31408]:
1. Adjustments work for `gclid` and `gbraid` conversions, not
   `wbraid`, and not for conversion actions of type UNKNOWN.
2. Identify the conversion by `order_id`. A `gclid` and conversion
   time pair also works but the page calls it less durable.
3. The adjustment has a type (retraction or restatement; the code
   names it `ConversionAdjustmentType`), an adjustment time, and for
   a restatement the adjusted value.
4. Set `partial_failure` to true on every request.
5. The page gives no time limit for adjusting. Do not state one; the
   time window was not read from a primary page [unverified].

Data Manager API route (new builds) [S31412]:
1. Send an `IngestEvents` request with the same transaction id, the
   same destination and conversion action, and the new fields. No
   adjustment type is set: the API infers it.
2. The request must still pass full validation, including at least
   one identifier; otherwise it fails with `NO_IDENTIFIERS_PROVIDED`.
3. `conversionValue` and `currency` are overwritten: the new value
   replaces the old in reporting and bidding without adding to the
   conversion count. During the 14-day multi-source trial, value
   updates are disabled.
4. `userData` is added only if the original event had none;
   otherwise it is ignored, never merged. Upload supplemental user
   data within 24 hours of the original event.
5. All other fields (the `gclid` for example) are not updated.
6. A transaction id that matches nothing is treated as a new
   conversion, attributed from the identifiers sent.
7. Store sales and call conversions cannot be adjusted.
8. The pages read describe overwriting a value on this route; none
   describes a retraction type or says that a zero value cancels a
   sale [unverified]. Check the page before promising a client a
   clean retraction.

Multi-source conversions (allowlist only for some types): events
sent through the Data Manager API as an extra source to the Google
tag do not reach bidding for a 14 day trial; after it, new ones
become biddable [S31410][S31412].

## Limits, delays, errors and a worked case

- Reporting: imported conversions appear on the click's impression
  date, not the upload date or the conversion time. Statistics can
  take up to 3 hours to appear for last click, longer for other
  models [S31407]; the Help page says allow 24 to 48 hours for
  processing [S31413].
- Upload an extra day of data each run, because conversions within a
  day of the click may not be recordable yet; Google does not count
  duplicates [S31413].
- The conversion action's click-through window (1 to 90 days) bounds
  how old a click may be; an older click returns `EXPIRED_EVENT`
  "click occurred before this conversion's click-through window"
  [S31407][S4005].
- Data Manager API project limits: 100,000 ingestion requests a day
  and 300 a minute; 50,000 a day for other services. A request holds
  up to 2,000 events and 10 destinations. Send up to 10 concurrent
  requests; on a per-minute `RESOURCE_EXHAUSTED` (HTTP 429) retry
  with backoff, on a daily one pause until midnight Pacific
  [S31409].
- A success response does not mean the conversion was attributed;
  read the diagnostics (`offline_conversion_upload_client_summary`)
  [S31407].
- Ads API request fields: `partial_failure` must be true;
  `validate_only` checks without importing; `job_id` is an integer
  from 1 to 2,147,483,647 that groups requests [S31407].
- Result files on the Help page are removed 30 to 60 days after the
  upload [S31413].

Worked case: a Dubai dental clinic closes a AED 4,800 treatment 9
days after the click. The CRM holds `gclid`, email, `+971` phone,
and consent. The job sends one Data Manager event: `transactionId`
`deal-5521`, value 4800 AED, `gclid`, hashed email and phone, event
time with offset. Two weeks later the patient pays AED 3,900 after a
discount: the job sends the same `transactionId` with value 3900,
the same `gclid` and the same destination; the value is overwritten
and the conversion count stays at one [S31412].

## Dated history of conversion and attribution changes (ad APIs)

Google Ads API release notes read 2026-12-14 [S31427], plus the dates
above. Use it to tell whether an old script or a client's old advice
still holds.
- 17 Dec 2025 to 15 Jun 2026: the window in which a project must have
  made an offline upload request to keep Ads API access [S31407].
- 22 Apr 2026 (v24): `Campaign.view_through_conversion_optimization_
  enabled` added.
- 13 May 2026 (v24.1): lift reports gain control and treatment
  values, point estimates, margins of error and p-values.
- 15 Jun 2026: new offline and enhanced-conversions-for-leads builds
  must use the Data Manager API; GA tag Ads cookie collection moves to
  consent mode as the single control [S31407][S31426].
- 22 Jul 2026 (v25): third-party conversion attribution partners for
  YouTube, set per customer or per campaign.
- 19 Aug 2026 (v25.1): Brand Lift and Conversion Lift reporting
  (`LiftMeasurementConfig`, 24 new Conversion Lift metrics), limited to
  allowlisted accounts; a metric for the original conversion value
  before value rules.
- 9 Sep 2026: legacy developer token sunset [S31407].
- 23 Sep 2026 (v25.2): Firebase ad impression conversion action types
  and the in-app ad revenue category.
- 14 Oct 2026 (v26): `ConversionTrackingSetting.enablement_setting`
  and `effective_enablement_setting` replace reading
  `enhanced_conversions_for_leads_enabled`; new `MESSAGE_LEAD`
  category; `ConversionAttributionEventType.CLICK` split out of
  UNKNOWN; Search Lift for allowlisted accounts.
- 11 Nov 2026 (v26.2): conversion attribution event type and
  conversion-or-adjustment lag bucket segments for hotel segments.
- 9 Dec 2026 (v26.3): lift outcome metrics for Brand, Conversion and
  Search Lift; more `*_by_conversion_date` metrics.
Meta: 7-day and 28-day view windows stopped being returned from 12
January 2026 [S4][S5]. Snapchat changes: November 2024 and February
2025 [S16503]. Meta's changelog page did not load as text today
[unverified].
