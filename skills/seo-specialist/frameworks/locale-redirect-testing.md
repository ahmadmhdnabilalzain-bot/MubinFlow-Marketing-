# Testing language and location redirects

Verified: 2026-12-14

Use when a UAE site sends visitors to the Arabic or English version, or
to a city or emirate page, by browser language or location, and someone
reports people landing on the wrong one, or before such a rule goes
live. A request about a market outside the UAE is outside the agency's
scope: say so and pass it to the account manager.

## What Google says that shapes the test

- Google advises against automatically redirecting users from one
  language version to another on a guess about their language, as it
  can stop users and search engines from seeing every version [S41].
- It advises against adapting content by IP analysis, as location by IP
  is unreliable and Googlebot usually crawls from outside the UAE
  [S8900].
- Googlebot sends requests without an Accept-Language header, so a
  rule keyed on it shows Googlebot one version only [S4101].
- Google also crawls from IP addresses in other locations; when it
  seems to come from a country, the server should treat it as any
  visitor from that country, and robots rules must match in every
  locale [S4101].
- Google recommends separate URLs per language version with hreflang,
  and links for people to choose a language [S4101][S41].

So the test has two jobs: does a person land correctly, and can a
crawler reach every version at its own URL.

## The test matrix

Vantage points: a UAE mobile network, UAE Wi-Fi, a visitor abroad
(for example a resident travelling, or a crawler address abroad),
and a crawler. The agent has no device: ask the client's team to open
the pages on a real device on a UAE network and send what they saw (a
test service with UAE locations needs the owner first); a plain VPN does
not always give a local mobile address [judgment]. Done when each
vantage point has a log row.

For each vantage point, repeat with and without cookies, and with the
browser language set to Arabic, English and one other language:
1. Open the home page, a product or service page, and a deep link from
   search.
2. Record the first URL, each redirect hop and its status code, the
   final URL and the page language.
3. Open the same URL again. Does the rule change the answer
   (cookie, cache)?
4. Fetch as a crawler (the URL Inspection live test, plus a request
   with Googlebot's user agent from an address abroad). Every language
   version must come back at its own URL with status 200.

## Pass lines

- A deep link from search lands on the page asked for, not the home
  page of the other language.
- An Arabic reader is not forced to the English version, or the
  reverse; they are offered a choice or land on the version asked for.
- No redirect loop; no more than one hop.
- The crawler reaches /ar and /en without any rule.
- A visible language switcher on every page.
- Redirects set by 302 or by suggestion banner; permanent 301s only
  for retired URLs [judgment].
- Shared caches key on the full URL, not on a header; test by
  requesting one URL twice with different Accept-Language values.
- City or emirate pages ([local SEO](../playbooks/local-seo.md)) are
  reached by links and search, not by a location redirect.

## Reading failures

- Arabic readers land on English: look first for a rule keyed on
  device or system language rather than the browser's language list;
  then a cache that stored one answer; then a geo rule.
- Crawl shows one version only: the rule is applied to Googlebot.
  Remove it for crawlers and rely on hreflang and a banner.
- Search results show the wrong language page: hreflang pairs, return
  links and canonicals ([hreflang](../playbooks/hreflang-pairs.md)).


## Settings read from Google, 2026-12-14

- Google's default crawler IPs appear to be in the USA and requests carry
  no Accept-Language, so locale-adaptive pages may not be crawled,
  indexed or ranked per locale; Google recommends separate locale URLs
  with hreflang [S14028].
- Googlebot also crawls from IPs outside the USA, with the same user
  agent string; treat it as you would a visitor from that country; you
  can verify these crawls by reverse DNS [S14028].
- Robots meta tags and robots.txt must give the same rules in every
  locale [S14028].

## Advanced methods

1. Header-matrix test. Request one URL with Accept-Language set to
   `ar`, `en`, `fr`, none; a different body or redirect for each is a
   locale-adaptive rule to remove or justify.
2. Cache-key test. Request twice with different headers and read
   `Vary` and the cache status header; a shared cache that ignores the
   header serves one language to everyone.
3. Banner pattern. Replace the redirect with a banner that suggests
   the other language, stored in a cookie, loaded after render; the
   URL never changes without a click.
4. Deep-link test. Open 20 search-result URLs in each language from a
   UAE mobile address; each must land on itself.
5. Verify the crawler. Check reverse DNS of Googlebot hits in logs
   before concluding what Google saw.
6. Rule inventory. List every rule that can change the answer (device,
   language, IP, cookie, A/B test) with its owner.

## Choosing

- Brief: bilingual site with a language redirect on the home page only.
  Replace it with a banner and a visible switcher. Why not removing
  language choice: visitors still need it.
- Brief: city pages shown by geo rule. Remove the rule; link the city
  pages and let search send people there.
- Brief: a CDN doing the redirect. Test at the edge and origin
  separately; fix at the edge.
- Brief: single-language launch. Skip the matrix; test the home and
  one deep link only.

## More traps

- Testing from an office network and calling it UAE mobile.
- Letting an A/B tool redirect by language.
- Fixing the redirect but leaving a stale cached 301.

## Output

A one-page log: vantage point, rule found, expected result, observed
result, pass or fail; fixes as rows for the web-developer. The change
is prepared for the client's release.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
