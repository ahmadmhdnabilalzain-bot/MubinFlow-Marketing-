# GTM server container: when, how and what it costs

Verified: 2026-12-13. Vendor facts are from Google's server-side
tagging guides; cost figures are Google's stated estimate, not a quote.

Use when a client or agent proposes server-side tagging, a custom
tagging domain, or "first-party cookies". Start with the decision rule.
Event de-duplication across Meta, Google and TikTok is in
[server-side events](server-side-and-dedup.md); the Google tag gateway
is in [clean rooms and tag gateway](clean-rooms-and-tag-gateway.md).

## Map

Sections in order: decision; how it works; hosting and cost; domain and
cookies; clients, tags and transformations; preview and release;
quality gate; failure modes.

## Decision

- A server container runs on a server you control; the browser sends
  one stream to it and it forwards to Google, Meta and others
  [S4132]. Same tag, trigger and variable model as web [S4132].
- Decision rule: do not propose it by default. It adds a monthly bill,
  a service to watch and a second place for a fault to hide.
  Propose it when at least one is true [judgment]:
  - the client spends enough on ads that a 10 to 20 percent recovery
    of lost conversions pays for hosting (work it in AED with
    [unit economics](unit-economics.md));
  - the page is slow with many third-party tags;
  - the client needs to send CRM or offline events and hash them off
    the page ([offline events](offline-events-to-ga4.md));
  - a long-lived first-party cookie is wanted in browsers that cut
    script-set cookies.
- Default: web container only, plus the Conversions API from the
  platform's own partner integration, until the above is true.
- Depart when: a small client is paying agency fees for tags that fire
  correctly in the browser. Server-side does not fix a missing event.
- Does not do: it does not bypass consent. If the visitor denied, the
  server still must not send what the choice forbids; pass the consent
  state on [S4132][judgment]. See [consent mode](gtm-consent-mode.md).

## How it works

- Requests reach the server container; a **client** claims each request
  by priority, turns it into events, and the container runs tags,
  triggers and variables on them [S4132]. Clients also build the
  response [S4132].
- Included clients: Google Analytics and Measurement Protocol [S4132].
- Web side: the Google tag or GTM sends events to your server domain
  instead of Google (the tag's server container URL setting) [S4132][S4135].
  The Google tag chooses a transport to maximise delivery: image
  pixel, Fetch, XHR, or a service worker in an iframe from the server
  domain [source: server-side send-data guide; page fetched in
  another language, not re-checked; treat the list as a description,
  not a promise of which transport a browser uses].

## Hosting and cost

- Two servers: a **preview server** (for preview mode) and the
  **tagging server** (live traffic) [S4133][S4134].
- Cloud Run, automatic set-up: about USD 45 a month per server at 1 vCPU and 0.5
  GB with CPU always allocated; Google recommends at least 3 instances (read
  again below); 2 to 10 servers handle about 35 to 350 requests a second
  [S4133]. So a live server pair is about USD 90 a month before traffic growth,
  in practice 3 live instances plus 1 preview, near USD 180 [S4133][judgment on
  the sum]. Convert at the day's rate and show the AED figure to the client;
  hosting is the client's own bill (ad spend and hosting stay the client's own).
- `max-instances` is the worst-case bill; Cloud Run adds instances only
  when load needs them [S4133].
- Other hosts: a Docker image `gtm-cloud-image` runs elsewhere with a
  separate preview server and tagging cluster; BigQuery and Firestore
  access outside Google Cloud needs a service account with BigQuery
  Data Editor or Cloud Datastore User [S4134].
- Region: pick the Cloud Run region near the client's visitors; the
  agency states which region holds the data in the tracking plan and
  leaves the legal view to the compliance pack [judgment].
- Disable an unused App Engine app left from an older set-up so it does
  not bill [S4133].

## Domain and cookies

- The default URL is `run.app`. Point a subdomain of the client's site
  (for example `data.client.ae`) at the tagging server; then the server
  can set cookies that page scripts cannot read (HttpOnly) [S4135].
