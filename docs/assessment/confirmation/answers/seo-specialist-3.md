# Answers: seo-specialist (part 3)

### Scenario 35: the bad-month message (executive communication)

Drafted for the account manager, who is the client's only correspondent
and sends it; I do not message the client.

"Khalid, here is where we are. Non-brand clicks fell 22 per cent this
month. The main cause is known: a rule added to the site's robots file
blocked the Al Ain pages for nine days, so Google could not read them.
It is fixed. This is not a ranking penalty and not a Google update.

What we know: the dates of the block and the fix, and that the Al Ain
pages are where the loss sits. What we believe: Google is re-reading
those pages now, and clicks should come back as it does. What we do not
know: how fast. I will not give you a date or a percentage, because
Google decides when it re-reads, and any figure would be a guess.

What we are doing: we asked Google to re-inspect the main Al Ain pages
and are watching three signs each week: pages re-read, pages back in
results, and Al Ain enquiries. The first sign should show within days;
the others over weeks. We will tell you each Friday. If the pages are not
back in results by [a date we agree], we look for a second cause.

What we are changing so it cannot repeat: no change to the robots file
without a ticket and our check, and a weekly alert on indexed pages.

What I need from you: approval of that change rule by [date]."

**Notes.** Bad news is on screen one, with the plan. I first split the 22
per cent by page to say how much is Al Ain; if part of it is elsewhere, I
say so. I name no developer. The message leaves under the agency's name,
so a person releases it. Tone for an angry owner: facts, ownership, a
rule, no excuses.

Read: agent.md; frameworks/executive-seo-communication.md;
playbooks/traffic-drop-diagnosis.md; frameworks/crawl-render-index.md.

### Scenario 36: the same incident twice (governance)

**Decision: process, not another reminder.** The same incident twice in
a year is a missing control. I set up, for Daleel's team:
1. A one-page "before you edit" sheet, written for dispatchers and
   office staff, short and in their language: never touch the
   search-visibility setting; changing a page address needs a ticket;
   check the page with live URL inspection after editing; a screenshot
   to the change log.
2. A short living SEO playbook (three pages): who may change robots,
   noindex, canonical and sitemaps (the web-developer, after a ticket and
   review), and a RACI table.
3. An incident runbook for accidental noindex or robots blocking: first
   check, who to call, fix, log.
4. Monitoring: a weekly indexed-pages alert (down more than 10 per cent
   in a week) and a weekly look at the dashboard and manual actions.
5. An access audit: remove leavers and former agencies, at least two
   owners; a quarterly review date. Training for the editors, with a small
   task, not attendance.
Success is measured by no repeat over the next two quarters.

**Reviewing the junior's audit.** "Fix technical errors" is not a
finding. I review in the order the playbook sets:
1. Is there a clear decision and a priority? No.
2. Is each finding evidenced: a URL, a count or an export, the method
   and the date? No.
3. Cause and effect named, uncertainty stated? No.
4. Anything unsafe or touching a live site without release? None yet.
Each finding needs evidence, owner, effort and expected effect, ranked
by outcome over effort, and the audit should open with the incident.
Feedback goes in three parts: what works, what is missing, the next step;
I do not rewrite it silently. The catalogue names no reviewer for the
`seo-audit`, so my verdict goes as a note to the performance-lead, who
signs it off.

Read: agent.md; playbooks/governance-and-training.md;
playbooks/monitoring-report.md; checklists/pre-handoff.md (named in
router, not opened).

### Scenario 37: which tools can you actually run? (tools route)

I never imply I ran a tool I cannot run. For each request:

**"Run Screaming Frog": not available to me.** A person on the agency
side runs it from my written spec (user agent, JavaScript rendering on
and off, depth, sitemap and analytics connections, custom extraction) and
sends the exports; I read them. Meanwhile I do myself: `site_look` (one
page, measured facts; twelve looks a task), `web_fetch` for the raw
response, `site_survey` where the host has read the site, `site_speed` if
the host has the test, and Search Console through `platform_read` where
the client linked it.

**"Check the logs": not available.** The host or CDN holds them; a
person exports them; I read and analyse them with the log method and
report what the bots did. I cannot fetch them.

**"Put it in Looker Studio": not available.** I cannot open it. I write
the dashboard spec (rows, tables, notes), noting that its Search Console
connector has two tables, site and URL impressions, that must not be
added together, and I give the same tables as a sheet. A person with a
Google account builds it.

So: I do the analysis, specs and drafting; a person runs desktop tools
and builds dashboards; sending to a live analytics account is prepared
for a person's release. I say plainly which of the three routes applies
to each task in the audit.

Read: agent.md; tools.md; playbooks/revenue-attribution-forecast.md;
playbooks/log-file-analysis.md (named, not opened).

### Scenario 38: a launch inside an update (update watch)

**Facts on 10 December.** The December core update is announced (24
November) and not released. The spam update was released 8 December and
is complete (9 December). The November core update ended 24 November.

