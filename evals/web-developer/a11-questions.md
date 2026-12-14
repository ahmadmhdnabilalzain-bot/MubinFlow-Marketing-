# Fix wave questions (A11): web-developer

Sources S34000 to S34021 are in `skills/web-developer/sources.md`.

### Q1 [Expert]
A Standard-plan store runs a GraphQL query that requests 90 points. How
many runs a minute never throttle, and how many back to back from a
full bucket?
Expected: 66 a minute (100 x 60 / 90); 22 back to back (2,000 / 90).
File: frameworks/platform-limits.md

### Q2 [Expert]
A query requests 2,003 points. What happens, on which plan?
Expected: refused on every plan: one query may not exceed 1,000
points. Use a bulk operation instead.
File: frameworks/platform-limits.md

### Q3 [Selection]
A catalogue export of 80,000 products is needed. Paginate or bulk?
Expected: bulk query; a paginated list stops at 25,000 objects. Pin
API version 2026-01 or later for five concurrent runs.
File: frameworks/platform-limits.md

### Q4 [Expert]
A Webflow job makes 100 Data API requests a minute on a Basic site.
Result?
Expected: throttled with 429: Basic allows 60 a minute (120 on CMS,
eCommerce and Business); wait the `Retry-After` seconds.
File: frameworks/platform-limits.md

### Q5 [Expert]
A Pro Framer site needs 6,000 CMS items and 450 pages. Add-ons?
Expected: one items pack ($20: 2,500 plus 10,000 is 12,500) and three
page packs ($60: 150 plus 300). Confirm at the purchase dialogue.
File: frameworks/platform-limits.md

### Q6 [Expert]
Which meshopt extension ships today, and why not the other?
Expected: `EXT_meshopt_compression`, ratified; the KHR one is a
Release Candidate. Never both on one buffer view or buffer.
File: library/w1/3d-compression-2026.md

### Q7 [Expert]
Which Basis mode for a normal map, and how is it tagged?
Expected: UASTC, with `--assign_oetf linear --assign_primaries none`;
ETC1S is for colour maps. Width and height multiples of 4.
File: library/w1/3d-compression-2026.md

### Q8 [Expert]
A brief says "Blender export, Images: Automatic". What is wrong?
Expected: the exporter offers PNG, JPEG, WebP or None. WebP drops
the PNG or JPEG fallback.
File: library/w1/3d-compression-2026.md

### Q9 [Expert]
A spec lists a 1024 rule (three columns) before a 768 rule (two),
both min-width. What shows at 1280?
Expected: two columns: the later rule wins; code order, not prose
order, decides. Reorder smallest first and re-render the eight.
File: playbooks/eight-widths.md

### Q10 [Expert]
A Webflow quote needs the redirect cap of the Premium site plan.
Expected: not read on 2026-12-14; read the live plan table; do not
quote a figure from memory.
File: frameworks/platform-limits.md