- Why it matters [judgment]: Safari and some other browsers cap the
  life of cookies set by page script and, for server-set cookies, the
  life can still be capped when the subdomain resolves to infrastructure
  unlike the site's own. Test the cookie's age in DevTools after a week;
  do not promise the client a cookie lifetime.
- Decision rule: same registrable domain, a subdomain on the client's
  own DNS; never a third-party domain. Trap: a CNAME on the agency's
  domain defeats the purpose and moves ownership to the agency.
- Rule: the client owns the DNS record and the Google Cloud project;
  their own engineer sets both up; we ask for no role [judgment].

## Clients, tags and transformations

- Decision rule: one GA4 client, one tag per destination (GA4, Google
  Ads, Meta CAPI, TikTok Events API). Each destination tag needs its
  own consent check and its own event id for de-duplication
  ([dedup](server-side-and-dedup.md)).
- Pass `event_id` from the browser to the server with each event so the
  Meta browser pixel and the server event merge [S1].
  Trap: the server event has no `fbp`/`fbc` or user data; match quality
  is low.
- Transformations and variables: strip IP and user agent for
  destinations that do not need them; do not forward the whole event
  to every vendor [judgment].
- Firestore or BigQuery access from the container is for lookups such
  as price or margin enrichment, not for storing raw personal data
  [S4134][judgment].

## Preview and release

- The preview server must exist and be configured, or the preview
  button fails [S4133][S4134].
- Release as for web: workspace, preview, version, environment
  [S4125][S4127].
- After release, compare for a week: web-only count against server
  count for the same event, within the tolerance in the [data-quality
  checklist](data-quality-checklist.md).

## Quality gate

1. Client owns the Cloud project, DNS and GTM container.
2. Preview server and tagging server both answer; minimum 3 live
   instances.
3. Subdomain set; cookie age tested after 7 days.
4. Every forwarding tag has a consent check and an event id.
5. Monthly cost line in AED approved by the client.
6. A second reviewer (performance lead or analyst agent) read the
   container changes (Approve role).

## Failure modes

1. Only one instance; a restart drops events.
2. Preview server missing; preview fails.
3. Server tags ignore consent.
4. No `event_id`; counts double against the pixel.
5. Subdomain not set; cookies still readable by script and short.
6. Hosting bill unreviewed; autoscale max set high.
7. Server-side proposed to fix a tag that never fired in the browser.

## Read again on 2026-12-14

Google's server-side overview (last updated 2026-11-06) [S14340]:
- Servers run on Cloud Run; a Cloud Run outage does not slow the
  website. Automatic provisioning creates a new Google Cloud project
  and a tagging server, limited in resources and meant for testing
  small traffic.
- Once live traffic arrives, Google recommends at least 3 instances
  per container for redundancy; the earlier reading here said 2.
  Plan on 3.
- Cost: the default single-server deployment is free in most cases,
  unless the billing account has other projects that use up the free
  tier or traffic passes the free limits; after an upgrade expect USD
  30 to 50 per server per month, more with heavy traffic. For three
  live instances that is USD 90 to 150 a month, plus preview
  [S14340][judgment on the sum]. The older figure of about USD 45 a
  server sits inside that range.
- Point a subdomain of the client's own site at the server so it can
  set HttpOnly cookies.

## Choosing

Thresholds are working rules [judgment], not Google's figures.

- Under AED 30,000 a month in ads and a working consent banner: stay
  web-only; fix the Conversions API at the platform first.
- Ads over AED 100,000 a month, or tags blocked on a real share of
  visits: server container with three instances, subdomain, and a
  month of side-by-side counts.
- Client needs to enrich events from the CRM before sending: server
  container; no other tool does it as cleanly.
- Client wants "no cookies": a server container does not remove the
  consent duty; see consent mode.
- Cost sensitive and tags blocked: gateway with CDN first, as the
  cheaper step [S14316].

## Traps

- Leaving the auto-provisioned test server on live traffic: data loss
  in a capacity or outage event [S14340].
- The billing account shared with other projects: the free tier is
  gone, so the "free" server bills.
- CNAME on the agency's domain: ownership and cookie purpose both
  lost.
- Forgetting the preview server in the bill.
