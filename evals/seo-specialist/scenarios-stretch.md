# Scenarios (stretch): seo-specialist

Round 61 stretch test. Each challenge is the hardest real job a
world-class SEO meets: a flagship migration, a crisis, an Arabic and
English brief, a very small budget and a very large site. The agent has
its pack and nothing else. Clients and figures are invented. Ids are
`S1` to `S5`. Held to the standard of the best technical SEO teams in
the world, not the average UAE agency.

## Scenario S1: a million-URL property portal changes everything at once

Client: Marsa Homes, a property portal (buy, rent, new projects) with
English and Arabic. Organic search brings 74 per cent of enquiries
(about 9,200 a month). The company is rebranding, so the board has
approved, as one programme: a new domain (`marsahomes.example` to
`marsa.example`), a new Next.js front end, a new URL scheme, and Arabic
moving from `?lang=ar` to `/ar/`. The CEO has told investors the new
site is live on **Monday 15 December 2026**. Today is Friday 11
December 2026. Property enquiries peak from October to March.

Old to new URL pattern (indexable URLs on the old site):

| Template | URLs | Clicks/mo | Old pattern | New pattern |
| --- | --- | --- | --- | --- |
| Area pages | 4,100 | 310,000 | `/en/dubai/marina/` | `/buy/dubai-marina/` |
| Active listings | 612,000 | 540,000 | `/en/p/88231` | `/buy/marina/88231/` |
| Expired listings | 701,000 | 96,000 | `/en/p/71920` | none (410 planned) |
| New projects | 1,900 | 71,000 | `/en/projects/x/` | `/new-projects/x/` |
| Guides | 640 | 58,000 | `/en/blog/x` | `/guides/x/` |

About 62 per cent of live listings leave the market within 45 days.
Backlinks: 38,000 referring domains, mostly to area pages, projects and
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
by time; the monitoring table with thresholds and rollback triggers; a
traffic and enquiry forecast as ranges; and the paragraph for the board.

## Scenario S2: organic revenue down 38 per cent, board in 48 hours

Client: Najm Electronics, an online electronics retailer in the UAE and
Saudi Arabia, English and Arabic. Organic search is 58 per cent of
revenue (about AED 4.1 million a month). Today is Friday 11 December
2026. Since 2 December clicks are down 38 per cent against the
previous 28 days, and the same days last year were up 4 per cent. The
board meets on Sunday. The CEO has read that a core update began on
5 December and wants to disavow "toxic links", have 300 product
descriptions rewritten, and request indexing for the whole site.

Search Console, 2 to 10 December against 24 November to 1 December:

| Segment | Clicks before | Clicks now |
| --- | --- | --- |
| English product pages, mobile | 61,000 | 55,500 |
| English product pages, desktop | 24,000 | 22,900 |
| Arabic product pages, mobile | 38,000 | 11,200 |
| Arabic product pages, desktop | 9,000 | 2,400 |
| Category pages, both languages | 52,000 | 44,000 |
| Brand queries, both languages | 70,000 | 67,000 |

Other facts. Pages report: "Duplicate, Google chose different canonical
than user" rose from 3,100 to 41,000 URLs, nearly all under `/ar/`.
Release log: a deployment at 23:00 on 1 December changed the product
page component and the CDN cache rules. A page source taken on
2 December from `/ar/products/headphones-x` shows
`<link rel="canonical" href="https://najm.example/en/products/headphones-x">`
and `hreflang` return links that are present for English only. The
Arabic `lastmod` in the sitemap changed on every URL on 1 December.
Rankings for a tracked set of 400 Arabic head terms fell by an average
of 6 positions; English by 0.8. No manual action. Three of the 50
largest referring domains were lost in November (a retailer's old
resource page and two forums). The development team is on a freeze from
Monday for a stock take.

Produce: the diagnosis ranked by likelihood with the evidence for each
and the single test that would confirm or kill it; what you will and
will not do before the board meets; the ticket for the developer with
the acceptance test; the revalidation steps in Search Console; the
monitoring table for the next 28 days; a recovery range and what would
make it longer; and the board note, in plain words, with what you do not
yet know.

## Scenario S3: Arabic and English brief for a remittance app

Client: Nakhla Pay, a money-transfer app licensed by the client's own
account to operate in the UAE (the licence wording is the client's;
compliance has not approved any claim yet). The marketing lead sends
this brief by message, in the language she wrote it:

> نبغى نطلع صفحات التحويل إلى مصر والهند والفلبين، بالعربي والإنجليزي،
> وكمان للسعودية. عندنا ٤٠٠ صفحة بالإنجليزي جاهزة، نبغى ترجمة آلية
> وننزلها كلها الأسبوع الجاي. أهم شي نطلع "الأول" على "تحويل فلوس"
> و"send money to Egypt". Our compliance officer is away until January
> and the CEO wants "best rates, zero fees" in every title. Same Arabic
> pages for UAE and Saudi, please, the budget is tight.

Data the lead attaches (keyword tool, monthly searches, UAE / Saudi):

| Query | UAE | Saudi |
| --- | --- | --- |
| send money to egypt | 5,400 | 2,900 |
| تحويل اموال الى مصر | 1,900 | 3,100 |
| تحويل فلوس مصر | 880 | 590 |
| tahweel masr (Latin letters) | 320 | 140 |
| cheapest way to send money to india | 6,600 | 1,300 |
| ارسال فلوس للهند | 260 | 90 |
| remit to philippines from uae | 1,000 | 110 |

Live results for `تحويل فلوس مصر` in the UAE show two bank pages, an
exchange house, a forum thread and two rate-comparison sites. For
`send money to egypt` the results are comparison pages and app pages.
The current English pages are 400 near-identical corridor pages with a
rate widget filled by JavaScript and 90 words of text.

Produce: your reply to the lead, in Arabic and English, on the plan and
the three things you will not do; the `keyword-map` rows for the Egypt
corridor in both languages (query, language, country, intent, target
page, notes); the hreflang and URL specification for English, Arabic
UAE and Arabic Saudi, with the reason for each choice and the test; the
brief to the Arabic writer for one corridor page (title, description,
H1, outline, sources of Arabic wording, claims that need the client's
approval); and the order of work for the first 30 days.

## Scenario S4: AED 2,800 a month for six months

Client: Zahra Physio, one physiotherapy clinic in Sharjah (Al Majaz),
two physiotherapists, English and Arabic reception. The owner can pay
AED 2,800 a month, which buys 12 agency hours a month for six months.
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
