# SEO review, round 1 (subagent): fixes-needed
S1 blocking: no robots.txt or sitemap.xml. Fixed: both in public/.
S2 blocking: domain hard-coded https://mubinflow.ae/ (client domain from
the brief). Owner confirms the live host at launch; one place to change
(tools/render-pages.mjs, public/sitemap.xml, public/robots.txt).
S3 note: no social tags. Fixed: og/twitter tags, 1200x630 og images.
S4 note: no structured data. Fixed: Organization and WebSite JSON-LD from
source.js facts only (name, Dubai/UAE, five social links).
S5 note: Arabic title/description to be signed by the copywriter.
S6 note: img 1920x1080 attributes vs phone crop: CSS aspect-ratio
1152/2048 holds the ratio on narrow layouts (CLS 0 to 0.019 measured).

## Round 2 (subagent): PASS
S1, S3, S4 fixed and correct, nothing new broke. Notes: og:image URLs
resolve after launch (S2, owner); only twitter:card is set, X falls
back to og.
