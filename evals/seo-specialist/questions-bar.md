# Questions (senior bar): seo-specialist

Answer from the pack alone. Each shows the expected answer and file.
Added for the senior bar; `questions.md` is not required for a role pack.

### Q1
A page's raw HTML carries a robots meta `noindex`, and a script removes it
after load. What may Google do?

Expected: It may skip rendering, so the `noindex` stands; do not use noindex
in the original code if the page should be indexed.

File: playbooks/javascript-rendering-diagnostics.md

### Q2
What does Google say about dynamic rendering, and how may you use it?

Expected: A workaround, not a recommended solution; accept it only as a time-
boxed bridge to SSR or SSG, with equivalent content for bots.

File: playbooks/javascript-rendering-diagnostics.md

### Q3
Which browser state does Googlebot's renderer keep between page loads, and
what does that mean for a single-page app?

Expected: None: cookies, local and session storage are cleared. Content that
depends on stored state is not seen.

File: playbooks/javascript-rendering-diagnostics.md

### Q4
What is `@id` used for in a JSON-LD graph, and what must you never do with it?

Expected: A stable node identifier other nodes point to; never change it once
live or reuse it for two things.

File: frameworks/structured-data-entity-graph.md

### Q5
What date format and zone do you use in `datePublished` for a UAE page, and
when may `dateModified` change?

Expected: ISO 8601 with `+04:00`; change `dateModified` only for a real edit;
match the visible date.

File: frameworks/structured-data-entity-graph.md

### Q6
Does Google need special markup, a text file or `llms.txt` for its AI features?

Expected: No. The page must be indexed and eligible for a snippet; markup is
for rich results and consistency.

File: frameworks/structured-data-entity-graph.md

### Q7
Traffic falls on one date. Which two Search Console reports do you open before
any other theory?

Expected: Manual actions and Security issues.

File: playbooks/penalty-security-recovery.md

### Q8
What three things should a reconsideration request do?

Expected: Explain the exact problem, describe the steps taken, document the
outcome; fix the whole site first.

File: playbooks/penalty-security-recovery.md

### Q9
How do you view a possibly hacked page safely?

Expected: Use URL Inspection, or `curl` with a Google referrer and user-agent;
not a normal browser.

File: playbooks/penalty-security-recovery.md

### Q10
For an unnatural-links manual action, what is the disavow rule?

Expected: Ask for removal first; disavow only what cannot be removed, with
`domain:` lines, never organic links; do not disavow everything.

File: playbooks/penalty-security-recovery.md

### Q11
May you resubmit a reconsideration request while one is pending?

Expected: No. A request before the fix or before a decision can lengthen the
next review or mark the site a repeat offender.

File: playbooks/penalty-security-recovery.md

### Q12
How many prompts, how often, and how reported, in a GEO baseline?

Expected: 30 to 50 prompts, run weekly for 4 weeks from a UAE location,
English and Arabic scored apart, as ranges.

File: frameworks/geo-aeo-strategy.md

### Q13
What is Google's position on GEO and AEO, and on rewriting pages for AI?

Expected: From its side they are still SEO; no special rewrite, markup or
`llms.txt` is needed.

File: frameworks/geo-aeo-strategy.md

### Q14
Name the five causes in the GEO gap-diagnosis tree.

Expected: Not retrievable; retrievable but not chosen; absent from the sources
the engine leans on; entity confusion; wrong fact stated.

File: frameworks/geo-aeo-strategy.md

### Q15
What flags a page as decayed, and what size of page?

Expected: Clicks down 20 per cent or more against the previous 90 days and the
same 90 days a year earlier, with 100 or more clicks in its best 90 days.

File: playbooks/content-refresh-decay.md

### Q16
When do you judge a refresh, and when not?

Expected: After 4 to 8 weeks; not during a core update rollout, wait until it
ends plus a week.

File: playbooks/content-refresh-decay.md

### Q17
What base size makes a survey headline usable, and what below it?

Expected: About 300 or more; below that call it a pulse check and do not
extrapolate.

