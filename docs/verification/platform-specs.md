# Verification note: platform-specs

Date of build and fact check: 2026-12-06. Branch
`claude/kb-platform-specs`.

## What was built
- Shared pack `skills/platform-specs/`: router, 18 topic files, and
  `sources.md` with 53 sources, all read on the platform's own page
  or developer documentation, plus two vendor articles (tier X).
- `evals/platform-specs/questions.md`: 44 factual questions.

## Coverage map (brief topic, then file)
- 1 Instagram: organic/instagram.md
- 2 Facebook: organic/facebook.md
- 3 TikTok: organic/tiktok.md
- 4 LinkedIn: organic/linkedin.md
- 5 X: organic/x.md
- 6 YouTube: organic/youtube.md
- 7 Snapchat: organic/snapchat.md
- 8 Pinterest and Threads: organic/pinterest-threads.md
- 9 WhatsApp: organic/whatsapp.md
- 10 Google Business Profile: organic/google-business-profile.md
- 11 Meta ads: ads/meta-ads.md
- 12 Google ads: ads/google-ads.md
- 13 LinkedIn ads: ads/linkedin-ads.md
- 14 TikTok and Snapchat ads: ads/tiktok-snap-ads.md
- 15 Display banners and HTML5: ads/display-banners.md
- 16 Email: email.md
- 17 Quick reference: quick-reference.md
- 18 Refresh procedure: refresh-procedure.md

## Checks
- `node tools/validate-pack.mjs skills/platform-specs`: see the
  final commit; run at build time with no failures.
- `node tools/check-lines.mjs`: pass.

## What remains
- Figures tagged `[unverified]` could not be read on a page this
  session: TikTok in-app limits (Help Center pages did not load),
  Facebook organic feed, Stories and events, Instagram profile
  sizes, WhatsApp Status and Channels, Snapchat Spotlight limits,
  LinkedIn articles and profile video, X Articles, Google Business
  Profile post limits, Snapchat ad safe zone, TikTok caption limit.
- Meta ad pages for Facebook Stories and Facebook Reels placements
  were not reachable; use the Meta safe zone and aspect ratio pages
  and confirm in Ads Manager.
- Thresholds tagged `[judgment]` are working rules, not published
  figures.
- The link to the compliance pack resolves when that pack is merged.
