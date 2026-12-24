# Playbook: manual actions, hacks, spam attacks and recovery

Trigger: a manual action or security issue appears in Search Console;
traffic falls off a cliff on one date; spammy pages or links appear;
a client fears "negative SEO". Inputs: Search Console (Manual actions,
Security issues, Page indexing, Links), change log, server access
logs the client's own people export (we hold no hosting access, 4qt,
4rz). Output: a recovery note and
a `seo-change-set` of fixes; a reconsideration request text prepared
for the client to submit.

Verified: 2026-12-14.

## What a senior does first

Tell apart four different problems before touching anything. They look
alike in a traffic chart and need opposite work. [S129]
1. Manual action: a human reviewer found a spam-policy breach. Shown in
   the Manual actions report and by email. [S124]
2. Security issue: the site was hacked or serves harmful content. Shown
   in the Security issues report. [S125]
3. Algorithmic drop: a core or spam update changed ranking. No message.
   Go to [traffic-drop diagnosis](traffic-drop-diagnosis.md) and
   [the December note](../frameworks/google-updates-december-2026.md).
4. Spam attack on you: junk links or pages you did not make. Often no
   effect; do not react before measuring.

Rule: open both reports first, every time, before any other theory.

## Manual action: steps

1. Read the exact action name, the affected pattern ("affects all
   pages" or a subset) and example URLs. Done when you can say which
   spam policy is cited. [S124][S26]
2. Find the cause on the whole site, not only the examples: fixing some
   pages earns no partial return. [S124] Typical causes by action:
   - Unnatural links to your site: paid or scheme links. Download links
     from Search Console, review, list them for the client to ask owners to
     remove, disavow what cannot be removed, with `domain:` lines; disavowing
     everything without trying removal can get the request rejected.
     [S124][S104]
   - Unnatural links from your site: remove paid outbound links or
     qualify them with `nofollow` or `sponsored`. [S124][S27]
   - Thin content with little added value: scraped, doorway, shallow
     affiliate or machine-made pages. Rewrite, consolidate or remove
     ([pruning](../frameworks/pruning-consolidation.md)).
   - Cloaking or sneaky redirects: show users and Googlebot the same
     page; test with URL Inspection and with a changed user agent.
   - Hidden text, keyword stuffing, spammy structured data, user-
     generated spam, hacked pages: see the report's section for each.
3. Make sure Google can reach the pages (no login, no robots block, no
   noindex). [S124]
4. Document every change with dates and counts: URLs fixed, links
   removed, the client's requests sent, files attached. Done when a reviewer
   could verify each claim.
5. Prepare the reconsideration request; the client submits it from
   their Search Console. A good request does three
   things: explain the exact problem, describe the steps taken, show the
   outcome. [S124] Plain, factual, no argument, no blame of a past
   agency by name. Done when each claim has evidence attached
   (a shared sheet, screenshots).
6. Submit once, wait for the decision: reviews take days to weeks, and
   longer for links; do not resubmit before a decision, since a request
   made before the fix is done can lengthen the next review or mark the
   site a repeat offender. [S124][S125]
7. After revocation: expect a gradual return, with no promised date or
   level; pages lose what the spam gave them [judgment].

## Hacked site: steps

1. Confirm in the Security issues report: hacked content, malware,
   code injection, social engineering. [S125]
2. Do not open infected pages in a normal browser. View them with URL
   Inspection (hackers often serve content only to Googlebot or by referrer) or
   have the web-developer fetch with `curl` using a Google referrer and
   user-agent. [S125] Look for hidden links and text, injected pages, changed
   redirects. [S130] Common signs, by experience: pages in odd folders,
   foreign-language or pharmaceutical text, edited `.htaccess` [judgment].
3. Have the web-developer or host contain it: take the site offline or
   to maintenance mode if it serves malware; keep a backup of the
   infected state for evidence; restore a clean backup from before the
   first infection date; update CMS, themes, plugins; rotate every
   password and key; remove unknown users and files. The agent
   specifies this; the client's host or web-developer does it.
4. Remove injected URLs: return 404 or 410 for pages you did not
   create; clean the sitemap; keep them crawlable for a time so Google
   sees the removal rather than blocking them in robots.txt
   [judgment].
5. Request review in the Security issues report when everything is
   fixed. [S125]
6. Close the hole: the client's people patch the cause and add
   monitoring (file-change alerts, login limits, WAF; we keep no watch,
   4rz); with an SEO order only, check both reports in
   the [monitoring](monitoring-report.md) work.

## Negative SEO and spam attacks

- Google's systems discount most junk links; a spike of odd links is
  not by itself a reason to act. Act only if a manual action names
  links, or the links are clearly a paid or scheme pattern the client's
  own past work created. [S104][S124]
- Measure first: referring domains by date in the links report (a
  sample, not complete [S102]), anchors, whether any target page's
  traffic moved after the spike. Done when the note says "no effect
  seen" or names the page affected.
- Disavow is for the case above, with a file of `domain:` lines and
  dated notes; it is not routine upkeep. [S104]
- Other attacks: scraped copies (report with the search engine's or the host's
  copyright removal form; keep the original dated), fake review floods (flag in
  the profile and document), injected comments (moderate; mark `ugc` [S27]), a
  copied site (check canonical and report).
- Never retaliate with link spam or fake reports.

## Decision points

- Manual action and a hack together: fix the hack first; the manual
  action often cites hacked content. [S124]
- Purchased site with old spam: say in the request that the site was
  recently acquired and now complies. [S124]
- If the client's past agency bought links: do not hide it in the
  request; describe what was found and removed [judgment].
- No manual action but a steep drop on a single date: it is not a
  penalty; go to the update diagnosis.

## UAE notes

Hacked UAE sites often carry Arabic or pharma spam in odd paths;
check `/ar/` pages and the search for brand plus unrelated words in
both scripts. Hosting contacts and WordPress plugin stacks differ by
client; the access list in `access-checklist` names who holds hosting.
Anything touching reputation or customer data in an incident goes to
the performance-lead and the [compliance](../../compliance/SKILL.md)
pack (data-protection file) before any client message.

## Quality gate

Cause named with evidence; fixes on the whole site; request text
factual and complete; one submission; recovery stated as a range with
no date promised.


## Settings read from Google, 2026-12-14

- Manual Actions report: a request for review must explain the exact
  issue, the steps taken and the outcome; do not resubmit before a
  decision; reviews take several days to weeks and link-related ones
  can take longer; the list of pages affected may be a subset or the
  whole site [S14063].
- If you bought a site that was already in violation, say so in the
  request [S14063].
- Security Issues report: hacked content, malware and unwanted software,
  and social engineering; sample URLs are not complete; a warning in
  search or the browser may not reproduce for you, so treat the report
  as the source of truth [S14064].
- Disavow file: an advanced feature that can harm the site if misused;
  plain text up to 100,000 lines and 2 MB, comments included [S104]. The
  Links report is a sample with tables capped at 1,000 rows and exports
  up to 100,000 rows, so a disavow list built from it alone is
  incomplete [S102].
- User-generated spam: mark user links `rel="ugc"` and consolidate
  interactive content in one path for easier monitoring [S14063]
  [S14058].

## Advanced methods

1. Triage by report. Open Manual Actions and Security Issues first; the
   answer decides whether the plan is a cleanup or a ranking review.
2. Evidence log. Keep dated screenshots, the list of removed URLs, the
   client's requests to link owners and the vulnerability patch notes; the
   review request cites them.
3. Hacked-site cleanup order: take a backup, find the entry point, patch
   or update, remove injected files and users, change all credentials,
   check sitemaps and robots for injected URLs, then request review.
4. Pattern fix for spam: Google lists patterns of affected pages; fix
   the pattern in the template or the content, then sample 20 URLs.
5. Link cleanup order: remove what you can, log attempts, disavow the
   rest only with a manual action, then request review [S14023].
6. After review, with an SEO order, the order's own checks cover: manual
   actions, security issues, new injected URLs in a `site:` search, crawl
   errors.

## Choosing

- Brief: manual action for unnatural links. Cleanup log, disavow file,
  reconsideration request with the three parts.
- Brief: hacked pages. Security first; the request follows the
  cleanup; tell the client the same day.
- Brief: ranking drop with no action in either report. Not a penalty;
  use the traffic-drop playbook. Why not a request: there is nothing to
  revoke.
- Brief: user-generated spam on a forum. Moderation rules, `ugc`
  links, delete the pages and request review.
- Brief: bought site with past violations. Say so in the request and
  clean first.

## Failure modes

- Fixing only the example URLs. Detect: the report still lists the
  pattern after the review.
- Disavowing blindly. Detect: file lists organic links.
- Resubmitting weekly. Detect: several open requests.
- Blocking the injected URLs in robots.txt, so Google cannot see them
  gone. Detect: URLs "indexed, though blocked".

## Worked example: Daleel Home Care (fictional)

Search Console shows no manual action, but Security issues shows
"Hacked: content injection" with 1,900 sample URLs under
`/wp-content/uploads/` offering unrelated goods in Japanese. Clicks
fell 40 per cent in a week. Steps: URL Inspection shows the content to
Googlebot only; Mariam's own people restore, from the web-developer's
written steps, the backup from before the infection date, patch the
plugin, remove an unknown admin and rotate keys; the 1,900 URLs return 410;
sitemap rebuilt; review requested with the dates and counts. Expect
a return over weeks; the note gives no date.

## Effort

Triage 2 to 4 hours; hack clean-up 1 to 3 days with the developer;
link clean-up 1 to 3 weeks; review wait is outside our control
[judgment].
