# Crawlers and access

Verified: 2026-12-06. Names and roles come from each owner's page.
Re-check the page before editing a client's robots.txt.

## Purpose classes

- **Training**: collects content that may train models.
- **Search index**: builds the index an AI search product retrieves from.
- **User fetch**: fetches a page because a person asked. Several owners
  say robots.txt may not apply to these: OpenAI for ChatGPT-User
  [S1], Google for its user-triggered fetchers [S10], and Perplexity
  says Perplexity-User generally ignores robots.txt rules [S14].
- **Agent**: acts for a person in a browser [S6][S10].

## Verified user agents

- OpenAI: `OAI-SearchBot` (search results in ChatGPT; opted-out sites
  can still appear as navigational links), `GPTBot` (training),
  `ChatGPT-User` (user actions; robots.txt rules may not apply),
  `OAI-AdsBot` (checks pages submitted as ads; landing-page content
  may also inform when an ad is shown; not used for training).
  Settings are independent; allow ~24 hours for changes [S1].
- Anthropic: `ClaudeBot` (training), `Claude-SearchBot` (search
  quality), `Claude-User` (user requests). A separate browser agent,
  `Claude-Agent`, is documented on its own page [S2].
- Google: `Googlebot` feeds Search including its generative features
  [S9]. `Google-Extended` is a token, not a crawler: it limits
  training and non-Search grounding and does not affect Search
  inclusion [S11]. `GoogleOther` is a generic non-Search crawler [S4].
  `Google-Agent` runs user-requested agents on Google infrastructure
  [S10].
- Perplexity: `PerplexityBot` (search, not training) and
  `Perplexity-User` (user requests) [S14].
- Apple: `Applebot` (search; data may give context to AI answers) and
  `Applebot-Extended` (token for training opt-out). Apple says
  Applebot data may also help train its foundation models, so allowing
  Applebot without disallowing Applebot-Extended permits that [S15].
- Meta: `Meta-WebIndexer` (AI search quality), `Meta-ExternalAds`,
  `FacebookExternalHit` (link previews; may bypass robots.txt for
  security checks) [S16].
- Microsoft: `Bingbot`, `AdIdxBot`, `BingPreview`, `MicrosoftPreview`;
  control via robots.txt and Bing Webmaster Tools [S17].
- Common Crawl: `CCBot` builds an open archive [S18].

## robots.txt patterns

Allow search and user fetch, refuse training:

```
User-agent: GPTBot
Disallow: /

User-agent: ClaudeBot
Disallow: /

User-agent: Google-Extended
Disallow: /

User-agent: Applebot-Extended
Disallow: /

User-agent: CCBot
Disallow: /
```

Leave `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `Googlebot`
and `Bingbot` unlisted or explicitly allowed. Each subdomain needs its
own robots.txt [S2].

Google's own table of combinations is in [S4]; the Search-side opt-out
is the Search Console setting, not robots.txt [S30].

## Shared training signal

The IETF draft policy token `__usage_ai-training` lets one group say
"no training" for all participants [S13]. Anthropic says it began
honouring such a signal on 30 October 2026, with a named ClaudeBot rule
taking priority [S2]. Google plans support in early 2027 [S4][S12].
Treat it as emerging: keep named-bot rules as well [judgment].

## Firewalls and CDNs

- A bot blocked at the firewall never reads robots.txt. Allow search
  bots by user agent and published IP list together [S1][S14].
- Do not block by IP alone for Anthropic: its owner warns IP blocks can
  stop it reading robots.txt and may not hold an opt-out [S2].
- User agents can be spoofed. Verify by reverse DNS or published IP
  files [S9][S15][S17][S18].
- Cloudflare's Bot Fight Mode cannot be skipped by WAF custom rules and
  can still challenge Perplexity bots [S14].
- ChatGPT's cloud browser signs requests with Web Bot Auth; Akamai,
  Cloudflare, HUMAN and Vercel verify it automatically [S6].

## Verify in logs

1. Pull 30 days of server or CDN logs.
2. Filter by the user agents above; check each against IP files.
3. Done when you have, per bot, request count, status codes and
   whether robots.txt was fetched. A 403 or challenge on a search bot
   is a fault to fix.

For reading AI crawlers in server logs, see the seo-specialist
playbooks/log-file-analysis.md playbook.

Crawling and copyright law, and data protection, are in the
[compliance](../compliance/SKILL.md) pack (files on ip-and-likeness and
data-protection).

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
