# Answers: seo-specialist (part 4: questions)

### Q1
Raw `noindex` that a script later removes is read as `noindex`: Google
may skip rendering, so the removal is never seen. Anything the page
needs for indexing belongs in the raw HTML.
Read: agent.md; playbooks/javascript-rendering-diagnostics.md.

### Q2
Google calls dynamic rendering a workaround, not a recommended
solution. I accept it only as a time-boxed bridge with a dated plan to
move to server-side or static rendering, and the bot copy must be
equivalent to the user copy, or it is cloaking.
Read: agent.md; playbooks/javascript-rendering-diagnostics.md;
frameworks/crawl-render-index.md.

### Q3
None: Googlebot keeps no cookies, local storage or session storage
between loads. A single-page app whose content depends on stored state
shows Google an empty or default view; content must load from the URL
alone, with real paths, not `#` fragments.
Read: agent.md; playbooks/javascript-rendering-diagnostics.md.

### Q4
`@id` is a node identifier: other nodes point at it with
`{"@id": "..."}` instead of repeating facts. Never change it once live
and never reuse one for two things; keep it free of changing paths or
tracking parameters.
Read: agent.md; frameworks/structured-data-entity-graph.md.

### Q5
ISO 8601 with a time zone, `+04:00` for the UAE, matching a visible
date. `dateModified` changes only for a real edit; never future-date.
Read: agent.md; frameworks/structured-data-entity-graph.md.

### Q6
No. Google says its AI features rest on core ranking and quality
systems; the page must be indexed and snippet-eligible. No special
markup, text file or `llms.txt` is needed.
Read: agent.md; frameworks/geo-aeo-strategy.md;
frameworks/structured-data.md.

### Q7
Manual actions and Security issues, before any other theory. Then the
dashboard for updates.
Read: agent.md; playbooks/penalty-security-recovery.md.

### Q8
Explain the exact problem, describe the steps taken, show the outcome,
with evidence attached; plain and factual, no argument.
Read: agent.md; playbooks/penalty-security-recovery.md.

### Q9
Not in a normal browser. Use URL Inspection, or `curl` with a Google
user-agent and referrer, because hackers often serve content only to
Googlebot or by referrer.
Read: agent.md; playbooks/penalty-security-recovery.md.

### Q10
Disavow only after removal attempts have failed, with `domain:` lines
and dated notes. Disavowing everything without trying removal can get
the request rejected. It is not routine upkeep.
Read: agent.md; playbooks/penalty-security-recovery.md;
frameworks/link-quality-spam.md.

### Q11
No. Submit once and wait for the decision; resubmitting before one, or
before the fix is complete, can lengthen the next review.
Read: agent.md; playbooks/penalty-security-recovery.md.

### Q12
30 to 50 prompts, English and Arabic separately, each run weekly for 4
weeks from a UAE location, logged out where possible. Report mention
rate, citation rate and accuracy per language, as ranges, since one run
proves nothing.
Read: agent.md; frameworks/geo-aeo-strategy.md.

### Q13
From Google's side GEO and AEO are still SEO; no rewrite for AI is
needed, only pages clearer for people. No secret tactic; no citation is
promised.
Read: agent.md; frameworks/geo-aeo-strategy.md.

### Q14
Skipped, as marked.

### Q15
Clicks down 20 per cent or more against both the previous 90 days and
the same 90 days a year earlier, on a page with 100 or more clicks in
its best 90 days [judgment]. Smaller pages go on a long-tail list
reviewed twice a year.
Read: agent.md; playbooks/content-refresh-decay.md.

### Q16
Judge at 4 to 8 weeks, not 4 days, against similar unrefreshed pages
where there are enough; with under about 20 pages, before and after
with a change log, not proof. Not during a core update rollout: wait
until it ends plus a week.
Read: agent.md; playbooks/content-refresh-decay.md.

### Q17
About 300 or more gives usable headline figures [judgment]. Below it,
call it a pulse check and do not extrapolate.
Read: agent.md; playbooks/digital-pr-data-studies.md.

