# GA4 property and data stream set-up

Verified: 2026-12-13. Admin screens move; the settings and limits below
are from Google's own help pages on that date. Build order and the
quality gate are in [the build playbook](playbooks/gtm-ga4-build.md).

Use when creating or auditing a client's GA4 property: time zone,
currency, streams, enhanced measurement, session timeout, internal
traffic, referral exclusions, cross-domain and data filters.

## Map

Sections in order: account, property and roles; web stream and
enhanced measurement; session timeout; internal, developer and
hostname filters; cross-domain and referral exclusion; failure modes.

## Account, property, roles

- Structure: up to 100 accounts, up to 2,000 properties per account;
  one property per site or app, streams per touchpoint [S4146].
  Decision rule: one property per brand and market; never one property
  across two clients, because audiences, retention and filters are
  per property. Default: one web stream per domain family.
- Owner of record: the client creates the account in their own Google
  login and connects it by the Connect button; the agency never owns a client
  property [judgment, agrees with S4130 for Tag Manager].
- Roles: Administrator, Editor, Marketer, Analyst, Viewer. Editor has
  full control of settings but cannot manage users [S4139]. Default:
  client owner Administrator; two Administrators advised. Our access is
  what Connect grants; the client adds no one for us.
- Time zone and currency are set at creation. A time zone change only
  affects data going forward and leaves a flat spot or a spike; do not
  change it more than once a day [S4147]. Default for a UAE client:
  `(GMT+04:00) Dubai`, currency AED. Trap: a property left on the
  creator's home time zone makes daily revenue disagree with the till
  by up to a day; check it before launch, not after.
- Currency: purchase `value` needs `currency` at the event level
  [S4144]. For a client that sells in AED only, send `AED` on every
  purchase; a missing currency drops the revenue from reports.

## Web stream and enhanced measurement

Editor or above turns the options on or off in Admin, Data streams,
the stream, Enhanced measurement [S4103]. Each option is an event with
parameters. If the Google tag is used, each event must also be allowed
under automatic event detection in the tag settings [S4103].

- Page views `page_view`: on every load or history change; cannot be
  turned off [S4103].
- Scrolls `scroll`: first time 90% depth is visible [S4103].
- Outbound clicks `click`: link leaves the current domain [S4103].
- Site search `view_search_results`: URL key `q`, `s`, `search`,
  `query` or `keyword` [S4103].
- Video `video_start`, `video_progress`, `video_complete`: YouTube
  embeds with the JS API on; progress at 10, 25, 50, 75% [S4103].
- File downloads `file_download`: link to a common file type [S4103].
- Form interactions `form_start` (first interaction with a form in a
  session) and `form_submit` (form submitted); parameters `form_id`,
  `form_name`, `form_destination`, plus `form_submit_text` on submit;
  parameters reach reports only through custom dimensions [S16516].
  Trap: a form-posting pixel or widget can fire these two events
  almost together; do not count `form_submit` as a lead without
  checking it against the thank-you event.

- Page views: the advanced setting that listens for history changes
  (`pushState`, `popState`, `replaceState`) [S4103] is what makes a
  single-page site count page views. Trap: a site that also pushes its
  own `page_view` from the data layer then counts every page twice.
  Check: Tag Assistant shows two `page_view` per navigation.
- Site search: five default query keys [S4103]. Add the site's real
  key (`s`, `keyword`, `?search=`) in the advanced setting. Trap: an
  Arabic-language site search that posts a form has no URL key, so
  `view_search_results` never fires; send it from the data layer.
- Outbound clicks: links to domains in the cross-domain list do not
  fire `click` [S4103][S4112]. Trap: a booking engine on another
  domain that is not in the list shows as outbound and as a referral.
- Form events: Decision rule: turn the form options off whenever the
  site has a real form success page or data layer event. The built-in
  `form_submit` fires on the submit action, not on success, so a
  failed validation counts as a lead [judgment].

## Session timeout and engaged sessions

- Default timeout 30 minutes of inactivity; no maximum length
  [S4114]. Change under the web stream, Configure tag settings, Show
  all, Adjust session timeout. The same screen sets the engaged-session
  timer in seconds [S4114].
- Decision rule: leave the 30 minutes. Lengthen it only for a page
  with long reading or video that is not sending events; each change
  moves session counts and engagement rate for the whole property, so
  note the date in the change log [judgment].
- Session ID is the start timestamp in seconds; the number counts the
  user's sessions. Measurement Protocol and data import events do not
  carry them unless you send them [S4114][S4136].

## Internal, developer and hostname filters

- Internal traffic is two steps: define the IP rule, which adds
  `traffic_type` to every event, then create the data filter [S4109].
  Web only, IPv4 and IPv6, ranges in CIDR, up to 10 data filters per
  property [S4109].
- A data filter is permanent: excluded data is never processed and
  never reaches BigQuery [S4108]. Filters do not touch history.
- Order: all active Include filters are unioned first, then Exclude
  filters run in turn [S4108].
- Default: create the filter in Testing state, check that your own
  office traffic carries `traffic_type=internal` in DebugView [S4138],
  then set it Active. Trap: activating before testing deletes real
  data for good. Staff on mobile data and home broadband are not
  covered; for them use a debug-mode or a cookie-based flag
  [judgment].
- Developer traffic filter removes events sent in debug mode [S4108].
  Hostname filter excludes domains you do not own that copy your tag
  [S4108]; use it when scrapers or staging hosts send events.

## Cross-domain and referral exclusion

- Cross-domain: every domain carries the same `G-` ID from the same
  stream; list the domains under Configure your domains; conditions
  are OR; the `_gl` linker parameter rides on links and forms [S4112].
- Trap: a click that is a script redirect, an iframe or a payment page
  that strips parameters loses `_gl`; the visitor reappears as a new
  user from a referral. Test by clicking through to the end of the
  funnel and reading `_gl` in the address bar [judgment].
- Unwanted referrals: up to 50 per stream; the event gets
  `ignore_referrer=true` [S4113]. Use for payment gateways and
  booking engines that send people back. Self-referrals from your own
  subdomains are recognised automatically [S4113].
- Last non-direct click means a person first attributed to a bad
  referral stays attributed to it on later direct visits within the
  lookback window [S4113][S4104]. Fix the list, then expect the old
  tag to fade over the window, not at once.

## Failure modes

1. Two tags: a hard-coded gtag and a GTM tag both send `page_view`.
   Check: Tag Assistant lists two Google tags with one `G-` ID.
2. Enhanced measurement scroll counted as engagement; it is a 90%
   event, not time on page. Do not report it as reading.
3. Time zone wrong; revenue shifts a day against the point of sale.
4. Internal filter active before test; real data lost.
5. Cross-domain list missing the booking or payment host.
6. Property shared by two brands; filters and retention collide.

## Choosing

- Enhanced measurement on by default for a new web stream; switch off
  the options a site does not need (site search without a search box,
  video without YouTube embeds) so events do not mislead [S16516].
- Lead forms: use `form_submit` only to find forms; count the lead on
  a thank-you event or a custom event from the form's own success
  state, and register the parameters you report on as custom
  dimensions [S16516].
- A site search that uses another query key: add it in the advanced
  setting; the defaults are `q`, `s`, `search`, `query`, `keyword`
  [S16516].
