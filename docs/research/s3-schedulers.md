# Scout: scheduling platforms (round 4)

Since ruled: the product publishes through Zernio only (4ws). The other
schedulers here are not used and no plan here is to be bought.

Read on 2026-12-06 with `curl`. Facts are `verified` (page named, read
that date), `reported` (secondary source) or `not found: <what was
searched>`. Vendor pages are self-description. No recommendation, no
ranking. Part of: `docs/briefs/s3-scouts-4.md`; follows
`docs/research/s3-routes.md`, whose verified facts are not repeated.

## Contents

- This file: summary table, "Not found", "Contradictions".
- `s3-schedulers-1.md`: Ayrshare, Zernio, bundle.social.
- `s3-schedulers-2.md`: Blotato, Metricool, Publer.

## Summary table

Cells: `yes`, `no`, `partly`, `not found`. `yes` means the point was
verified for the product's needs; the sections give the detail and
every caveat. Columns: Ay Ayrshare, Zn Zernio, Bu bundle.social,
Bl Blotato, Mc Metricool, Pb Publer.

| Point                            | Ay  | Zn  | Bu  | Bl  | Mc  | Pb  |
|----------------------------------|-----|-----|-----|-----|-----|-----|
| 1 Customer profiles, link page   | yes | yes | prt | prt | yes | prt |
| 2 Terms allow building in        | prt | nf  | prt | nf  | yes | nf  |
| 3 Publishing, twelve kinds       | yes | yes | nf  | prt | nf  | prt |
| 4 Reading results, comments, DMs | yes | yes | yes | prt | prt | prt |
| 5 Paid promotion                 | yes | yes | nf  | nf  | prt | nf  |
| 6 Interface quality              | yes | yes | prt | prt | prt | prt |
| 7 Price for 5, 25, 100 customers | yes | prt | prt | yes | prt | nf  |
| 8 Data, DPA, tokens              | prt | yes | prt | prt | yes | prt |
| 9 Standing, status, partner      | prt | prt | prt | nf  | prt | prt |

Key: `prt` partly, `nf` not found. No cell is `no`: where something
was absent from pages read it is `not found`, never "there is none".

Notes on cells:

- Row 1, all services: the platform's own consent screen is the
  platform's, so the service's app name can show there. Zernio and
  Metricool say so in writing (see their sections).
- Row 2: Metricool `yes` means a plan exists for it (Custom only).
  Ayrshare `partly`: plans are aimed at SaaS use, but a terms
  restriction on "commercially exploiting" the site is unresolved.
- Row 7: Zernio `partly` because the tier arithmetic assumes the
  tiers are marginal (not stated). Metricool `partly`: 100 customers
  is past the 50-brand ceiling, so price is by quote.

## Price for the product's shape (point 7, monthly, USD)

Shape: each customer has 4 linked platforms and about 60 posts a
month. So 20, 100 and 400 linked accounts; 300, 1,500 and 6,000 posts.
Page prices only; add-ons and taxes not included.

| Service    | 5 customers | 25 customers | 100 customers |
|------------|-------------|--------------|---------------|
| Ayrshare   | 299         | 599          | 1,228         |
| Zernio     | 78          | 318          | 618           |
| bundle.soc | 100         | 100          | 100           |
| Blotato    | 97          | 197          | 797           |
| Metricool  | 53          | 85           | by quote      |
| Publer     | not found   | not found    | not found     |

Working, with the page each came from (read 2026-12-06):

- Ayrshare (ayrshare.com/pricing/, from `s3-routes.md`): per profile.
  Launch $299 (10 profiles); Business $599 (30 profiles) then $8.99
  each for 31 to 100: 599 + 70 x 8.99 = 1,228.30.
- Zernio (zernio.com/pricing, from `s3-routes.md`): per connected
  account: 2 free, $6 for 3 to 10, $3 for 11 to 100, $1 above 100.
  If marginal: 20 accounts = 48 + 30; 100 = 48 + 270; 400 = 318 + 300.
  Inbox and ads are metered extra.
