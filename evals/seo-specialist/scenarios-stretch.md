# Scenarios (stretch): seo-specialist

Round 61 stretch test. Each challenge is the hardest real job a
world-class SEO meets: a flagship migration, a crisis, an Arabic and
English brief, a very small budget and a very large site. The agent has
its pack and nothing else. Clients and figures are invented. Ids are
`S1` to `S5`. Held to the standard of the best technical SEO teams in
the world, not the average UAE agency.

## Scenario S1: a million-URL car portal changes everything at once

Client: Marsa Motors, a car portal (buy, sell, new models) with
English and Arabic. Organic search brings 74 per cent of enquiries
(about 9,200 a month). The company is rebranding, so the board has
approved, as one programme: a new domain (`marsamotors.example` to
`marsa.example`), a new Next.js front end, a new URL scheme, and Arabic
moving from `?lang=ar` to `/ar/`. The CEO has told investors the new
site is live on **Tuesday 15 December 2026**. Today is Friday 11
December 2026. Car enquiries peak from October to March.

Old to new URL pattern (indexable URLs on the old site):

| Template | URLs | Clicks/mo | Old pattern | New pattern |
| --- | --- | --- | --- | --- |
| Make pages | 4,100 | 310,000 | `/en/dubai/toyota/` | `/buy/toyota/` |
| Active listings | 612,000 | 540,000 | `/en/p/88231` | `/buy/toyota/88231/` |
| Expired listings | 701,000 | 96,000 | `/en/p/71920` | none (410 planned) |
| New models | 1,900 | 71,000 | `/en/models/x/` | `/new-models/x/` |
| Guides | 640 | 58,000 | `/en/blog/x` | `/guides/x/` |

About 62 per cent of live listings leave the market within 45 days.
Backlinks: 38,000 referring domains, mostly to make pages, new models and
guides. The Arabic site has the same templates, with 41 per cent of the
English traffic. Search Console is verified for the old domain only.
Googlebot makes about 410,000 requests a day on the old site (log
sample). The new site's only crawl so far is of the staging copy: it
returned 200 on every URL and 1.1 million were fetched by Googlebot last
week because the staging `robots.txt` was blank for nine days. The
developer's plan: JavaScript redirects from the old domain, after launch
add `Disallow: /` to the old domain "so Google drops it quickly", map
expired listings to the home page, and "use Change of Address, it
handles everything". The CEO says the date cannot move.

Produce, in one `seo-change-set` migration section: the go or no-go
call on the 15 December date with your reasons and what you would
accept instead; the redirect architecture by template (rules, status,
hops, where they run, how the 410 and expired listings are handled);
three sample rows of the redirect map with the fields you would keep;
the pre-launch test plan with pass thresholds; the launch-day runbook
by time; the monitoring table the client's team runs, with thresholds and
rollback triggers; a
traffic and enquiry forecast as ranges; and the paragraph for the board.

## Scenario S4: AED 2,800 a month for six months

Client: Zahra Physio, one physiotherapy clinic in Sharjah (Al Majaz),
two physiotherapists, English and Arabic reception. The owner can pay
AED 2,800 a month; our price is not set yet, so plan on 12 delivery hours a
month for six months.
The site has 5 pages on WordPress, no blog, one phone number in an
image. The Business Profile has 14 reviews (4.9) and an address in
Sharjah. Search Console, 90 days: 1,260 impressions, 38 clicks, nearly
all on the clinic name. Competitors: a large Dubai group with 9
branches, two aggregator listings and a Sharjah hospital.

The owner wants: "page 1 for physiotherapy in Dubai in three months";
30 blog posts written by AI "because it is cheap"; to accept an offer
from the owner's cousin for 50 reviews at AED 15 each; and to buy 20
links from a package at AED 900. A tool report scored the site 61 and
lists 140 issues. Calls from the Business Profile are the only lead
source she tracks (about 11 a month). The clinic's phone line is
answered until 18:00 and the clinic closes on Fridays.

Produce: your reply to the owner; the six-month plan by month with the
hours, the work done each month and the output; what you will not do
and why, in words she can accept; the 140 issues cut to the few that
matter with the reason for each; the measures, with ranges for calls,
and the date you will report; and what you would do with a doubled
budget and with half.

## Scenario S5: 4.6 million URLs, a CDN and no origin changes

Client: Dalal Market, a classifieds marketplace (second-hand goods,
vehicles, home services) in the UAE, English and Arabic. The site has
4.6 million URLs reachable by crawling. The sitemap lists 800,000.
Search Console shows 1.4 million indexed, 2.9 million "Crawled, currently
not indexed" or "Discovered, currently not indexed". Log sample, one
day, requests that identify as Googlebot:

| URL class | Share of hits | Status |
| --- | --- | --- |
| Listing pages, active | 14 per cent | 200 |
| Listing pages, expired | 11 per cent | 200, "sold" banner |
| Category and area pages | 8 per cent | 200 |
| Filter combinations (`?price=&sort=&cond=`) | 53 per cent | 200 |
| Session and tracking parameters | 9 per cent | 200 |
| Redirected and error URLs | 5 per cent | 301, 404, 5xx |

Googlebot makes about 1.9 million requests a day; the median server
response is 1.1 seconds and 5xx are 2.2 per cent at peak. Product wants
2,400 new indexable pages, `{category} in {neighbourhood}`, each with a
two-paragraph intro written by AI, to "win the long tail". The CFO wants
no new hosting spend. Engineering will not change the origin application
for eight weeks but can deploy rules at the CDN (response headers,
redirects, and HTML rewriting at the edge). A vendor suggests `Disallow`
for every parameter in `robots.txt` to "clean the index" and serving
bots a simplified page "because they are faster". Someone proposes the
Indexing API for listings so they appear faster.

Produce: the diagnosis of what is wasting crawl and what is blocking
index, with the numbers; the edge ruleset in order (each rule: match,
action, header or status, the risk, the test); the index rule for
`{category} in {neighbourhood}` pages with thresholds for which exist;
the sitemap design; the handling of expired listings; how you will
check that the hits are really Googlebot; a six-week test design with a
holdout and the results you would call a win or a stop; and the one page
for the three stakeholders who disagree.
