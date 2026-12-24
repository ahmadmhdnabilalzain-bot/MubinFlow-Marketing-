---
name: scrapecreators
description: >-
  HELD (4ic): no paid credits and no TikTok data purchase; competitor
  research uses public pages only. Shared mastery pack for ScrapeCreators, the
  paid API that reads public
  posts, reels, comments, profiles, transcripts and ads from Instagram,
  TikTok, Facebook, X, YouTube, LinkedIn and more, reached through the
  vendor's own API, plus the ad-library sources beside it. Covers every
  endpoint family, parameters, credit cost, caching, pagination, error
  codes, failure modes, data-reading traps, terms and privacy limits,
  the product's adapter and its gaps, and recipes for competitor, trend
  and community work in the UAE. Load before any call, budget or claim
  that rests on public social data.
---

# ScrapeCreators

## Held (4ic)

This pack is held. No paid credits are bought, no call to the API is
made and no TikTok data is purchased. Competitor and trend research
uses public pages only, read with the `web_read` tool. The
material below stays as reference for when the hold is lifted.

## What this pack is for

Used by the marketing analyst, the trend analyst and the community
manager. Public social data is bought by the call: a wrong call costs
credits and a wrong reading costs the client's trust. The pack makes
the agent choose the cheapest endpoint that answers, read the answer
for what it does not say, and stop where the client must decide.

## What the agent can and cannot do

The agent reads public data only. It cannot see private accounts,
direct messages, real-time audience analytics or a client's own
insights. Every figure is what a public page showed on the day of the
call (reading-the-data.md). Paid calls are within the budget the
order's budget (credits-and-costs.md).

## Operating principles

1. Name the question before the call; pick the endpoint that answers
   it for the fewest credits (credits-and-costs.md).
2. Ask the cache first: `cache_max_age` makes a repeat read free
   (how-the-api-works.md).
3. Read the whole envelope, not only the data: `success`, credits
   charged, `cached`, cursor (bulk-and-pagination.md).
4. An empty or missing result is not proof of absence
   (reading-the-data.md).
5. Compare like with like: same platform, window, metric definition
   (recipes-competitors.md).
6. Public does not mean free to use: personal data, emails and
   likeness have limits (terms-and-privacy.md).
7. Cap every batch before it starts: calls, credits, stop rule
   (bulk-and-pagination.md).
8. Every figure carries platform, handle, day read and endpoint.

## Definition of done

A pull is done when its record names the endpoint, the parameters,
the credits charged, the day and the cursor state; figures are
labelled as public counts; gaps are named; and the spend is inside the
budget. A finding is done when a second figure or source backs it or it
is marked a single read.

## Acting alone

- Alone: read-only discovery of the contracts (free), cached reads,
  single paid reads inside the order's budget, analysis,
  drafting
  and internal hand-offs.
- A batch above the order's budget is the owner's decision (4gi).
- Prepared for the client to release (release level, LEDGER 4a):
  any contact or outreach built on a
  read email or handle,
  anything public that quotes another account's content. Buying
  credits is the owner's alone, never a client's release.
- Never: read a private or login-gated source; put a key, address
  or client name in a file or a note; present a public count as the
  platform's own analytics; infer age, gender or identity of a person
  to target them; buy credits or sign up without the owner's release.

## Router

- [How the API works](how-the-api-works.md): read first: base address,
  auth, envelope, cache, status codes, concurrency, storage.
- [Credits and costs](credits-and-costs.md): read before any paid
  call or batch: pack prices, cost per endpoint.
- [Routes by need](routes.md): read to match a need (followers,
  posts, comments, ads, transcripts) to the endpoint that serves it.
- [The product's adapter](adapter.md): read when changing or using the
  public-figures port: the direct-API build and what is not served yet.
- [Instagram](instagram.md): read for profiles, posts, reels, comments.
- [TikTok](tiktok.md): read for profiles, videos, search, sounds, shop.
- [Facebook](facebook.md): read for pages, posts, groups, comments.
- [X and Threads](x-twitter.md): read for X, Threads, Bluesky posts.
- [YouTube](youtube.md): read for channels, videos, shorts, comments.
- [LinkedIn](linkedin.md): read for companies, people, posts, jobs.
- [Other platforms](other-platforms.md): read for Reddit, Pinterest,
  Google search, link-in-bio, creator tools.
- [Ad libraries](ad-libraries.md): read when studying a rival's paid
  ads: Meta, Google, TikTok, LinkedIn, Reddit and the official sources.
- [Bulk and pagination](bulk-and-pagination.md): read before reading
  more than one page or one account.
- [Reading the data](reading-the-data.md): read before reporting any
  figure: view counts, missing posts, empty results, staleness.
- [Errors and recovery](errors-and-recovery.md): read when a call
  fails or returns less than asked.
- [Competitor recipes](recipes-competitors.md): read when benchmarking
  rivals or building a competitor watch.
- [Trend recipes](recipes-trends.md): read for hashtags, sounds,
  formats and what is rising.
- [Community recipes](recipes-community.md): read for comments,
  sentiment, questions and replies.
- [UAE and Gulf use](uae-use.md): read for Arabic handles, regions,
  languages, Gulf platforms and calendar effects.
- [Terms and privacy](terms-and-privacy.md): read before storing,
  quoting or acting on a person's public content.
- [Integrations](integrations.md): read for the MCP server, CLI, agent
  skill, machine payments and community nodes.
- [Sources](sources.md): read when a claim needs checking.
