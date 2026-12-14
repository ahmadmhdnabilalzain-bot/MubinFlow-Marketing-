# Framework: other engines and surfaces

Verified: 2026-12-14.

Use when: deciding whether any search surface other than Google deserves
effort for a client.

## Where UAE search happens

StatCounter's search share for the UAE (November 2026): Google about
96 per cent, Bing about 2 per cent, Yandex under 1 per cent. [S43]
Treat Google as the default and make other surfaces an explicit decision.

## Bing and Microsoft

- Worth it when the client has desktop and corporate users (Tharwa:
  finance managers on office machines). The effort is small: verify the
  site in Bing Webmaster Tools, submit the sitemap, enable IndexNow
  through the CMS plugin or platform [S74][S75].
- Bing Webmaster Tools added an AI Performance report in February 2026
  showing citations in Copilot and Bing AI summaries; citations are not
  ranking signals [S77].
- Bing Places holds local business data for Microsoft surfaces
  [S77].

## YouTube

A video search engine and a source for Google results. Worth the effort
where the buyer wants to see the thing done (Daleel: AC cleaning how-to;
Rimal: brewing guides). Titles, descriptions, chapters and a transcript
matter; produce with the social team, not the SEO team. [judgment] The
method is in [YouTube and video SEO](youtube-and-video-seo.md).

## Marketplaces

For products, Amazon.ae and Noon are marketplaces many UAE shoppers search first
[judgment; no published source found 2026-12-14]. Listing optimisation belongs
to the e-commerce team; coordinate through the [ecommerce
pack](../../ecommerce/SKILL.md) and keep product titles consistent with the
store site.

## Maps and assistants

- Apple Maps place data is claimed at businessconnect.apple.com, now
  presented as Apple Business, which offers a Maps listing, Custom
  Actions and Apple Ads on Maps; Apple says feature availability varies
  by country, so confirm the UAE on the page before promising it
  [S17054]. Add it to the local checklist for clients with a
  physical site.
- ChatGPT search uses OAI-SearchBot; allowing or blocking it is a
  robots.txt decision separate from training crawlers [S78].
  Citation craft: [ai-search](../../ai-search/SKILL.md).


## Read again, 2026-12-14

- StatCounter UAE search share, November 2026 page: Google 96.26 per
  cent, Bing 2.35, Yandex 0.93, Yahoo 0.19, DuckDuckGo 0.15 [S14029].
  It counts all platforms; read the desktop split before any Bing
  decision, and treat it as an estimate.
- IndexNow: one submission to a participating endpoint is shared with
  all IndexNow engines (Microsoft Bing, Naver, Seznam.cz, Yandex,
  Yep); up to 10,000 URLs per POST; key of 8 to 128 characters; a 200
  response means success. Google is not on its list of supporters, so
  Google still needs a sitemap [S14030].
- Bing's AI Performance report (public preview since February 2026)
  counts citations, not ranking [S77].

## Advanced methods

1. Share by device. Pull desktop and mobile share separately before
   deciding; a 2 per cent total can hide a 6 per cent desktop share
   for office-based buyers.
2. Referral check. Count Bing and other engine sessions in analytics
   for 3 months; the client's own number beats any index.
3. One-day setup list: verify in Bing Webmaster Tools by importing the
   Google property, submit the sitemap, switch on IndexNow, and note
   the date; stop there unless the data justify more.
4. Crawler parity. Confirm Bingbot gets the same HTML as Googlebot
   (no rule keyed on user agent) and that script-dependent content is
   in the raw HTML, since other crawlers may not render.
5. Marketplace test. Search five product terms on each marketplace and
   record the sponsored and organic positions; hand findings to the
   ecommerce pack.

## Choosing

- Brief: B2B firm with desktop buyers. Bing setup in a day plus
  IndexNow. Why not a Bing campaign: the share is small.
- Brief: consumer retail on mobile. Google, YouTube and the marketplace
  first; Bing as a footnote.
- Brief: restaurant. Google Business Profile and maps first; Apple
  Maps and Bing Places only after the profile is clean.
- Brief: client asks about Yandex. Check analytics; under 1 per cent,
  do nothing.
- Brief: client wants to rank in ChatGPT. Allow OAI-SearchBot, fix facts
  and sources; see the ai-search pack.

## Decision rule

Spend time on a non-Google surface only when (a) the client's audience
demonstrably uses it, (b) the setup is under a day or the surface is a
named revenue channel, and (c) you can measure it. Otherwise note it
and move on [judgment].

## Failure modes

- Optimising for Bing keyword quirks at the expense of Google.
- Blocking AI crawlers by default without asking whether the client wants
  visibility there.
- Forgetting that non-Google crawlers may not render JavaScript
  ([rendering](crawl-render-index.md)).
