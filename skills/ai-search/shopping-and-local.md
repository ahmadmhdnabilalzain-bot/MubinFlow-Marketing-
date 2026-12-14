# Shopping and local answers

Verified: 2026-12-14. Feeds and profiles are the structured route into
AI shopping and place answers.

## Google

- Generative responses can include product listings and local business
  information; Merchant Center feeds and Business Profiles help
  products and services appear [S12201].
- Business Agent, a chat experience on Google Search for brands, is
  named by Google as another merchant experience [S12201].
- Universal Commerce Protocol (UCP) lets agents buy on AI Mode and
  Gemini. The help page lists the eligible countries and does not list
  the UAE, so UAE merchants cannot use it today [S8903][S17012]; check the
  page again before saying so to a client.
- Keep product title, price, availability, GTIN and images identical in
  feed and page; mismatches are a common disapproval cause
  [judgment].

## ChatGPT

- Claim the business in Business Hub; verify identity to upload
  products; choose countries and currencies; keep `item_id` stable;
  deliver full snapshots by manual upload, hosted HTTPS URL or SFTP
  [S17014]. The Business Hub page [S31] returned no text on
  2026-12-14 [unverified].
- Feeds supply catalogue data for discovery; browser use is a separate
  capability that visits the site for the customer, and the feed does
  not update a cart [S17014]. The live site still confirms the offer.
- Check which countries the programme accepts before promising a UAE
  retailer anything [S17014].

## Local businesses

- Google Business Profile is the named local route [S12201]. Complete
  categories, services, hours, photos, Arabic name, reply to reviews.
- Test local questions in both languages from a Dubai or Abu Dhabi IP:
  ChatGPT uses approximate IP location [S40][unverified: page returned
  no text on 2026-12-14; earlier reading 2026-12-06].
- Also claim Apple Business Connect and Bing Places for Business, the
  maps and local profiles behind Apple and Microsoft answers
  [judgment]; confirm each programme's UAE availability on its page.
- For UAE local business data and Arabic naming, the
  [uae-market](../uae-market/SKILL.md) pack leads. Data points to keep
  identical across profiles [judgment]: the
  business name in Arabic and English, the trade-licence name as
  registered (the licence issuer's spelling), the emirate and area,
  phone with +971, and licensed activity.
- Hours, phone and address must match everywhere
  ([entity signals](entity-and-brand-signals.md)).

- Advertising inside assistants: platform and legal rules are in the
  [compliance](../compliance/SKILL.md) pack.

## Feed rules that decide approval (Merchant Center, read today)

- The UAE and AED are listed in Google's supported countries and currencies
  table (read 2026-12-14) [S12206]. The Universal Commerce Protocol list is
  separate and did not show the UAE [S17012]; do not mix them.
- `id`: required, 50 characters at most, one per product, the SKU where
  possible, never changed on update, the same across languages
  [S12205].
- `title`: 150 characters at most, no promotional text such as "free
  shipping"; `description`: 5,000 at most [S12205].
- `price`: number plus ISO 4217 code (`199.00 AED`); it must match the
  page, structured data and checkout. Outside the US and Canada the
  price includes VAT; price 0 is not allowed except narrow cases;
  every customer must be able to buy at it without joining a scheme
  [S12205].
- `availability`: `in_stock`, `out_of_stock`, `preorder`, `backorder`;
  preorder and backorder need `availability_date` (preorder: up to one
  year ahead); an out-of-stock
  item still shows its price on the page [S12205].
- `gtin`: strongly recommended where one exists; 8 to 14 digits; never
  invent one [S12205].
- Images: main image at least 500 by 500 px, enforced from 31 January
  2027; no watermark or promotional text; AI-generated images must
  keep their IPTC metadata (for example TrainedAlgorithmicMedia)
  [S12205].
- The page and the feed must agree on price, stock and title; the
  crawler checks. Fix at the source of truth, not in one place.

## Choosing

- Brief: "appear when people ask an assistant to compare products".
  Feed first (Google Merchant Center), site text second. Why not
  more blog posts: the product surface reads feeds.
- Brief: service or local business, no catalogue. Business Profile
  completeness and reviews; skip Merchant Center. Why not a feed:
  nothing to list.
- Brief: UAE retailer asking for "buy in ChatGPT". Say the programme
  list on the day governs [S17014]; do the feed work that serves Google
  and ChatGPT alike; promise no date.
- Brief: marketplace seller (Amazon.ae, Noon). The marketplace
  listing is the feed; own-site work serves branded demand. Why not
  duplicating copy: it breaks the unique-content rule.
- Brief: multi-branch group. One Business Profile per location,
  shared parent brand name; a store-locator page per branch with
  hours in text.

## Output

A feed and profile checklist with owner, status and date, per surface.
Done when each product or location has a matching, current record
on each surface the client can join.

## Failure modes

- Feed prices differ from site prices after a promotion.
- Closed or moved branches still live on a profile.
- Review replies that make medical or outcome claims (regulated;
  see the compliance pack).
