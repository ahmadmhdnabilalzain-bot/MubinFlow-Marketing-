# Clean rooms and the Google tag gateway

Verified: 2026-12-10; re-read 2026-12-14
[S14313][S14314][S14315][S14316]. Platform availability and regions
change; re-open the source before quoting a figure to a client.

Use when a client asks about a data clean room, joining its data with a
platform's without sharing rows, or the Google tag gateway for
advertisers. Warehouse, CRM uploads and audiences are in the
[first-party data stack](first-party-data-stack.md).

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

We set up route 1 only. Routes 2 and 3 need a tagging server that
somebody must watch: read them only where a client already runs one.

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

## Read again on 2026-12-14

- BigQuery data clean rooms [S14313]: analysis rules can be set only
  on views, not on tables or materialised views, so a contributor who
  shares a table directly gives subscribers raw access. Rules do not
  guarantee that a clever query cannot extract data; the page says to
  use query templates that the owner approves. Rooms exist only in
  BigQuery sharing regions, all sharing limits apply, and a room lists
  resources from one region only. The aggregation threshold rule lets
  subscribers see only aggregated results.
- Ads Data Hub [S14314]: its guide now says it is legacy
  documentation, with the marketer and measurement-partner sites
  holding the current text. Results are aggregated and privacy checked
  before they reach the client's own Cloud project. Read the current
  site before any quote.
- Tag gateway setup page (last updated 2026-12-01): the advertiser
  guide assumes a Google tag or container and a CDN or load balancer
  that can forward to external endpoints; Google recommends it as the
  most durable tag set-up, with a self-service path and an in-UI path
  [S14315]. The CDN plus server-side page (last updated 2026-05-08)
  repeats the same-origin rule and two different paths, with `/scripts`
  for tags and `/metrics` for data as its example [S14316].

## Choosing

- Client on WordPress with no CDN and under AED 50,000 a month in
  ads: no gateway yet; fix consent and the Conversions API first.
- Client behind Cloudflare or another CDN, ads spend steady, tags
  being blocked: gateway with CDN, same-origin path, then measure the
  recovered events against orders for 28 days.
- Client already running a server container: add the gateway with
  CDN plus server-side tagging, the option Google recommends [S14316].
- Retailer or bank partner offers a room: ask which of the three
  questions it answers that a lift test does not; if none, decline.
- Data contributor asks to share a table into a room: refuse until
  it is a view with rules and a query template.

## Traps

- Calling the gateway "server-side tracking": it moves script
  serving and routing, and does not make consent optional.
- Two paths that are the same (`/g` for both): the setup fails; keep
  them different [S14316].
- Treating a clean-room result as causal: it is joined data, not an
  experiment.
- Quoting the Ads Data Hub page as current: it says it is legacy
  [S14314].
