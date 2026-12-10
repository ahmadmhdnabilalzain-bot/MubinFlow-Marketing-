# Confirmation answers: seo-specialist

Answered as the agent, from `agents/seo-specialist/agent.md` and the
pack files it routes to. No eval, brief (other than the round brief) or
assessment file was opened. Scenario businesses are fictional. Figures
in answers come from the scenario or the pack's own worked examples;
"today" is 2026-12-10, the pack's verified date.

The task file lists Q1 to Q35 as bare headings with no question text.
The question text lives only in the evals, which I must not open, so I
cannot answer them (see the end of the last answers file).


### Scenario 23: pages missing from a React storefront (JavaScript)

**Diagnosis.** The empty `<div id="root">` in view source means the
product template is client-side rendered: the text exists only after
scripts run. "Google renders JavaScript" is true but incomplete:
rendering is queued, so a client-rendered page is indexed later and
fails more often than the same page in the HTML. 31 of 96 indexed with
many "Crawled, currently not indexed" is the measured loss, and the
indexed share of this template is far below the rest of the site. I do
not demand a rewrite on suspicion; I have one measured loss, so I ask
for the smallest change that fixes it.

**What I check before the ticket** (a person with Search Console runs
the live tests; I read the output):
1. Raw HTML against rendered HTML for one URL per template (raw side by
   `web_fetch`; rendered side by URL Inspection "View crawled page").
2. Ten products in the live test: screenshot, blocked resources,
   console errors.
3. The traps: a client-side "not found" returning 200 (soft 404); `#`
   fragment routes; product links built with `onclick`; content that
   needs state; API or script paths blocked in robots.txt; a `noindex`
   or canonical in the shell that scripts change.

**Fix (ticket in the `seo-change-set` for the web-developer).** Product,
category and article templates move to server-side or static rendering;
CSR stays for logged-in screens and widgets. Acceptance tests the
developer can run: the raw HTML (`curl`) contains the product name,
description, price, one canonical, and all 96 product links as
`<a href>`; the URL Inspection live test shows the same; the sitemap
lists only 200, canonical, indexable URLs. Dynamic rendering is only a
time-boxed bridge with a dated end, because Google calls it a
workaround; the copy must be equivalent or it is cloaking. Other
crawlers, including AI ones, may not run scripts at all.

**After release.** Re-run the diff and the live test, watch the
template's indexed share and the "Crawled" count for 4 weeks. I promise
no traffic figure and no indexing date. The change is a live-site edit,
so it is prepared for the client's release, not done by me.

Read: agent.md; seo-specialist/SKILL.md; playbooks/javascript-
rendering-diagnostics.md; frameworks/crawl-render-index.md; tools.md.

### Scenario 24: two organisation names in the markup (entity graph)

**Response to the partner.** I cannot deliver "the AI schema so ChatGPT
recommends us". Google says its AI features need no special markup, text
file or `llms.txt`, and nobody controls a citation. What I can sell is
consistency: one set of facts, read the same on every page, which
removes ambiguity about who Tharwa is. I promise the work, the check
and a re-test date, never a mention.

**The fault.** Two `Organization` blocks (theme and SEO plugin) with
different names, one a former brand name: a conflict that would reach an
answer. Articles with no author node lose attribution.

**Specification (one `@graph` per page, JSON-LD):**
- One `Organization`, `@id` `https://tharwaadvisory.example/#org`:
  `name`, Arabic `alternateName`, `legalName`, `url`, `logo`, `sameAs`
  (official profiles the client controls only), address, `+971` phone;
  each value matching the Business Profile and footer character for
  character. The former brand name is not in `name`; it goes in
  `alternateName` only if the client confirms it is still used.
- `WebSite` (`#website`); each `WebPage` `isPartOf` it, with
  `inLanguage`; `BreadcrumbList`.
- `Person` `@id` `#hessa` as author of the tax articles; `Article`
  with `author` `#hessa`, `publisher` `#org`, `datePublished` and
  `dateModified` with `+04:00`, matching the visible "Last reviewed"
  line and changed only for a real edit.
- One `Service` node per service. Arabic pages carry the same nodes
  with Arabic text, not a translation.
