ROLE: WORKER

# W-G3: the SEO and GEO blacklist, as code (LEDGER 4tc)

Branch: claude/w-g-seo-geo, from origin/claude/keen-hawking-l3f8cw.
Push only there. No pull request. No sub-sessions. Time limit: 4
hours. Report to the lead session session_01CnH9worjd2ZkRvrkfhLwFb
(send_message).

## Goal

The owner gave 100 things top brands never do in SEO and GEO
(list.md beside this brief, word for word). File them as a standard
every SEO, GEO, content and website agent carries through the agent
door (4su), and make every machine-checkable item a gate on what our
website makers and SEO units ship, our own mubinflow.ae included.

## Done when

1. `docs/standards/seo-geo-bans.md`: list.md verbatim, then the
   rulings below.
2. `tools/lib/seo-geo-gates.mjs` and `tools/check-seo-geo.mjs <site
   dir or URL>`: one gate per checkable item, each with a planted
   fault in `tools/seo-geo-gates.test.mjs`. At least: robots.txt
   allows the named bots and CSS/JS (1, 8); content in the served
   HTML, no empty root (2, 3, 97); llms.txt and llms-full.txt exist,
   curated, dated (4-6); one self canonical per page, per language
   (7, 64); noindex on previews (10); no hash routes, readable slugs,
   no crawl-trap parameters (11, 17, 18); depth at most 2 clicks
   (12); sitemap only 200 indexable URLs (13); real 404 status (19);
   BLUF block of 40-60 words under every H1 and H2 (21); FAQ answers
   under 80 words (34); dates on articles (35); tables as HTML (28);
   JSON-LD valid, linked by @id, matching visible text, no
   AggregateRating without visible reviews, inLanguage set,
   BreadcrumbList on nested pages (46-58); OpenGraph and Twitter
   tags (60); /en/ and /ar/ URLs, hreflang both ways plus x-default
   to live canonical URLs, lang="ar" dir="rtl", no English metadata
   on /ar/ (61-64, 66, 68); descriptive image file names and alt text
   (76, 77); descriptive anchors, no orphans (83, 84); unique titles
   at most 60 and descriptions at most 155 characters, Arabic
   included (86, 87); no broken links (98); Core Web Vitals budget
   from the lab run (9).
3. Wired: the website makers' preflight and the site-deploy step
   refuse a site that fails a gate; `npm run check` runs the gates
   over every built site in jobs/ and over the mubinflow.ae build.
4. The rest (taste, off-site work, strategy) goes into the SEO packs
   and the held judges' rubric, each item named.
5. Live run (4kg): build the mubinflow.ae order's site through the
   flow, run the checker on it, fix through the flow until it
   passes; file docs/verification/w-g3-seo-geo.txt with the output.

## Rulings (the lead's)

1. Scope: every site and content piece we make for a client, our own
   mubinflow.ae, and every agent that works on them (4su).
2. Sample names "Mubeen Flow", "mubeenflow.com" and "yourdomain.com"
   read as the client's own; ours is "MubinFlow - Marketing" (4sv).
3. UAE only (4fq): "GCC" and "MENA" in items 42, 65 and 70 read as
   UAE; Arabic copy is UAE Arabic.
4. Off-site items (71-82, 92): agents draft and plan; nothing is
   posted, sent or listed on a third-party site, nor a real person
   contacted, without the client's approval in the app. Never fake
   accounts, reviews or comments (73, 58).
5. Facts (25, 45, 85, 96): only verified figures the client gave or
   we measured; no compliance, certification or regulator claims.
6. Pricing (26, 49): show the pricing model; figures appear only
   where the client (or, for our site, the owner) has released them.
7. Item 15 reads: never opt pages out of search or AI features with
   nosnippet or similar unless the client asks.
8. Item 9 thresholds are the budget on the lab run; field data is a
   named gap until a real-user source exists.
9. The stricter rule wins where two overlap (4se).

## Out of scope

LEDGER.md, HANDOVER.md, org/ledger-*.

## Report (LEDGER 4st)

Per claim: command, filed output, live run path, every gap.
