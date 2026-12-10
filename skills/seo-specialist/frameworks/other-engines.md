# Framework: other engines and surfaces

Verified: 2026-12-06.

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

For products, search on Amazon.ae and Noon is the first stop for many
shoppers [unverified]. Listing optimisation belongs to the e-commerce
team; coordinate through the [ecommerce pack](../../ecommerce/SKILL.md)
and keep product titles consistent with the store site.

## Maps and assistants

- Apple Maps place data is claimed through Apple Business Connect
  [unverified]. Add it to the local checklist for clients with a
  physical site.
- ChatGPT search uses OAI-SearchBot; allowing or blocking it is a
  robots.txt decision separate from training crawlers [S78].
  Citation craft: [ai-search](../../ai-search/SKILL.md).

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
