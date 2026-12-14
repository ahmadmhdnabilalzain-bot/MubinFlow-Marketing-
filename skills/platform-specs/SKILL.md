---
name: platform-specs
description: >-
  Dated, sourced sheet of organic and paid format specifications for
  social, search, video, display, messaging, SMS segments and email:
  aspect ratios, pixel sizes, file weights, video lengths, character
  limits, safe zones and truncation points, plus the procedure for
  refreshing them.
  Load when exporting creative, fitting copy to a placement, building
  an ad, checking whether an asset will be accepted, or deciding how
  often a spec must be re-checked.
---

# Platform specs

One place for sizes and limits, so no role pack repeats them. Every
file starts with `Verified: YYYY-MM-DD`, the day the figures were read
on the platform's own page. Sources are tagged `[S#]` and listed in
`sources.md`.

## How to use this pack

1. Start with the quick reference for the common sizes.
2. Open the platform file for the full block: ratio, pixels, weight,
   length, text limits, safe zones, file types.
3. Check the `Verified:` date. When it is older than the interval in
   the refresh procedure, re-check the page before you export or buy.
4. A figure tagged `[judgment]` is an observed value, not a published
   one. Test it on the live placement before relying on it.
5. A figure tagged `[unverified]` is not confirmed on a page. Confirm
   it in the platform's own tool before use.

## Reading a platform for an assessment

Instagram and Facebook disallow automated reading in their robots
files [judgment: dated at each refresh], so a crawl of their pages is
not made. Before a sale the order is: public figures through
`public_read` when a key is set; then one glance at each profile the
business itself links, as a person would press the link (no further
links, no collection of posts or figures, no log-in; a sign-in wall
is recorded, not worked around); only what neither gives is "not
assessed", with the reason and who can give it. A glance is one look,
not insights. The sources that may unlock more are the client's own
connection, an official API with the agency's keys, a client export
and a screenshot the client sends. The sheets here stay the only
claim about the platform's rules. Re-read the robots files at each
refresh.

## Character limits versus pixels

Limits are of two kinds. A character limit counts glyphs and is the
same in English and Arabic. A pixel limit (a headline that is cut
when it overflows its box) depends on the glyphs. Arabic letters
change width with their joined form, and many placements add
diacritics and longer words, so test Arabic copy in the preview at
the limit minus about 10 percent [judgment]. Each file says which
limits are characters and which are pixels.

## Home of other facts
- Law, consent and platform ad policy: [compliance](../compliance/SKILL.md).
- Dates and the calendar: [uae-market](../uae-market/SKILL.md).
- KPI names, UTM values and file naming: [measurement](../measurement/SKILL.md).
- Page weight budgets: the web-developer pack.

## Not covered
Limits no platform page showed on 2026-12-06: Facebook cover upload
cap; Outlook dark mode; WhatsApp Status and Channels. Do not assume
them; test in the live tool.

## Router

Organic formats
- [Instagram](organic/instagram.md): read when sizing or writing a
  feed post, carousel, Reel, Story or profile on Instagram, or adding
  a caption poll or comment prompt. Also: can a Story take a caption by
  API (yes, since 20 October 2026), and what frame rate a Reel file may
  have (23 to 60 FPS).
- [Facebook](organic/facebook.md): read when sizing or writing a
  Facebook feed post, Reel, Story, cover or event.
- [TikTok](organic/tiktok.md): read when preparing TikTok video,
  photo mode or profile assets.
- [LinkedIn](organic/linkedin.md): read when preparing a LinkedIn
  post, document, video, article or company page, or when asked who
  can post, boost or see analytics (Page admin and paid media roles).
- [Hashtags and handles](organic/hashtags-and-handles.md): read when a
  hashtag, handle or caption carries Arabic or must work as search text.
- [X](organic/x.md): read when preparing an X post, media or profile,
  or building a search query, stream rule, trend alert or API budget.
- [X API for listening](organic/x-listening-api.md): read when
  choosing trends by place, setting a trend alert keyword, replaying a
  draft query, or costing X API credit.
- [AI content labels](organic/ai-content-labels.md): read when a post
  holds AI-made or AI-edited image, voice or video, on any platform.
- [Creator partnerships](organic/creator-partnerships.md): read when a
  creator posts for a brand on Instagram or TikTok, or a brand boosts it.
- [YouTube](organic/youtube.md): read when preparing a YouTube video,
  Short (claims, music, length), thumbnail, channel art, colour space,
  audio layout or an upload by API.
- [Snapchat](organic/snapchat.md): read when preparing a Snap,
  Spotlight clip or public profile.
