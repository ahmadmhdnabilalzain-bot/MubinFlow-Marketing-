# Call cost: why the cache was not read, and what changed

24 Dec 2026. No paid call was made for this work, so the cache reads
"after" are what the layout allows, **not yet measured live**. The first
paid run must show `cacheRead` on its second call of a step.

## The filed calls that started it

Branch `claude/w-own-site-go`, order mubinflow-ae-site, step
`cards-preview`, Opus: six filed calls of 328,000 to 333,000 tokens in,
each with `cacheRead` 0 and all of it written. `concept-cards`: 254,739
tokens in, `cacheRead` 0.

## Causes

1. The calls were sent together. An entry can be read only after the
   first response has started, so each one wrote.
2. The sector guides and studies (about 92,000 characters) and the
   action guides travelled in the message, after the pictures. A read
   needs the same bytes up to a mark, so none of it was ever reused.
3. The card writer's own guides (48,900 characters) are inside its task
   text, after the pictures (`card-prompt-write.mjs`, mended elsewhere).
4. The code treated a cache as warm for 5 minutes; it lasts 1 hour.

Rules used (Claude prompt-caching documentation, read 24 Dec 2026):
minimum 512 tokens on the 5.6 models; 4 marks at most; a write only at a
mark; a read looks back up to 20 blocks for an earlier write; a parallel
call cannot read before the first response starts; adding or removing
pictures voids the message cache, not the system cache.

## Layout now

| order | part | cached |
|---|---|---|
| 1 | rules and order steps of the service | mark at end |
| 2 | sector guides, the step row's action guides, `guides` files | yes |
| 3 | role words, pack list, order facts | mark at end |
| 4 | message: pictures, passages, bar points, task | no |

Guides picked from the task's own words stay in the message (4zn). The
first call of a cold text goes alone, inside one process. Two processes
started together still both write. The command line also marks the
message, so each call writes its message once and nobody reads it.

## Filed before, per service (spend/, calls under 600,000 tokens)

| service | calls | tokens in | read | written per call |
|---|---|---|---|---|
| website | 1,573 | 175,969 | 87% | 22,471 |
| logo-and-identity | 259 | 168,701 | 88% | 19,506 |
| social-content | 2,484 | 222,683 | 89% | 23,091 |
| seo-geo | 269 | 133,615 | 86% | 19,123 |
| social-campaigns | 326 | 123,011 | 87% | 16,097 |
| ugc-photo-video | 269 | 145,448 | 89% | 16,046 |

## One call per service, characters, before and after

Sized with `tools/lib/call-size.mjs`; 2.6 characters are about a token.
"Each time" is what a second call of the same step sends uncached.

| service, step | rules | each time before | each time after |
|---|---|---|---|
| website, concept-cards | 414,003 | 207,400 | 31,426 |
| logo-and-identity, bar-judge | 381,688 | 71,000 | 23,175 |
| social-content, social-repair | 447,246 | 61,100 | 19,523 |
| seo-geo, bar-judge | 278,681 | 72,600 | 24,697 |
| social-campaigns, bar-judge | 299,900 | 72,900 | 24,976 |
| ugc-photo-video, bar-judge | 354,286 | 72,600 | 24,658 |

## Left out of calls

Nothing. No pack body is sent: a call carries the pack names and ids
only (about 460 characters). No rule or guide is cut. A `guides` file
the call already holds whole is sent once.

## Estimates

`estimateSeatCalls` gives the first call and a cached call apart. The
card-run preflight sizes each call as sent: about 244,000 tokens against
254,739 filed, where it had counted the caller's words alone. One round
of that preflight now reads about USD 6.8, not under 2.

Not covered: the card-preview estimate (`card-preview-command.mjs`)
still counts a picture and a reading, not the writer's two calls.
