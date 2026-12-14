# Machine-readable signposts

Verified: 2026-12-06. Rank order for effort: sitemaps and clean
crawling, then structured data for facts you already show, then feeds,
and last llms.txt.

## Sitemaps and freshness

- Submit an XML sitemap to Search Console and Bing Webmaster Tools;
  keep it to canonical, indexable URLs [S36].
- Bing recommends IndexNow to tell participating engines when content
  is added, changed or removed [S28].
- Avoid changing a page's date unless the content changed
  substantially [S5].

## Sitemap facts read today

- One sitemap holds at most 50,000 URLs or 50 MB uncompressed; use a
  sitemap index beyond that and compress to save bandwidth [S12211].
- UTF-8, absolute URLs. Google ignores `priority` and `changefreq`;
  it uses `lastmod` only when it is consistently and verifiably
  correct, so set it from the real edit date, never "today" [S12211].
- Add `Sitemap:` to robots.txt as well as submitting in Search
  Console [S12211].
- Split sitemaps by language or section to read indexed counts per
  part in Search Console [S12211].

## IndexNow, as specified

A key of 8 to 128 characters, hosted as `{key}.txt` in UTF-8 at the
host root; one URL by GET or up to 10,000 by POST; `200` means
received. A `keyLocation` in a subfolder restricts the key to that
folder's URLs [S12213]. It informs participating engines only; Google
does not take part, so it never replaces the sitemap [judgment].

## Structured data

The seo-specialist pack owns schema choices and page-level markup; the
web-developer pack builds and releases the code. This section gives the
AI-search view only.

- Google recommends JSON-LD; Google's own documentation, not
  schema.org, is definitive for Google behaviour [S37].
- Google says no special schema.org markup is needed for generative AI
  search and structured data is not required for it, but it still
  supports rich results [S3].
- Organization markup on the home page or about page: no required
  properties; add name, url, logo, address, contact, `sameAs` links to
  profiles elsewhere, and legal identifiers where they apply [S36].
- Use the most specific subtype: `LocalBusiness` subtypes for a clinic,
  `OnlineStore` for a shop [S36].
- Mark up only what is visible on the page [S37]. Mismatch is spam.
- Done when the Rich Results Test passes and Search Console shows no
  errors after the change is released [S36][S37].
- Evidence: no first-party AI company says structured data raises
  citation odds; treat it as a clarity aid, tagged unproven for AI
  citation [judgment]. See [evidence table](evidence-table.md).

## Feeds

- Retail: Google Merchant Center feeds and Business Profile data can
  surface in generative responses [S3]. ChatGPT accepts product feeds
  through Business Hub after identity verification [S7].
- Details in [shopping and local](shopping-and-local.md).

## llms.txt: an honest account

- What it is: a markdown file at the site root with a title, a summary
  and curated links, proposed in September 2024 by Jeremy Howard [S19].
  It grants nothing and blocks nothing; no crawler is obliged to read
  it [S21].
- Who reads it: Google says Search does not use llms.txt and creating
  one will neither help nor harm Search [S3]. Ahrefs, studying 137,210
  domains, found 97 per cent of existing files got zero requests and
  that AI bots did not look for files that did not exist [S20]. That is
  a vendor study measuring requests, not citation effect, and its sample
  is domains running the vendor's own analytics product (May 2026
  data), so it may not represent the wider web. Coding agents
  and documentation tools are the clearest users [S19][S20].
- Risk: Common Crawl found some llms.txt files containing prompt
  injections [S21]. Never put instructions to models in the file.
- Rule: build one only if cost is under an hour or the client has
  developer documentation. Never present it as an AI ranking lever
  [judgment]. Markdown copies of key pages are cheap with most CMSs
  and help agents that fetch text [S19].

## robots.txt content signals

Cloudflare's Content Signals (`search`, `ai-input`, `ai-train`) express
preferences in robots.txt; compliance is voluntary [S22]. What such a
signal means in law is for the [compliance](../compliance/SKILL.md)
pack and counsel, not this file. A blank `ai-input` value means
"no preference stated", not "no preference held" [S22].

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.


## Choosing

- Brief: any site. Sitemap and clean crawling first; they serve every
  engine.
- Brief: site with facts shown on page (hours, price, address).
  Add structured data that matches the page; skip markup for facts
  not shown.
- Brief: catalogue. Feeds (Merchant Center) before anything else.
- Brief: "add llms.txt". Cheap, harmless, but Google Search ignores
  it [S12201]; do it last and promise nothing.
- Brief: frequent changes (news, stock). Add IndexNow for Bing [S28].