- [Pinterest and Threads](organic/pinterest-threads.md): read when
  preparing a Pin or a Threads post.
- [WhatsApp](organic/whatsapp.md): read when preparing Status,
  Channels updates, business message templates (limited-time offer,
  category, time to live) and media, or a per-user marketing limit.
- [Google Business Profile](organic/google-business-profile.md): read
  when preparing profile photos, video or posts for Google Maps.

Paid formats
- [Meta ads](ads/meta-ads.md): read when building any Facebook or
  Instagram ad placement.
- [Google ads](ads/google-ads.md): read when writing search ads or
  building Performance Max, Demand Gen, YouTube or display assets.
- [Meta placement sizes](ads/meta-placement-sizes.md): read when
  choosing 1080 x 1920 or 1440 x 2560, safe zones or copy lengths for
  Stories, Reels and Feed ads.
- [Meta insights breakdowns](ads/meta-insights-breakdowns.md): read
  when pulling Meta reports by API: breakdown mixes, async jobs and
  their daily quota, attribution windows returned, headers.
- [Meta delivery limits](ads/meta-delivery-limits.md): read when a Meta
  budget, spending limit (and what runs past it), Marketing API rate
  limit, or the API version expiry dates is in question.
- [Google bidding edges](ads/google-bidding-edges.md): read when pinning
  RSA text, setting target ROAS or CPA, or planning an experiment.
- [LinkedIn and TikTok forms](ads/linkedin-tiktok-forms-audiences.md): read
  when sizing a lead form or audience (LinkedIn Lead Gen Form fields,
  matched-audience minimums, TikTok instant form and custom audience
  limits), tagging URLs, raising a TikTok budget or using Spark Ads.
- [LinkedIn ads](ads/linkedin-ads.md): read when building LinkedIn
  sponsored content, message or text ads.
- [TikTok and Snapchat ads](ads/tiktok-snap-ads.md): read when
  building paid creative on either platform.
- [Display banners](ads/display-banners.md): read when building
  standard banner sizes or HTML5 ads.
- [Amazon ads](ads/amazon-ads.md): read when building Amazon sponsored,
  display, video, streaming TV or audio creative.
- [noon, talabat and Careem](ads/noon-talabat-careem.md): read when
  building marketplace or delivery-app brand ads in the UAE.
- [Microsoft and Apple ads](ads/microsoft-apple-ads.md): read when
  building Microsoft search or audience ads, or App Store ads.
- [YouTube and connected TV](ads/youtube-ctv.md): read when exporting
  video for YouTube formats or programmatic connected TV.
- [Audio ads](ads/audio-ads.md): read when mastering a spot for
  Spotify, Anghami or Amazon; holds loudness and true-peak rows.
- [AI answer-surface ads](ads/ai-search-ads.md): read when planning
  ChatGPT ads or Google ads in AI Overviews and AI Mode.
- [Meta Advantage+ creative](ads/meta-advantage-creative.md): read
  when a client asks what Meta may change in a finished ad, or how to
  switch a creative enhancement on or off by API.
- [TV, cinema and Anghami masters](ads/broadcast-cinema-and-anghami.md):
  read when mastering a spot for a Gulf channel, cinema or Anghami.
- [DOOH](ads/dooh.md): read when sizing or exporting a digital
  out-of-home file, with the out-of-home pack for the owner's sheet.

Delivery ceilings
- [Delivery ceilings](delivery-ceilings.md): read first when choosing
  the size, frame rate, bit rate and length of an output for one or
  more destinations, or when generating an image or clip.
- [Encoding settings](encoding-settings.md): read when setting bit
  rate, keyframe interval or frame rate for an export, including a
  piece drawn in code, or fixing a variable or odd frame rate (2c).
- [Organic ceilings](organic/ceilings-organic.md): read when you need
  what an organic placement delivers.
- [Paid ceilings](ads/ceilings-ads.md): read when you need what a
  paid placement delivers.

Other
- [Email](email.md): read when building an email template or checking
  rendering, image weight or dark mode.
- [SMS segments](sms-segments.md): read when costing or writing an SMS:
  160 or 70 characters, joined parts of 153 or 67, Arabic, euro sign.
- [Quick reference](quick-reference.md): read first, for the handful
  of sizes that cover most work.
- [Refresh procedure](refresh-procedure.md): read when a figure is
  older than its interval, or when a placement rejects an asset.
- [API and scheduling limits](api-limits.md): read when a tool will
  publish, schedule or upload by API, or for feed and account limits.
- [Sources](sources.md): read when you need the page behind a tag.
