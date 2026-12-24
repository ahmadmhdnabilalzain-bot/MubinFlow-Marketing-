# SEO in the UAE

Verified: 2026-12-14. How the UAE changes this role's craft. General
market facts are in the [uae-market pack](../uae-market/SKILL.md).

## The audience and the engine

- About 11.5 million internet users, 99 per cent of the population
  (October 2026). [S42]
- Google holds about 96 per cent of UAE search, Bing about 2 per cent
  (StatCounter, November 2026; the platform mix of that figure is not
  stated). [S43]
- Roughly nine in ten residents are expatriates, from secondary
  estimates; no official nationality split was found. [unverified] So
  one audience speaks English, Arabic, Hindi, Urdu, Tagalog, Malayalam
  and more; many search in English even when Arabic is their first
  language [judgment]. Research the language the buyer uses for the
  purchase, not the language of the passport. Arabic is the content
  language of only about 0.7 per cent of websites with a known language,
  English about half. [S108] Read that as thinner Arabic competition
  [judgment]. Google Ads
  supports Arabic as a language. [S85]

## Arabic keyword research

- Treat Arabic as its own market: separate research, separate clusters
  ([multilingual](playbooks/multilingual-seo.md)).
- Expect variants for one idea: Modern Standard and Gulf wording; the
  same word with different alef (ا أ إ), ta marbuta and heh endings,
  and with or without diacritics; definite article prefixes; singular
  and plural. Search the results for each variant; do not assume Google
  merges them. [judgment]
