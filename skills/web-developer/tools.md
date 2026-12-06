# Tools the web developer operates

Verified: 2026-12-06

Per tool: use, settings and reports that matter, limits, what a
program can do, pitfalls.

## Google Tag Manager and Tag Assistant

- Use: all marketing tags, consent default and update, data-layer
  events.
- Matters: workspaces, container versions, Preview. Preview opens Tag
  Assistant on your URL and shows whether each tag fired and what
  triggered or blocked it; older versions can be previewed too. [S61]
- Program access: the Tag Manager API v2 manages accounts, containers,
  workspaces, tags, triggers, variables, folders, clients, container
  versions, environments and permissions; it has quotas. [S62] An
  agent may create a workspace and a version; publishing is a Tier 2
  action under [auto-fix limits](frameworks/auto-fix-limits.md).
- Server-side: server container on Cloud Run, App Engine or elsewhere,
  with a custom domain. [S60]
- Pitfalls: data-layer values last for one page only; overwriting the
  array loses them. [S16]

## Google Analytics 4

- Use: events, key events, audiences.
- Limits: event names 40 characters; 25 parameters per event; value
  100 characters; 50 event-scoped custom dimensions on a standard
  property, 25 user-scoped. [S58][S59]
- DebugView: enable `debug_mode`; it shows the last 60 seconds and 30
  minutes and nothing when analytics consent is denied. [S65]
- Program access: Measurement Protocol sends server events; bodies up to
  130 kB, 25 events per request, backdating up to 72 hours. [S64]

## Ad platform helpers

- Meta: Pixel standard events; test event code in the Test Events tool;
  Conversions API takes events up to seven days old. [S18][S20]
  Deduplicate with `event_id` plus event name within 48 hours. [S19]
- Google Ads: Conversion Linker stores click data in first-party `_gcl_*`
  cookies; enhanced conversions use SHA-256 hashed data. [S68][S17]
  Offline imports moved to the Data Manager API on 15 June 2026. [S67]
- TikTok and Snap: event ID dedup within 48 hours. [S72][S21]
- LinkedIn Insight Tag and Conversions API: not confirmed; read the
  live docs. [unverified]

## Page speed and accessibility testers

- PageSpeed Insights: field (28-day real users) and lab (simulated
  load). [S5] Lighthouse: weights in version 10 are blocking time 30%,
  LCP 25%, CLS 25%. [S4]
- Search Console: Core Web Vitals report and crawl stats. [S145][S146]
- Accessibility: an automated scanner plus manual checks; automated
  tools miss many failures. [S11]
- Security scanner: the MDN HTTP Observatory. [S128]
- Structured data: Rich Results Test. [S36]
- Program access: PageSpeed Insights and Lighthouse can run from the
  command line or an API; Search Console has an API. Use for scheduled
  checks; do not hammer production. [unverified]

## WordPress

- Admin plus WP-CLI: `wp core update`, `wp plugin update --all
  --dry-run`, `wp db export`, `wp search-replace --dry-run`. [S24][S25]
  [S26][S27]
- REST API with application passwords: 24-character per-app,
  revocable, HTTP Basic over HTTPS. [S77]
- Pitfalls: auto-updates for core minor releases are on by default;
  plugins and themes are not. [S23]

## Shopify

- Admin plus Shopify CLI: `shopify theme dev`, `theme check`,
  `theme push` (can overwrite remote files). [S29]
- Admin API versions quarterly, each supported at least 12 months;
  latest stable 2026-10. [S28]
- GitHub integration commits admin edits back to the branch. [S31]
- Checkout extensibility replaces `checkout.liquid`. [S30]

## WooCommerce

- Admin, REST API `/wp-json/wc/v3` with key and secret, HPOS orders.
  [S32][S33]

## CRMs

- HubSpot: global form events set hidden fields and extra metadata. [S34]
- Zoho CRM: Insert Records API for Leads, up to 100 per call. [S35]
- Bitrix24: inbound webhook with a secret in the URL; server side only.
  [S97]

## Consent and spam tools

- Consent mode signals and commands. [S15]
- Cloudflare Turnstile: free, unlimited verifications, token valid 300
  seconds, single use, verify server side. [S129][S130]

## DNS and certificates

- Registrar and DNS panels, CAA, CNAME flattening. [S117]
- Certificates: Let's Encrypt 90 days. [S115]
- Email: SPF, DKIM, DMARC; DMARC per RFC 9989. [S113]

## site_look (the agency's own tool)

- Use: see one page of the client's own site as a person does, and
  read facts measured in it (title, headings, links, forms, weight,
  load times, console errors, fonts, colours).
- Settings: `address` and `view` (`desktop` or `mobile`); nothing else.
- Limits: twelve looks a task at the client's pages and six at a rival's
  own website, a failed look counted; 45 seconds a look; up to four
  pictures. Only the client's own site, a link given at intake, and a
  rival's own website that a signed research dossier or competitor
  watch names. The assessments come before the dossier, so they look at
  no rival's site. Private and local addresses are refused.
- Does not: type, log in, send a form or keep a cookie. A page behind a
  sign-in is refused: write "not seen: behind a sign-in".
- Pitfall: a load time is one lab reading from one machine; a fact
  that could not be measured says so, and is never filled in.
