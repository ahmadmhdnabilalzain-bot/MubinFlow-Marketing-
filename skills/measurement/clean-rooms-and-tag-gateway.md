# Clean rooms and the Google tag gateway

Verified: 2026-12-10. Platform availability and regions change; re-open
the source before quoting a figure to a client.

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