### Q18
One follow-up, after about a week, then stop. I prepare outreach; a
person (the client) releases and sends it. I send none.
Read: agent.md; playbooks/digital-pr-data-studies.md;
playbooks/link-building.md.

### Q19
Skipped, as marked.

### Q20
The domains that appear most in the top 10 for the client's mapped
queries, in English and Arabic separately: often directories,
publishers and marketplaces as well as business rivals. Found on the
live results pages and the research dossier's rival list.
Read: agent.md; playbooks/competitive-gap-analysis.md.

### Q21
One domain with folders by market and language only where a market
differs, for example `/ae/en/`, `/ae/ar/`, `/sa/ar/` [judgment].
hreflang uses language-only codes (`ar`, `en`) unless a version is
written for one country; add a region only then; region alone is
invalid.
Read: agent.md; frameworks/gcc-multi-country-seo.md.

### Q22
When something real differs: currency and price, delivery and returns,
legal terms, licence, phone, stock or local proof. Otherwise extra
country URLs only duplicate.
Read: agent.md; frameworks/gcc-multi-country-seo.md.

### Q23
300 queries a minute per API and 10 edits a minute per profile; the API
needs approval. Do not mass-edit names or addresses.
Read: agent.md; playbooks/local-seo-multi-location.md; tools.md.

### Q24
The bulk appeal route, with a spreadsheet of profile IDs, for networks
with ten or more suspended locations. Never create a duplicate profile.
Read: agent.md; playbooks/local-seo-multi-location.md.

### Q25
Skipped, as marked.

### Q26
It owns the alignment: the demand map, one shared vocabulary, the
web-to-app bridge (feature pages, deep links tested), and feeding
queries both ways. It hands over the store listing, keywords, custom
product pages, store tests and install attribution to app-marketing.
Read: agent.md; frameworks/multi-channel-search-alignment.md.

### Q27
An event with no matching session shows as "(unassigned imported)";
imported data takes up to 24 hours to appear.
Read: agent.md; playbooks/revenue-attribution-forecast.md.

### Q28
They aggregate differently (by property against by page), so adding
them gives wrong totals; anonymised queries also do not appear in query
rows.
Read: agent.md; playbooks/revenue-attribution-forecast.md.

### Q29
0.22 x AED 30,000 = AED 6,600 first-year revenue; at 52 per cent margin,
AED 3,432 contribution (gross margin used as contribution, said so).
Read: agent.md; playbooks/revenue-attribution-forecast.md.

### Q30
At least 20 pages per arm, 40 or more better, matched by traffic;
variant group at least 1,000 organic clicks a week; at least 8 weeks of
pre-period history; 4 weeks minimum; stratified split; a written minimum
effect. Under about 50 comparable pages, no test: rollout with
monitoring.
Read: agent.md; frameworks/seo-test-designs.md.

### Q31
Never show Googlebot a different page from users (cloaking). For
alternate URLs use `rel="canonical"` to the original and 302 redirects,
not 301, and remove the test as soon as it ends; do not run it for
months.
Read: agent.md; frameworks/seo-test-designs.md.

### Q32
User story; the exact change (template, field, rule); an acceptance
test the developer can run (the raw HTML has X, the status is Y);
priority with the reason (what breaks or earns); and an owner.
Read: agent.md; playbooks/cross-functional-alignment.md.

### Q33
1. Outcome: qualified leads, bookings or revenue. 2. Visibility:
non-brand clicks and impressions. 3. Cause, with evidence class.
4. Risk: the one thing that could hurt next month. 5. Decision: what the
reader approves, by when, and what delay costs.
Read: agent.md; frameworks/executive-seo-communication.md.

### Q34
Skipped, as marked.

### Q35
A person on the agency side runs it from my written spec (user agent,
rendering modes, depth, connections, custom extraction) and sends the
exports; the agent reads and analyses them. It runs no crawler itself;
its own substitutes are `site_look`, `web_fetch` and `site_survey`.
Read: agent.md; tools.md.