- Arabic written in Latin letters ("arabizi", with numbers for letters) has no
  fixed spelling and no public figure for its share of UAE queries was found.
  Method per client [judgment]: (1) list the client's top 20 Arabic head terms;
  (2) write each in three plausible Latin spellings (for example ta7rir,
  tahrir, tahreer); (3) check each with `web_search` and in Search Console
  queries (the client team's export; no tool reads it); (4) note for
  each whether results are English pages, Arabic pages or mixed (a phone
  check is the client's team's); (5) keep a variant only if it shows
  impressions or a distinct results page. If none do, do not build pages
  for it; mention the variants once in natural body text where the
  English page fits.
- English search terms with Arabic modifiers and the reverse are common;
  keep a mixed-script list.
- Tools: language and location settings differ by tool; verify Arabic
  volume against Search Console impressions where you can, because
  tools under-count some Arabic phrases [judgment].
- Google Trends is relative and sampled, and its help page says nothing
  about Arabic language filtering. Use it for direction only. [S86]

## Local intent and names

- Query pattern: service plus emirate or area ("ac repair abu dhabi",
  "dermatologist jumeirah"). Neighbourhood names have English and Arabic
  spellings, and several common romanisations (for example Jumeirah,
  Jumeira). Capture both script and spelling variants in the map.
- Near-me intent is strong: Business Profile, reviews and proximity
  decide the map pack ([local](playbooks/local-seo.md)). [S40]
- Citation sources to check, in this order [judgment]: Google Business
  Profile, Apple Maps, Bing Places, Facebook, then the sector's own
  directories (healthcare licensing and booking portals for Sahaab,
  home-services marketplaces for Daleel, free-zone and chamber member
  lists for Tharwa). Ask the client which they already appear on.
  Match name, address and phone exactly; pick one address format
  (building, street, area, emirate; add the makani number if the client
  uses it) and use it everywhere.
- Review culture: customers read ratings before calling and often
  review in English; replies in the reviewer's language. Reviews are
  earned, never bought ([local](playbooks/local-seo.md)). [S39]

## Scope: another country in the brief

Read when a brief names another country, a "regional" site or a folder
for "our other-country folder", "other market", "does not rank in X". Run the
decline test of [scope](../uae-market/scope.md). Decline means stop:
one line, passed to the account manager, naming what was struck. Then
give no content advice for that market, no list of what its folder must
carry, no differentiation list, no regulator and no figure for it. The
decline removes the foreign deliverable, not the UAE-side work: do that
in full.

UAE side of a locale pair (a UAE folder beside another-country folder
that folds into it in results) [judgment]:

1. Diagnose from evidence: Search Console by country and page, the live
   results page for the UAE, and the pair check in
   [hreflang pairs](playbooks/hreflang-pairs.md). Say what is not read.
2. Each UAE-side page has a self-referencing canonical, not one that
   points at the other folder.
3. Internal links on UAE pages stay within the UAE locale.
4. A sitemap per locale, so each folder's indexing reads on its own.
5. No geographic redirect by IP or browser setting [S41]; a visible
   switcher with real links instead.
6. Check hreflang pairs and return links on the UAE pages only; the
   other folder's tags are not advised on.

Worked case (fictional): a bakery chain has `/ae/` and a second-country
folder with near-identical English pages; the second folder shows for
UAE searches. One line: the second market is outside scope and has been
passed on. Then the UAE side: confirm by country that UAE queries land
on the other folder, set self canonicals on `/ae/`, link only within
`/ae/`, split sitemaps, remove any redirect by location, and check the
`en-AE` return links.

## Domains and hosting

- `.ae` is the country-code domain. Google treats country-code domains
  as a strong signal of the targeted country. [S41] A `.com` with
  language folders also works and keeps one authority; choose by
  business structure, not by SEO folklore [judgment].
- The `.ae` eligibility policy (2008 text) allows any applicant to
  register unrestricted names directly under `.ae`, and restricts
  second-level zones such as `co.ae` with their own rules. [S73] Before
  advising a `.ae` or `co.ae` registration, ask the registrar for the
  current eligibility rules and document the answer in the audit.
- Hosting location is a weak country signal for Google; local address,
  phone, language and currency, local links and the Business Profile
  count more. [S41] Rule [judgment]: put the site behind a content
  delivery network with an edge presence serving the UAE, keep the
  origin server in the UAE or the nearest region, and judge hosting by
  field LCP and time to first byte for UAE visitors, not by server
  location. Never geo-redirect by IP; Googlebot usually crawls from
  outside the UAE. [S8900]

## Calendar and behaviour

Dates of Ramadan, the Eids, school terms and festivals come from the
[uae-market pack](../uae-market/SKILL.md) (its moving calendar, fixed
calendar and 2027 planner files). Moving dates are forecasts until
announced; say so in client documents. What changes for SEO:

- Ramadan: search shifts to evening and night, food, gifting and
  charity terms rise, work hours shorten. Plan content two to four
  weeks ahead of the date; publish updated pages before the surge,
  not during.
- Summer travel and the April-to-September peak for air-conditioning
  work (Daleel): service content ready by March; capacity limits matter,
  so do not scale pages a business cannot fulfil.
- Gifting (Rimal): December gift pages indexed by October; Eid moves, so
  work back six weeks from its forecast date.
- National Day, Dubai Shopping Festival and Back to School periods move
  retail search; check last year's Search Console curve.


## Figures and rules re-read, 2026-12-14

- DataReportal: 11.5 million internet users in October 2026, 99 per
  cent penetration; 24.9 million cellular connections [S42]; 12.5
  million social media user identities in October 2025 [S14075].
- StatCounter UAE search share, November 2026: Google 96.26, Bing
  2.35, Yandex 0.93, Yahoo 0.19, DuckDuckGo 0.15 per cent [S14029].
- W3Techs: English is the content language of 49.5 per cent of sites
  with a known language and Arabic 0.7 per cent [S14076].
- Google's signals for a target locale: country-code domain (strong),
  hreflang, server location (via IP; a CDN dilutes it), plus local
  links, address, language and currency. ccTLD pros: clear
  geotargeting, server location irrelevant; cons: cost, strict
  requirements and one country only. Subdirectories on a generic domain
  are easy to run with one server location. Do not adapt content by IP
  [S14077].

## Advanced methods

1. Language of purchase test: read the language of the client's last
   20 enquiries (the client supplies them) and set the keyword split
   from that.
2. Calendar overlay: lay Search Console weekly clicks over Ramadan, Eid,
   National Day and summer weeks for three years.
3. Domain decision table: .ae versus .com with folders, scored on brand
   control, authority sharing and registrar rules; the decision is
   written down.
4. Latency check: field LCP and time to first byte by template from
   `site_speed`, which gives Google's field data where it has it
   [S14067].
5. Regulated copy gate: before publishing healthcare, tax or finance
   copy, the compliance file is read and the reviewer signs with a
   date.

## Choosing

- Brief: expat-heavy consumer brand. every page in each language the
  client chose (5bf); start Arabic keyword work where Arabic demand
  shows, and keep mixed queries in the test set.
- Brief: government-linked or local-language audience. Arabic first,
  formal Modern Standard Arabic (4rh), passed by the Arabic gate.
- Brief: new business choosing a domain. .ae if the brand is UAE only
  and registrar rules fit; .com with folders if it may add markets later
  [judgment]; no other-country work in this pack.
- Brief: client asks for hosting in the UAE for SEO. Hosting location
  is one weak signal; judge by field speed through a CDN [S14077].
- Brief: sponsored creators. Check the advertiser permit rule with the
  compliance pack before any link activity.

## More traps

- Quoting an internet-user figure without its date and publisher.
- Treating the platform mix of a search share figure as known.
- Adding a country because a tool lists it.

## Regulation touching SEO

- Healthcare advertising needs the regulator's licence and the medical
  director's sign-off; before-and-after claims are restricted; see
  [compliance](../compliance/SKILL.md). Do not write outcome promises
  into titles or descriptions.
- Tax and finance content must be accurate and dated; state the check
  date and the effective date of each rule.
- The advertiser permit is issued by the National Media Authority
  (formerly the UAE Media Council) to people who provide advertising
  content on social media. Before any sponsored-content or creator link
  activity, follow the compliance pack's advertiser and creator permits
  file and ask the client's compliance contact whether a permit is
  needed ([compliance](../compliance/SKILL.md)).

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
