# @payroll/marketing-shop-read

Step 1 of the social workflow (LEDGER 4ez): the client's website read
in full into one `ClientProfile`, and a markdown profile of it.

- Catalogue, best source first: Shopify `/products.json` (paged to
  the end), WooCommerce Store API (paged), sitemap product addresses,
  then a crawl of the client's own host. Page limit 2,000; hitting it
  is reported (`capped`, and a note), never hidden. Robots obeyed and
  one request a second, through web-read's safe fetch.
- Per product: name, URL, category, price, currency, sale price,
  availability (in stock, out of stock, pre-order, unknown), images,
  variants. Page sources in order: JSON-LD, microdata, Open Graph,
  page text; `sources` names the one each field came from.
- Offers (with the page seen on): sale prices, banners, coupon text,
  free-delivery lines. Social links: header, footer, JSON-LD `sameAs`
  for Instagram, TikTok, Facebook, X, YouTube, Snapchat, WhatsApp.
- Colours and type: a `BrandReader` (live: web-capture's brand tokens)
  on the home page and two product pages; colours on two or more
  pages are kept.
- No paid call, no key. Tests serve invented shops ("Nursery Nook")
  from the test machine.

`readShop(url, { brand })` then `profileMarkdown(profile)`.