- No invented credentials: a tax adviser's title goes in only after
  Hessa and the compliance pack allow it on the page.

**Fix the cause.** Switch off one plugin's organisation output so one
source remains; map each property to a CMS field.

**Acceptance.** Five URLs per template, one Arabic, pass the Rich
Results Test; a crawl extraction shows a small stable `@id` set on all
pages that should carry it; monthly diff, because drift after a theme
update is the usual failure. Ticket to the web-developer; live edit
released by the client.

Read: agent.md; frameworks/structured-data-entity-graph.md;
frameworks/structured-data.md; frameworks/geo-aeo-strategy.md.

### Scenario 25: a manual action and a hacked folder (penalty)

**Answer to the owner: no, not "disavow everything and resubmit".**
Disavowing everything without trying removal can get the request
rejected, and a request made before the fix is finished can lengthen
the next review. Four things look alike in a traffic chart (manual
action, hack, update, spam attack). Here two are confirmed, so I open
both reports and check the date of the fall against the dashboard: a
spam update completed on 9 December, so I note whether the 55 per cent
fall predates it.

**Order of work: hack first.** A hack often feeds the manual action.
1. Confirm in Security issues; view the 2,300 sample URLs with URL
   Inspection or `curl` with a Google user agent and referrer (hackers
   serve Googlebot only). Do not open them in a normal browser.
2. The web-developer and host contain it: restore a clean backup from
   before the first infection date, update the CMS, themes and plugins,
   rotate every password and key, remove unknown users and files.
3. Injected URLs return 404 or 410, are not blocked in robots.txt (so
   Google sees them gone), and leave the sitemap.
4. Request review in Security issues when all is fixed.
5. Add file-change alerts, login limits, and a weekly look at both
   reports.

**Links.** Find the cause on the whole site, not the examples. Download
links from Search Console (a sample only) and a tool export; ask whether
Daleel or a past agency bought links. Ask owners to remove; disavow only
what cannot be removed, as `domain:` lines with dated notes. Keep a
sheet of every action with counts.

**Reconsideration.** I prepare the text for the client to submit once:
the exact problem, the steps taken, the outcome, with evidence. Plain,
factual, no blame of a past agency by name, and no hiding of what was
found. One submission, no resubmitting before a decision. Reviews take
days to weeks, links longer.

**Expectation.** Recovery is gradual; I give a range with conditions and
no date. I tell the performance-lead and, because customer data may be
involved, take the incident to the compliance pack before any client
message.

Read: agent.md; playbooks/penalty-security-recovery.md;
frameworks/link-quality-spam.md; playbooks/traffic-drop-diagnosis.md;
frameworks/google-updates-december-2026.md.

### Scenario 26: "get us into ChatGPT" (GEO and AEO)

**Position for Faisal: do not buy it.** Reasons:
1. "Guaranteed AI citations": no one controls a citation; any vendor
   guarantee is false, and I will not repeat one.
2. `llms.txt`, chunking into tiny pieces and "AI schema": Google says its
   AI features need no special markup, file or `llms.txt`, and many
   near-empty pages risk the scaled-content policy. An `llms.txt` is
   harmless but unproven; it is not worth AED 8,000 a month.
3. Any "visibility score" is a relative index inside the vendor's own
   method.
4. If the "package" includes planted mentions or hidden text for bots,
   it breaks the spam policies and could harm Sahaab's Google standing.
Whether to buy is Faisal's call; this is my advice with the reasons. I
cannot price the agency's alternative: that is not in my pack, and the
price is on the client's screen, not mine.

**What we do instead (method, in order):**
1. Eligibility: pages indexed and snippet-eligible; search crawlers
   allowed; the training-crawler choice is Faisal's, signed.
2. A prompt set of 30 to 50 buyer prompts, English and Arabic apart, tied
   to real queries; first a 10-intent pilot to see whether buyers get
   shortlists at all.
3. Baseline: each prompt weekly for 4 weeks from the UAE, logged out,
   recording brands named, sources cited, facts right or wrong, as
   ranges, by language. A person runs it; I write the set and the
   scoring sheet.