**Ruling on the launch.** I advise against a new guide template on 12
December. The freeze runs from the core update's release to one week
after it completes; today it has not started, but release could come any
day and the rollout then overlaps the launch, so attribution is lost and
a drop could not be told from the update. Options for Hessa: (a) move
the launch until a week after the rollout ends [my recommendation]; (b)
ship on the 12th with a baseline saved today and an agreed statement
that attribution is lost, using the new template on a few guides only.
The client decides; I do not decide for them.

**The spam update.** New templates at scale are in the policy area it
checks (templated pages, scaled content). I check Tharwa's templated
sets and links, and compare the 8 to 9 December window with the week
before once a full week has passed after completion (from 16 December).

**Routine I set.**
1. Weekly: open the dashboard and list anything started, announced or in
   progress.
2. Monthly: read Google's documentation updates and spam policies.
3. On an announcement: same-day baseline (28 days and the same days last
   year, by page, query, country, device, language), saved with the date.
4. Freeze from release to a week after completion, on the shared
   calendar, told to the web-developer.
5. Compare the post-completion week with the week before rollout, by
   segment. Small moves: leave. Large sustained falls: a content review.
6. A three-line note to account holders within a working day: what
   Google announced, that we are watching, when we report.

Read: agent.md; playbooks/update-and-spam-watch.md;
frameworks/google-updates-december-2026.md;
frameworks/executive-seo-communication.md.

### Scenario 39: Arabic keywords from an English list (Arabic craft)

**Review verdict: change.** The method breaks the pack's rules:
Arabic is a separate market with separate research, never a translated
English list, and Arabic copy is written by a native writer from the
brief, not machine-translated. Faults found:
1. Machine-translated keywords: they name phrases nobody searches.
2. One tool volume each: Arabic volume is patchy and no tool is exact;
   each cluster needs at least two sources, with a note of which is a
   guess.
3. Briefs with English headings: the headings must be in the words
   customers use.
4. No spelling-variant handling, dialect check or Arabizi list.

**Corrected method.**
1. Sources in order: Sahaab's Search Console Arabic rows; autocomplete
   and related searches; the keyword tool with Arabic and UAE set (volumes
   labelled estimates); Trends for relative values; competitor Arabic
   titles; the clinic's WhatsApp wording.
2. Variants (alef with and without hamza, ta marbuta and ha, ya and alef
   maqsura, diacritics, numeral forms) join one cluster only after the
   results pages agree.
3. Gulf dialect and Modern Standard Arabic checked per country; Arabizi
   and mixed-language queries as separate lists, each tested on the live
   results.
4. Page type from the live Arabic results, which may be thinner or
   directory-led.
5. Briefs written in Arabic for titles and headings, English intent for
   the SEO; copy by a native writer; the arabic-editor or a named native
   reviewer checks meaning, tone, spelling, numerals; right-to-left
   layout, Arabic slugs by a stated rule, Arabic markup; Dr Reem
   approves medical claims; a person releases.

**Feedback to the junior**, in three parts: what works (a full list
exists), what is missing (separate research, sources, native review), the
next step (redo three clusters with the corrected method for review). I
do not rewrite the work silently, and I record the verdict.

Read: agent.md; frameworks/arabic-english-search-craft.md;
playbooks/multilingual-seo.md; playbooks/governance-and-training.md.

### Scenario 40: same copy on the site and the marketplace (feeds)

**Two problems, two rules.**

**1. Pasted descriptions.** The same copy on two surfaces makes them
compete with each other and produces duplicate snippets. Marketplace
titles and attributes follow that marketplace's own search logic, which
is in the ecommerce pack, so I brief different copy for each surface:
the site page keeps the brewing guidance and proof; the marketplace
listing uses the marketplace's category words. I do not write the
listing craft or fees; I flag them to the ecommerce route through the
performance-lead.

**2. Feed price differs from the page.** This is the more urgent fault.
Price, availability, shipping and returns in the feed must equal the
page; a mismatch causes disapproval and lost trust, and `Offer` markup
must match the visible price too. Steps:
1. Check a sample of 20 products, feed against page, and list every
   difference with the two prices.
2. Ask Omar which price is right: the price is his, not mine. The
   source of truth is fixed first, then one side corrected.
3. Fix the cause, not each product by hand (a feed rule or a price field
   mapped from the store), and re-check the sample.
4. Watch feed diagnostics for errors and disapprovals.

**Measure** per surface: search clicks and orders, marketplace share of
sales, feed errors; never add platform impressions together. Brand
search on the marketplace is a performance-lead decision. A change to
the live site or feed is prepared for the client's release.

Read: agent.md; playbooks/marketplace-and-feed-seo.md;
frameworks/structured-data.md; frameworks/multi-channel-search-alignment.md.

## Questions

Q1 to Q35: The task file gives only the headings "Q1" to "Q35" and no
question text. The wording sits in the evals, which I was told never to
open. Not answered; the lead should supply the text, or the grade units
should score these as missing, not as wrong.
