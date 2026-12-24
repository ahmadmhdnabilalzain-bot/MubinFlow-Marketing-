# Server-side tagging and de-duplication

Use when the measurement plan asks for server events, when browser
tracking loses data, or when platforms report more conversions than the
CRM holds. Skip server-side for a small campaign where the browser
events already match the CRM inside the measurement pack's tolerance.

Verified: 2026-12-10

## What server-side is

A server container receives events from the page (or from the CRM) and
forwards them to analytics and ad platforms. It uses the same tag,
trigger and variable model as a web container, can run on Google Cloud
(Cloud Run, App Engine or manual) or elsewhere, and should be mapped
to a custom domain so the endpoint is first party. [S60]

Costs and duties: a hosting bill, an owner named for watching it, and the
data it handles. Raise the cost with the operations-manager before
building. [judgment]

## Google tag gateway

What it is: the Google tag loads from your own domain instead of a
Google domain, and some measurement requests go to Google through
that domain. It sits between the site and Google's services and can
be set up on an existing CDN, load balancer or web server. [S154]
[S155] Google recommends it as the most durable tag configuration.
[S155] The gateway is also covered in measurement
first-party-data-stack.md.

Needs: a Google tag or Tag Manager container already on the site,
and a CDN or load balancer that can forward requests to external
endpoints. There are an in-UI setup and a self-service setup. [S155]

How it relates to a server container: three options exist, a CDN
alone, server-side Tag Manager alone, or both. Google names the
combination as recommended: the CDN serves the scripts, a server
container handles data collection. The two use different paths on
the same domain, for example `/scripts` and `/metrics`. [S156]

Rules for the agent: [judgment unless tagged]
1. Choose a path nothing else uses; the path you choose reroutes all
   traffic on it. [S157]
2. The gateway changes where scripts and requests travel. It does
   not change consent: the consent default and update still run
   first, and a denied visitor still sends nothing the choice
   forbids ([consent](consent-and-data-layer.md)).
3. Do not promise a recovery figure. Google's pages read on the
   check date state no UAE figure; measure it: send test
   conversions before handover, compare them with the CRM test records, and
   record the result in the `qa-report`. To measure in
   the first real job.
4. Ownership: the edge rule lives in the client's CDN account, so it
   is a Tier 2 change ([auto-fix limits](auto-fix-limits.md)); keep a
   rollback (disable the rule) in the hand-over notes.
5. Check after setup: the tag loads from the first-party path in the
   network panel, preview mode still works, and the platform's
   debug view shows each event once.

Pitfall: a legacy Cloudflare Enterprise setup (CNAME, origin rule
and geolocation header) is documented for existing installs; new
Cloudflare setups use the current guide. [S157]

## Two sources, one event

When the browser and the server both send the same conversion, the
platform must be told they are the same.

| Platform | Match on | Window |
|----------|----------|--------|
| Meta | `event_id` plus event name | 48 hours [S19] |
| TikTok | event ID plus event name | 48 hours [S72] |
| Snap | `event_id` = Pixel `client_dedup_id` | 48 hours [S21] |

Read as "platform: key, window".

1. Generate the ID once in the browser when the action happens (a
   UUID); put it in the data layer and the form payload.
2. Send the same ID in the browser event (`eventID` as the fourth
   argument to `fbq('track')`) and in the server event. [S18]
3. Send the browser event first: Meta says the method generally works
   only for a browser event followed by the server event, and does not
   remove duplicates when only one source is used. Keep the same
   event name on both sides, same spelling. [S19]
4. If no ID exists, Meta can fall back to event name plus `fbp` or
   `external_id`, which works mainly when the browser event arrives
   first. Treat as a backup only. [S19]
5. For Snap purchases the order or transaction ID is used. [S21]

```js
const id = crypto.randomUUID();
dataLayer.push({ event: "generate_lead", event_id: id });
```

Checked: `crypto.randomUUID` exists in current browsers over HTTPS and
in Node 20+; run in a secure context only.

## Click and browser identifiers

- `fbc` is `fb.<index>.<time>.<fbclid>`; `fbp` is
  `fb.<index>.<time>.<random>`; `fbclid` is case sensitive and must
  not be lower-cased. [S71]
- Store `gclid` with the lead; it is case sensitive and offline import
  needs auto-tagging on. [S66]
- Since 15 June 2026 offline conversion uploads and enhanced
  conversions for leads go through the Data Manager API and are blocked
  in the Google Ads API; build new imports there. [S67]
- Conversions API: a POST to the Graph API `/{PIXEL_ID}/events` with
  an access token; an `event_time` older than seven days fails the
  request. Use the test event code while testing and remove it for
  production. [S20]
- Analytics Measurement Protocol sends events from a server; the
  request body is at most 130 kB with 25 events per call, and events can
  be backdated up to 72 hours. [S64]

## Procedure

1. Choose the flow: page to server container; or CRM to platforms on
   lead status change (best for lead-quality optimisation).
2. Build and test in the tag manager's server preview. Done when each
   forwarded event shows in the platform's test tool with the ID.
3. Check dedup: send both and verify the platform's count is one. Done
   when a test conversion adds 1, not 2. For Meta read the dedup view
   in Events Manager. [judgment on screen names; they change]
4. Compare the test counts against the order system or CRM, and tell
   the client how to compare a week of their own (4rz). Done
   when the gap is inside the tolerance of the
   [measurement](../../measurement/SKILL.md) pack (its server-side and
   de-duplication file) and any excess is explained.

## When the standard move is wrong

- Sending events server-side without consent because "the server is
  ours": consent applies to the data, not the transport. Forward only
  events the visitor has allowed.
- Dedup IDs created on the server for browser events too late to reach
  the pixel: duplicates in reporting that look like extra sales.

## Failure modes

- Event fires from the browser with ID A and the server with ID B.
- A client's CRM re-sends old leads after an import, creating fake
  conversions: reject events older than the platform's window.
- Hashing done twice (hash of a hash): matching fails silently. Hash
  once, in one place. [S17]

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
