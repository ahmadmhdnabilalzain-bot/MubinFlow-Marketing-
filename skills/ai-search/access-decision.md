# The access decision

Verified: 2026-12-06. Use with [crawlers and access](crawlers-and-access.md).
The decision is the client's; you prepare it and they sign it off.

## The rule of three questions

1. **Does the client want to be found in AI answers?** If yes, allow
   the search and user-fetch bots of every product the buyers use.
   Blocking OAI-SearchBot keeps a site out of ChatGPT search answers,
   though links may still appear [S1]. Blocking Claude-User may reduce
   visibility for user-directed search [S2].
2. **Is the content the product?** A publisher, course seller or
   data owner may refuse training crawlers. Training takes content with
   no referral: Cloudflare measured 80 per cent of AI crawling as
   training and 2 per cent as user actions over 12 months to August
   2025 [S24]. Vendor data; treat as indicative.
3. **Does the client sell through the site?** A shop or clinic gains
   from search and agent access and loses little from refusing
   training [judgment].

## Default for a UAE service or retail client

- Allow: Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User,
  Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User,
  Applebot, Meta-WebIndexer [judgment]. Allowing Applebot also lets
  Apple use its data to help train Apple models unless
  Applebot-Extended is disallowed [S15].
- Training bots (GPTBot, ClaudeBot, Google-Extended,
  Applebot-Extended, CCBot): client decides. Record the decision, the
  date and who signed [judgment].
- Refusing training does not affect Google Search inclusion or ranking
  [S11], and Apple says the same for Applebot-Extended [S15].

## The trade, in plain words for a client

- Allow training: the brand may be better known to base models. No
  source says this is measurable or guaranteed [judgment]. Google says
  training can help models know domain topics and language context
  [S4].
- Refuse training: content is not used to build future models by
  compliant bots. It does not remove content already collected, and it
  does not stop non-compliant crawlers.
- Block everything: the brand disappears from AI answers sourced from
  live search, and the competitor is named instead.

## Special cases

- **Google AI features only**: to stay in Search but out of AI
  Overviews and AI Mode, use the Search Console setting; to limit the
  other Google AI products, disallow Google-Extended [S4][S30]. The
  Search setting also removes links and impressions from those
  features [S30].
- **Part of a page**: `data-nosnippet`, `max-snippet`, `nosnippet`
  limit what Google and Apple may quote [S4][S15].
- **Paid or private areas**: keep them behind login; robots.txt is a
  request, not a lock [S22].
- **Cloudflare sites**: the Disallow AI Training setting refuses
  training crawlers while leaving Googlebot, Bingbot and Applebot able
  to crawl for search. Bing did not yet read a robots.txt no-training
  signal; Microsoft targeted early 2027 [S23].

## Choosing

- Brief: shop, clinic or service firm that wants leads. Allow search
  and user bots; training is the client's call, record it. Does not
  fit a publisher.
- Brief: publisher, course seller or data owner. Refuse training bots
  by name, keep search bots, add `max-snippet` to premium pages. Why
  not a total block: the brand drops out of live answers.
- Brief: "we do not trust AI companies". Block by name and say the
  price: absent from answers [S1]. Why not a firewall block alone:
  the bot never sees the opt-out [S2].
- Brief: Cloudflare site. Use the platform's no-training setting
  and check that the search bots still reach the site [S23].
- Brief: Google-only exclusion. Use the Search Console setting, not
  robots.txt [S30]; it removes links and impressions there too.
## Failure modes

- A blanket "Block AI bots" firewall rule that also blocks search bots.
  Detect: 403s for OAI-SearchBot or PerplexityBot in logs.
- A robots.txt copied from a template that disallows `*`.
- Different rules on `www` and the bare domain or on subdomains [S2].
- Blocking by IP so the bot cannot read the opt-out [S2].

## Output

A one-page access memo: bots allowed, bots refused, reason, the client's
approval on record, review date (six months). Changes to robots.txt or
the firewall are prepared for the client's release (release level,
LEDGER 4a). Re-check on any new
bot announcement.
