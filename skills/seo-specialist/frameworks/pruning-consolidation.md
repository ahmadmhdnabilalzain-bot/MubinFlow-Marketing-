# Framework: pruning and consolidating content

Verified: 2026-12-14.

Use when: a site has many thin, outdated or overlapping pages. Not for:
deleting content because a tool shows "low traffic"; that is a hunch.

## What Google says

- Google warns against removing lots of older content purely to improve
  rankings, and against faking freshness. [S14022] Its starter guide asks
  you to review old content and update or delete what is no longer
  relevant. [S17038]
- Core update guidance says deleting content is a last resort for
  content that cannot be salvaged, that there are no quick fixes, and
  that deleting whole sections is likely a sign they were made for
  search engines first. [S17039]
- Removing a lot of older content because it will make the site seem
  "fresh" is on Google's list of things that do not work [S14022].
- So prune to reduce confusion and cost, never as a ranking trick.

## Decision tree per URL (apply in this order)

1. Does it earn clicks, conversions or links (last 12 months)? Keep and
   improve if it is below standard; do not touch what works.
2. Does a better page cover the same intent? Merge: move the useful
   parts into the better page, then 301 redirect the weaker URL to it.
   [S14020][S12214]
3. Is the topic valuable but the page weak? Rewrite; keep the URL.
4. Is it needed by users but useless to search (cart, account,
   thank-you, internal search)? Keep, mark `noindex`, and do not block
   it in robots.txt while noindex is the goal. [S14026]
5. Is it outdated, with no replacement and no links? Return 404 or 410. [S12214]
   Still needed at that URL, or inside a notice period? Keep it live
   with `noindex` first: see "Keep it live with noindex" below.
6. Is it a near-duplicate (suburb pages with the same text)? Consolidate
   to one page that serves the area, redirect the rest. [S17040]

## Keep it live with noindex, and run the notice clocks at once

Use `noindex` on a live page, not a 404 or a redirect, when:

- People still use the URL: a printed QR code, a WhatsApp link, a
  contract annex, an expired offer a customer must still read. A 404
  breaks them; a redirect shows them the wrong page [judgment].
- A notice period has not ended: the client owes customers, partners
  or a landlord notice before the content may go [judgment].
- The page must leave Google results now but the client has not signed
  the removal. `noindex` is read on the next crawl, and it can be
  taken back; a 410 cannot [judgment].

Do not use it when the page holds private data (users can still open
it; use a login or delete it), or when the page has links worth
keeping (redirect it). `noindex` blocks Google only; users and engines
that ignore it can still open the page [S32608].

Rules for the tag: the page must be crawlable, so no robots.txt block
(Google must read the tag); put it in the original HTML or the header,
not injected by script, because a script-injected `noindex` may not be
read and a page with `noindex` in the original code may skip rendering
[S32607]. Take the URL out of the sitemap. The Removals tool lasts
about 6 months and is not a permanent route [S32608].

Notice periods run in parallel from day one. List every clock on the
removal on day 0: client sign-off, notice to customers or partners,
developer release slot, Google's recrawl time. Start every clock the
same day. The end date is the longest clock, never the sum. Diary the
day the status changes from `noindex` to 410 or the redirect.

### Removal check (run before any removal ticket)

1. Write the clocks and their start dates; any clock not started is a
   fault.
2. Ask who still opens this URL (links, print, QR, sales staff); if
   anyone, keep it live.
3. Pick the state for now (`noindex`) and the state for the end date
   (410, 301 or keep), and write both in the ticket.
4. Check the `noindex` is in the original HTML, crawlable, and the
   URL is out of the sitemap; inspect with URL Inspection.
5. On the end date, switch the status; do not leave `noindex` for
   good on a page nobody uses.

Worked case (Daleel): the "Ramadan AC service package" page must go.
The contract gives customers 30 days' notice. Day 0: list clocks;
the client sends the notice (day 1); release `noindex` and drop the URL from the
sitemap (day 3); page still live for customers. Day 31: 410. The
sequence is 31 days, not 30 + 3 + a recrawl wait in a row.

## Status codes for removed pages

Google treats 401, 403, 404 and 410 as "the page is not there", and
does not use 401 or 403 to limit crawling; newly met 404 pages are
not processed [S12214]. A page that says "not found" but returns 200
is a soft 404. Choose by intent: 301 where an equivalent page exists,
410 where the content is gone for good, 404 where unsure; never
`noindex` plus robots.txt block together, since the bot cannot then
read the tag [S14026].

## Evidence to gather first

A sheet with, per URL: indexed status, clicks and impressions (12
months), conversions, referring domains, internal inlinks, word count,
last update, intent. Done when every URL has an action and a reason.

## Redirect rules

- One hop, permanent redirect (301 loses no PageRank), to the closest
  relevant page; Googlebot follows up to 10 hops but Google advises
  pointing straight to the final URL [S17041]. Mass
  redirects to the home page may be treated as soft 404. [S17041]
- Keep redirects as long as possible, generally at least a year
  [S17041].
- Update internal links to the new target. [S14020]

## Process and safety

1. Prune in waves of no more than 10 to 20 per cent of indexed pages
   per month [judgment].
2. Log the date and URL list of each wave.
3. Watch impressions for the merged target pages and indexing counts for
   4 to 8 weeks.
4. Roll back by restoring a redirect or page if a merged cluster loses
   more than 15 per cent of impressions with no explanation
   [judgment].

## Choosing the action

- Brief: many thin pages, mixed traffic. Run the decision tree; merge
  overlaps first, they gain the most.
- Brief: a dated news or event archive. Keep, add an "archived" note
  and lower its links; do not delete what earns links.
- Brief: programmatic pages with near-identical text. Consolidate or
  differentiate with real local data; see
  [programmatic guardrails](programmatic-seo-guardrails.md).
- Brief: client wants "delete anything under 10 clicks". Decline; the
  rule is not a ranking tactic [S14022].
- Brief: expired listings. 410 or the parent, per
  [site-move](../playbooks/site-move-redirects.md) rules.

## Failure modes

- Redirecting everything to the home page. Detect: soft 404 status in
  the page indexing report.
- Deleting pages with backlinks. Detect: referring domains column in
  the sheet; redirect those pages instead.
- Pruning during a core update rollout, which confuses attribution; wait
  until the rollout finishes plus a full week before comparing
  [S17039].

## Worked mini-example

Daleel has 38 blog posts, 21 with under 50 clicks in 12 months. Eleven
overlap on "AC maintenance tips". Merge into one guide, 301 the other
ten to it, update 14 internal links, remove the ten from the sitemap.
Expected result: one stronger page and a cleaner crawl; no traffic gain
is promised.
