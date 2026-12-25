# Rate limits and posting caps

Verified: 2026-12-14

## When to read

Before a bulk load, a catch-up after an outage, or any `429`. The
agency's volume is small; the traps are shared limits and per-account
caps, not the request budget.

## Map

For the request budget, read "Requests per minute". For posts per
account, read "Posting caps". For platform limits that are shared
with every Zernio customer, read "Shared limits".

## Requests per minute

The budget belongs to the workspace, not to a key; every key in it
shares it [S12][S13].

| Connected accounts in the workspace | Requests per minute |
|-|-|
| 0 to 2 (free) | 60 |
| 3 to 1,000 | 600 |

Past 1,000 the rate grows by 0.6 a minute per account [S12]. v1 and
v2 calls draw from one counter; a v2 call counts 1 and a call of
class `job` counts 5 [S13].

- Read the headers, not this table: `X-RateLimit-Limit`,
  `X-RateLimit-Remaining`, `X-RateLimit-Reset`, and on a `429`
  `Retry-After` [S12]. v2 also sends them without the `X-` prefix
  [S13].
- Analytics endpoints use a 10-second window of a sixth of the
  per-minute rate, at least 60 [S12].
- v2 limits how many calls of a class run at once: `list` 20,
  `search` 15, `write` 30, `send` 25, `live` 30, per workspace
  owner [S13].
- A workspace with no billing shares one 60-a-minute counter [S12].

## Posting caps

- 25 posts per hour per account. A post over the hourly cap is held
  and posted automatically, not rejected [S12].
- Daily caps per account: Facebook 250, Threads 250, X 50,
  Pinterest 25, TikTok 15 videos and 15 photos on Business-app
  connections, and 50 for every other platform [S12]. Zernio allows
  Instagram 100, but Instagram's own API limit of 50 binds
  ([Instagram](instagram-posting.md)).
- A daily cap or an account cooldown still returns `429` with the
  cooldown in the message [S12].
- Facebook Reels: 30 per Page in a rolling 24 hours [S12][S24].

For four posts a week no cap is near; the caps matter for a catch-up.
Rule: after an outage, release the missed posts in grid order, no
more than three an hour per account, and log each as late
[judgment].

## Shared limits

Zernio is one application on each platform, so some limits are shared
by every customer [S12]:

- Reddit limits per OAuth application; at 0 remaining a request fails
  with "Quota resets in Ns" [S12].
- Google Ads draws on one developer token [S12].
- TikTok's direct-posting cap per developer app does not apply to
  Business-app accounts [S12][S25].
- YouTube Analytics quota answers `503` with `Retry-After`, or the
  last saved report with `meta.cached` [S12].

Zernio retries a platform `429` or `5xx` up to 3 times; a reset under
5 minutes waits for it plus a second; a later reset fails at once
[S12].

## What to do on a 429

1. Wait `Retry-After` seconds (relative, so clock skew is harmless)
   [S12].
2. Retry with the same `Idempotency-Key` for a create [S10].
3. If the body has `details.scope`, the cap is an analytics group;
   lower concurrency and read many objects at once [S12].
4. Never loop faster than `Retry-After`; a retry sent sooner waits
   behind the first or is refused again [S12].

## Failure modes

- Parallel analytics loops across clients; the workspace shares one
  analytics cap in 30-second windows [S12].
- Hard-coding 50 or 600 from a doc; the limits vary by plan and
  rise with accounts [S12].
- Treating a held post as failed and re-creating it; it posts by
  itself, and the duplicate posts twice [S12][S10].

## Where the comment limits sit

Replies and reads draw on the request budget above, and comment, ad
comment and review reads by key are capped at 1,800 an hour (read
2026-12-24); Reddit's 1,000 requests per 10 minutes per user,
Instagram's own private-reply refusal, the one-private-reply rule
and the DM allowance are in [comments](comments-api.md) [S14603].

## Choosing

- Which limit to design for: the per-minute budget never binds at four
  posts a week; design for the per-account hourly cap of 25 posts and
  the platform's daily cap only in a catch-up.
- Wait or reroute on a 429: wait `Retry-After` and keep the same
  idempotency key; reroute (a different slot, a different platform)
  only if the wait passes the post's value window.
- A held post: leave it; it posts when the slot frees. Do not
  recreate it (a duplicate) and log it as late.
- Many clients in one workspace: the budget is shared, so stagger the
  nightly jobs by client rather than firing them together.
- Not suited: raising the plan for headroom the agency does not use;
  the managing director settles cost questions (4gi).