4. Diagnose each gap by cause: not retrievable, not chosen, absent from
   the cited sources, entity confusion, wrong fact.
5. Plan by cause: first-paragraph answers on 5 to 10 pages; a dated
   doctor byline; Arabic treatment pages if missing; claim the cited
   directories; one citable asset a quarter.
6. Re-test at 30 and 60 days; one class of change at a time.

**Clinic limits.** Dr Reem approves every claim; no outcome promises or
before-and-after claims (healthcare advertising rules, compliance pack).
We report AI visibility apart from organic clicks, with the accuracy
rate, and say what could not be measured.

Read: agent.md; frameworks/geo-aeo-strategy.md;
frameworks/zero-click-ai.md; ai-search/geo-decision-test.md;
ai-search/SKILL.md.

### Scenario 27: a guide that lost a third of its clicks (decay)

**Decision: no to the junior's proposal.** Changing the date to today's
without a real change is fake freshness; Google warns against it, and
800 words added for their own sake is a named failure mode. On a tax
page a wrong date is worse than an old one.

**What I do instead.**
1. Classify the fall from the data. Impressions held, position fell from
   5 to 8, and two newer competitor pages carry a deadline table: a
   ranking loss to better-matched pages. I read the live results page.
2. Correct time-sensitive facts first, against the authority's current
   page; Hessa (the client's expert) signs, because it is tax content.
3. Refresh method: add a deadline table and a "who must register"
   decision list; a visible "last reviewed" date and `dateModified` set
   only for this real change, same session; first paragraph answers the
   question with a next step; a new title for the current wording; three
   internal links from the VAT pages; check no sister page competes for
   the same query. Arabic version refreshed together.
4. Timing: factual corrections go now. If the December core update has
   started rolling out (announced 24 November, not released on 10
   December), the wider rework waits until it ends plus a week, per the
   dashboard, and not to claim an effect inside the window.
5. Measure at 4 to 8 weeks (6 here) against two similar guides left
   unchanged; with so few pages I report before and after with the
   change log and say it is not proof.

I promise no recovery figure, only a range written in the brief.

Read: agent.md; playbooks/content-refresh-decay.md;
frameworks/google-updates-december-2026.md;
frameworks/forecasting-testing.md.

### Scenario 28: a link package and a data idea (digital PR)

**What I will not do.** Promise 20 links; buy or trade links; accept
packages, guest-post bundles or "guaranteed placement"; request
exact-match anchors; call a paid placement earned. Paid or sponsored
placements are labelled and the link qualified. The product never buys
or trades links.

**What the number can honestly be.** Cold lists convert at a few per
cent. With about 45 well-matched targets, one study gives low single
digits of links, more through warm relationships. So I commit to the
work and the leading indicators, not to 20 links [judgment].

**Plan: one data study.** Arjun's 320 anonymised questionnaires clear
the usable-headline base of about 300 [judgment]; anything cut by
sub-group below that is a pulse check.
1. Is there a story? A new finding, an editor's audience, a named
   spokesperson (Hessa).
2. Check consent and anonymisation before use (data-protection file in
   compliance); anonymise case data; no named quote without written
   consent.
3. Pre-write what counts as interesting; keep the raw table; publish
   method, dates, question wording and limits.
4. Hessa checks every claim; tax content also goes to compliance; never
   imply a regulator approved the study.
5. Publish on Tharwa's site first: dated headline, figures as text,
   charts with alt text, downloadable table, author and method, and an
   Arabic summary written natively.
6. Media list of 30 to 60: business titles, chamber and association
   newsletters, podcasts, Arabic business pages; score each on the five
   link-quality questions and take 4 of 5. Individually written pitches,
   one exclusive, one follow-up after about a week.
7. Reclaim unlinked mentions and broken links.

**Release.** Outreach is sent to real people, so I prepare it and the
client releases it; I send nothing.

**Report at weeks 8 and 12:** coverage, referring domains won
(quality-checked), clicks and impressions to the study page, discovery
calls citing it, brand search and AI citations. No ranking promised.

Read: agent.md; playbooks/digital-pr-data-studies.md;
playbooks/link-building.md; frameworks/link-quality-spam.md.
