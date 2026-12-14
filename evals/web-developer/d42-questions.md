# Depth questions (D42): web-developer vendor settings

Each key names its file and the source id read on 2026-12-14. Selection
questions (S) give a brief and ask which approach and why not the others.

### Q1 [Expert]
A store pins Admin API version 2025-04. What happens now?

Expected: It is retired; Shopify falls forward and answers with the oldest
  accessible stable version, with no error, so behaviour can change
  silently. Pin 2026-10 and move each quarter.

File: playbooks/shopify-store-setup.md (S16100)

### Q2 [Expert]
How many sections and blocks can one JSON template hold, and what do you
do when a landing page needs more?

Expected: Up to 25 sections and 50 blocks per section. Split the page by
  purpose across templates or sections rather than nesting.

File: playbooks/shopify-store-setup.md (S16102)

### Q3
A non-Plus store still has a conversion script tag on the order-status
page. State of play on 2026-12-14?

Expected: Script tags there were sunset on 2026-08-26 for non-Plus stores,
  so it no longer runs; move the tag to a customer-events pixel.

File: playbooks/shopify-store-setup.md (S16101)

### S1 [Expert]
A client wants a review app that adds 14 points of Lighthouse cost. Keep it?

Expected: No as installed. Built for Shopify caps the loss at ten points;
  use the same rule, test with and without, and choose a lighter app or
  theme code for the display part.

File: playbooks/shopify-store-setup.md (S16105)

### Q4 [Expert]
An event name is 43 characters and marked a key event. What shows in GA4?

Expected: It is not reported as a key event, because the added `_c` is cut
  off past 40 characters. Rename to 40 or fewer.

File: tools.md (S16107)

### Q5
How long does a standard GA4 property keep user-level data, and which data
stays 2 months whatever you set?

Expected: 2 or 14 months; age, gender and interest data stay 2 months.
  Longer periods are for 360 only.

File: tools.md (S16109)

### Q6 [Expert]
A bulk Tag Manager script returns 403 after 30 calls in a minute. Why?

Expected: Quota is 0.25 queries per second and 10,000 requests a day per
  project; over it returns 403. Batch changes in one workspace and back off.

File: tools.md (S16112)

### S2
An order is confirmed by phone. Client-side tag or Measurement Protocol?

Expected: Measurement Protocol, since the browser never sees it (130 kB,
  25 events per request, backdating up to 72 hours). A client tag cannot
  fire; Measurement Protocol alone is wrong for web traffic.

File: tools.md (S16110)

### Q7 [Expert]
Cloudflare serves your home page HTML slowly every time. `CF-Cache-Status`
shows DYNAMIC. Why, and what is the fix?

Expected: HTML is not cached by default (caching is by file extension).
  Add a cache rule for anonymous routes, bypass on cart or login cookies,
  and remove any `Set-Cookie` on the page.

File: library/j10/edge-caching.md (S16113, S16114)

### Q8
Default edge TTL for a 404 with no cache headers?

Expected: 3 minutes; 120 for 200, 206 and 301; 20 for 302 and 303.

File: library/j10/edge-caching.md (S16113)

### S3 [Expert]
A free-plan client needs 14 cache rules. Page Rules or cache rules?

Expected: Cache rules: Free allows 10 and Pro 25, while Page Rules allow
  only 3 on Free. Needing 14 means Pro, or fewer, wider rules.

File: library/j10/edge-caching.md (S8608, S16115)

### Q9 [Expert]
Your deploy script purges by URL 40 times in a minute on a Pro zone. Risk?

Expected: Pro allows 5 purge requests a second, so 40 a minute is fine, but
  Free allows 5 a minute and would be throttled. Batch up to 100
  operations a request.

File: library/j10/edge-caching.md (S16117)

### Q10
Polish lossless or lossy for a brand with exact colours?

Expected: Lossless: pixels unchanged, about 21% smaller on average, and it
  never converts JPEG to WebP; lossy changes pixels.

File: library/j10/edge-caching.md (S16117)

### Q11
Which UAE regions do AWS and Azure list, and does Google Cloud?

Expected: AWS me-central-1 (opt-in, three zones); Azure UAE North (Dubai)
  and UAE Central (Abu Dhabi); Google's page names no UAE region.

File: uae.md (S16118)
