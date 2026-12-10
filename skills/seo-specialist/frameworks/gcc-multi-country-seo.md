# Framework: multi-country SEO across the Gulf

Verified: 2026-12-10.

Use when: a UAE client sells or plans to sell into Saudi Arabia, Kuwait,
Qatar, Bahrain or Oman, or runs several country sites. Builds on
[multilingual SEO](../playbooks/multilingual-seo.md) (language) and adds
the country layer. Not for: opening a country site before there is a
business reason (delivery, licence, price, support) behind it.

## What a senior decides first

Is it a country, a language or both? A country version exists when
something real differs: currency and price, delivery and returns,
legal terms, licence, phone number, stock, or proof (local customers).
Without a real difference, one Arabic and one English version serve
the Gulf and extra country URLs only duplicate. [S41]

## Structure options

Google lists country-code domains, subdomains, subdirectories and
parameters for separate versions; a country-code domain gives the
clearest country signal and costs most; parameters are not
recommended. [S41]

- Default for a UAE-led brand [judgment]: one domain, folders by
  market and language only where a market differs, for example
  `/ae/en/`, `/ae/ar/`, `/sa/ar/`. One host pools links and trust.
- Use a country-code domain (`.sa`, `.kw`) only when local rules, a
  local legal entity, delivery logistics or trust require it. Check
  the registry's eligibility rules before advising: `.ae` allows
  unrestricted names under the registry's 2008 policy but restricts
  second-level zones. [S73] Rules for other country codes are
  [unverified]: not read in this pack.
- Never redirect users by IP or browser language alone, and offer a
  visible country and language switcher. Googlebot mostly crawls from
  the US, so IP-based content can hide a version. [S41]

## hreflang across country and language

1. Pair each page with every alternate, with return links, absolute
   URLs and one method (HTML, header or sitemap). [S11]
2. Use language-only codes (`ar`, `en`) when a language version serves
   the whole region; add a region (`ar-SA`, `en-AE`) only for a version
   written for that country. Region alone is invalid. [S11]
3. Where two versions share a language (`en-AE`, `en-SA`) and differ in
   price and delivery, give each its own URL, hreflang pair and
   self-canonical; if they are near identical, pick one canonical
   instead of duplicating. [S41]
4. Add `x-default` for a selector page. [S11]
5. Validate by crawl; each pair returns 200, in both directions.

## Localised keyword strategy

- Research per country and language, not by translating the UAE list:
  Gulf Arabic differs by country in words for the same service, and
  search habits differ by platform and device [judgment]. Use
  Search Console by country, the keyword tool with the country set,
  and the gulf-reader's attested-usage check
  (`../../gulf-reader/frameworks/attested-usage.md`) ([keyword
  research](../playbooks/keyword-research.md)).
- Check Arabizi and English terms per country.
- Prices, currency (AED, SAR, KWD, QAR), units, date and phone
  formats per version; markup (`priceCurrency`) matches the page.
  [S37]
- Local proof: reviews, case studies, delivery times and addresses from
  that country; a country page without local proof is a doorway page.
  [S26]

## Links, local and profiles

Local links for each market (chambers, trade bodies, media) rather than
reusing UAE links. A Business Profile exists only for real staffed
locations ([local SEO](../playbooks/local-seo.md)). Marketplace and
payment norms differ by country; the commerce side is in `ecommerce`.

## Rules outside SEO

Advertising, creator permits, data and e-commerce rules differ by
country. This agent holds the UAE material in `compliance`
(`gulf-markets.md` lists where each other market is covered and says
the UAE permit is no cover elsewhere). Do not state that a Saudi or
Kuwaiti version is permitted; route it to the client's counsel and the
performance-lead. Say plainly that country-specific rules are outside
what this agent has read.

## Measurement

Search Console property per country folder or domain, GA4 audiences by
country, one tracked keyword set per market and language, and a report
line per market. Do not blend markets. [S41]

## Failure modes

- A country folder with the UAE page copied. Detect: near-duplicate
  report; no local fact on the page.
- hreflang listing a country with no page. Detect: crawl.
- Prices in AED shown to Saudi visitors with no notice. Detect: manual
  test from each country with a clean browser.
- Starting five markets at once. Detect: no market has a cluster plan.

## Worked mini-example: Rimal Roastery (fictional)

The founder wants Saudi sales. The UAE site has partial Arabic. Rule:
finish Arabic first, then one `/sa/` folder only after Omar confirms
delivery times and prices in SAR; hreflang `ar`/`en` stay region-free
until the Saudi pages differ; keyword research done by country; the
gulf-reader's attested-usage check
(`../../gulf-reader/frameworks/attested-usage.md`) for Arabic copy; legal review
of promotions by the client's counsel before launch.