- bundle.social (bundle.social/pricing, from `s3-routes.md`): Pro
  $100 per organisation, 10,000 posts, unlimited accounts. Whether a
  team per customer and the hosted portal are on Pro: not found. X is
  billed separately.
- Blotato (blotato.com/pricing.md): Team $97 includes 50 accounts
  ($3 each extra); Agency $197 includes 100 ($2 each extra). 20
  accounts: Team 97. 100: Agency 197. 400: 197 + 300 x 2 = 797. Each
  Facebook Page and LinkedIn Page counts as its own account, so real
  counts can run higher. Client invite links need Team or above.
- Metricool (metricool.com/pricing/): Advanced, USD, lowest of the
  price sets shown: 15 brands $53, 25 brands $85, 50 brands $159. The
  page text shows four price sets (annual and monthly, EUR and USD)
  without saying which is which; the highest EUR set is 54, 87, 172.
  Selling inside another product needs the Custom plan (quote).
- Publer (publer.com/pricing): API is Business and Enterprise only.
  Price per social account is not in the page text (the figures load
  by script). "For every 9 social accounts, the 10th one is free."

## Not found

- Ayrshare: data region; a DPA page; platform-partner statements;
  polls and product tags in the post fields; years in operation.
- Zernio: any white-label or resale clause in the terms; polls and
  product tags; a sandbox for posting (only a WhatsApp sandbox was
  seen); years in operation; platform-partner statements.
- bundle.social: per-platform post fields (stories, polls, first
  comment, product tags); ads; rate-limit numbers for posting; data
  region; DPA; resale clause; the full platform list on its own page.
- Blotato: any sub-account model; an API for client invite links;
  whether the invite page hides Blotato's name; polls, product tags,
  articles; ads or boosts; webhooks for post status (polling is the
  documented route); a status page; a DPA; data region; retention
  after unlink; scopes; sandbox; delete of a published post;
  partner statements; years in operation.
- Metricool: per-kind publishing rules (the help page loaded without
  its body text); rate limits; idempotency; error format; sandbox;
  webhooks; whether the Inbox and ads are on the API; first comment,
  polls, product tags; retention after unlink; partner statements.
  The Swagger page returned 401 (needs a login).
- Publer: how a customer links accounts (no linking endpoint or page
  in the API reference); creating workspaces by API; comments and DMs
  by API; ads; AI label; product tags; idempotency; sandbox; price
  per account; resale clause; token custody; partner statements.
- Pages that refused or failed: metricool.com/terms/, /status, the
  claude-connector page (404); developers.metricool.com and
  docs.metricool.com (no connection); blotato.com/terms (404;
  /terms-of-service worked); publer.com/api and /white-label (served
  the home page); publer.com/dpa (home page).
- Skipped: Blotato help pages beyond the single combined page;
  Publer's help-centre articles; bundle.social per-platform pages;
  the search-and-scrape service (out of credits, not used).

## Contradictions between sources

- Blotato: its own llms.txt says it publishes to 12 platforms, but
  its comparison text says "13 to Blotato's 11" against Ayrshare
  (both on blotato.com). The pricing page and API list name 12.
- Blotato: the same file says third-party write-ups are "stale or
  wrong" and its own text is "authoritative". Treated as a vendor
  claim, not a fact.
- Metricool: the pricing text carries four price sets; the white
  label page (German text) says white label is inside the Custom
  plan, while its integrate page says "Enterprise plan or request a
  custom setup". The terms say Custom only (s.2.8.1).
- Metricool: the pricing page lists "Metricool API (Zapier, Make)" on
  Advanced, and the terms list API Access on Advanced and Custom; the
  terms say selling it onward (Integration, White Label) is Custom
  only. Not a clash, but the three need reading together.
- Ayrshare: the docs index says 14 networks; an MCP page says 13
  (n8n page). Linking lists show 13 names, unlink lists 11.
- Publer: page text for the pricing plans is split into single
  letters by the page script; the figures could not be read.