File: playbooks/digital-pr-data-studies.md

### Q18
How many follow-ups to a journalist, and who sends outreach?

Expected: One, after about a week. A person releases and sends; the agent
drafts.

File: playbooks/digital-pr-data-studies.md

### Q19
State the content-gap rule for a keyword.

Expected: At least two of four rivals rank in the top 20 and the client is not
in the top 50 or has no mapped page.

File: playbooks/competitive-gap-analysis.md

### Q20
Who counts as a search rival, and where do you find them?

Expected: Domains that appear most in the top 10 for the mapped queries, per
language; often directories, publishers and marketplaces.

File: playbooks/competitive-gap-analysis.md

### Q21
What is the default structure for a UAE-led brand adding a Saudi version, and
when do hreflang codes get a region?

Expected: One domain with folders by market and language; language-only codes
until the Saudi pages genuinely differ; region alone is invalid.

File: frameworks/gcc-multi-country-seo.md

### Q22
When does a country version deserve its own URLs?

Expected: When something real differs: price and currency, delivery, legal
terms, licence, stock or local proof.

File: frameworks/gcc-multi-country-seo.md

### Q23
What are the Business Profile API limits that matter for bulk edits?

Expected: 300 queries a minute per API and 10 edits a minute per profile;
approval is needed; avoid mass name or address edits.

File: playbooks/local-seo-multi-location.md

### Q24
Which route is used for ten or more suspended locations?

Expected: The appeals tool's bulk route with a spreadsheet of profile IDs and
evidence; never create duplicate profiles.

File: playbooks/local-seo-multi-location.md

### Q25
State the Apple and Google store test limits the SEO role should know.

Expected: Up to 70 custom product pages; up to three product page optimisation
treatments; Play: one default graphics experiment or up to five localised.

File: frameworks/multi-channel-search-alignment.md

### Q26
What does the SEO role own in app-store work, and what does it hand over?

Expected: The demand map, term sheet, web-to-app bridge and measurement chain;
listings and tests belong to `app-marketing`.

File: frameworks/multi-channel-search-alignment.md

### Q27
How does an offline CRM event with no session show in GA4, and how long until
reports show imports?

Expected: As "(unassigned imported)"; up to 24 hours.

File: playbooks/revenue-attribution-forecast.md

### Q28
Why keep Search Console site and URL impression tables in separate Looker
Studio sources?

Expected: They aggregate differently; adding them gives totals that do not
match Search Console.

File: playbooks/revenue-attribution-forecast.md

### Q29
Using the Tharwa fixture, what is a qualified lead worth in first-year revenue
and contribution?

Expected: 0.22 x AED 30,000 = AED 6,600 revenue; at 52 per cent margin, AED
3,432.

File: playbooks/revenue-attribution-forecast.md

### Q30
What are the minimum sample rules for an SEO split test?

Expected: About 20 pages per arm (40 better), 1,000 or more combined clicks a
week, 8 weeks of pre-period, 4 weeks minimum duration, stratified split.

File: frameworks/seo-test-designs.md

### Q31
What does Google say about running URL-based tests?

Expected: No cloaking; `rel=canonical` to the original; 302 not 301; remove
the test when done.

File: frameworks/seo-test-designs.md

### Q32
What must an SEO ticket to a developer contain?

Expected: User story, exact change, an acceptance test the developer can run,
priority with reason, owner.

File: playbooks/cross-functional-alignment.md

### Q33
What are the five lines of the executive headline?

Expected: Outcome, visibility, cause, risk, decision asked (with the cost of
delay).

File: frameworks/executive-seo-communication.md

### Q34
Name the parts of a client SEO playbook that stop repeat incidents.

Expected: Rules with tests, who may change indexing (RACI), the pre-launch
gate, an incident runbook and a quarterly access audit.

File: playbooks/governance-and-training.md

### Q35
Who runs a Screaming Frog crawl for this agent, and what does the agent do?

Expected: A person runs it from the agent's spec and sends exports; the agent
reads them. The agent cannot run it.

File: tools.md
