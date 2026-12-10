# Answers: seo-specialist (part 2)

### Scenario 29: who are our real rivals? (competitive gap)

**Principle.** Compete where we can win, not where a rival is biggest.
Khalid's three are business rivals; the search rivals are whoever fills
the results page.

**Rivals.** The results for "AC servicing Abu Dhabi" show two
directories, a marketplace and four local firms. I tag each by type. The
four local firms are the real search rivals (I check whether Khalid's
three are among them; if not, I tell him). The marketplace and
directories are not rivals I can meet: they leave the gap maths and go
in a "page type to match" note, and the directories become listing and
link targets. I run this per query cluster, English and Arabic apart.

**Data I use (public only).**
- Search Console for Daleel's own queries.
- The live results pages in both languages.
- Rival ranked-keyword and referring-domain exports, pulled by a person
  from the agency's or client's licence with the export date; I label
  the volumes as estimates and never quote a rival's traffic as fact.
- Public pages, sitemaps and Business Profile ratings, review counts and
  recency.
- `site_look` on a rival's website only if a signed research dossier or
  competitor watch names it; this early, I look at none. No crawler of
  my own: a person runs one from my spec.

**Method.** Content gap: a gap is a keyword where at least two of four
rivals rank in the top 20 and Daleel is outside the top 50 or has no
mapped page; I group by cluster and intent, add Arabic equivalents and
missing formats, and drop what Daleel cannot do with real expertise.
Link gap: domains linking to two or more rivals and not to Daleel,
filtered by the five link-quality questions, each with a reason to link.

**Deliver.** A gap sheet (cluster, language, intent, evidence URLs,
action, value, feasibility, effort, owner, review date) and a top ten
with reasons, to the `keyword-map` and `seo-change-set`; I state which of
value, feasibility and effort is a guess. Review at 90 days; no rank
promised. Comparative claims about rivals go through the compliance
pack first.

Read: agent.md; playbooks/competitive-gap-analysis.md; tools.md;
frameworks/link-quality-spam.md.

### Scenario 30: three branches and a Saudi plan (international, local)

**The branch pages.** A clone of the Jumeirah page with the area swapped
is a doorway page; I reject the copy. Each branch page must carry what
only that branch has: its doctors, address and directions, parking,
hours, local photos, services and prices offered there, language spoken,
booking link. Unique content should be at least half of the visible
text [judgment]. Dr Reem approves every medical claim before it reaches
a page; no outcome or before-and-after claims.

**Structure.** One domain. A location hub with one crawlable page per
real branch at a stable URL (`/locations/<area>/`), in Arabic and
English as native pairs, linked from the hub and footer. Each branch has
`LocalBusiness` markup with its own `@id`, `parentOrganization` pointing
at the organisation node, `geo` and hours matching its profile.

**Profiles.** One Business Profile per real staffed branch, owned by the
brand under a group with named managers; no keywords in the name; no
mass edit of names or addresses; holiday and Ramadan hours loaded in
advance. A master list (one owner on the client side) is the source for
profile, page, markup and citations. Reviews: one honest ask after the
visit, no gating, no incentives, replies in the reviewer's language.
Report per branch.

**The Saudi question.** Not yet. A country version exists only when
something real differs: currency and price, delivery, legal terms,
licence, phone, proof. I need Faisal's business reason first. If there
is one: finish the Arabic on the UAE site; research Saudi Arabic
separately by country; one `/sa/ar/` folder only when pages genuinely
differ, with hreflang `ar` and `en` region-free until then; local proof
from Saudi patients. Health advertising and licensing rules for Saudi
Arabia are not in my pack: I say so, I do not state the plan is
permitted, and I route it to the client's counsel and the
performance-lead.

Read: agent.md; playbooks/local-seo-multi-location.md;
playbooks/local-seo.md; frameworks/gcc-multi-country-seo.md;
playbooks/multilingual-seo.md.

### Scenario 31: the app and the web (multi-channel)

**What the SEO role owns.** The alignment, not the store craft:
1. The demand map: for each `keyword-map` cluster, where buyers search
   (web, YouTube, social search, app store, marketplace), in which
   language, with evidence. Rimal's Arabic Search Console queries differ
   from the store keywords: that gap is the first finding, and it goes
   to the app-marketing owner to test, not guess.
2. One vocabulary: a term sheet with the brand in both scripts, product
   names and the five to ten core phrases in each language; the store
   title, channel name and handles checked for drift. A native reader
   checks Arabic store keywords, because copying web copy into the
   wrong script field is a known failure.
3. The web-to-app bridge: a web page for each app feature using the
   store's words, a store badge or smart banner, a deep link tested
   with the app installed and not installed.
4. Feeding data both ways: Search Console and Arabic queries into the
   app keyword sheet; store search terms back into web content ideas.
5. One report line per surface, never adding impressions across
   surfaces; the SEO report shows only the web-to-store click.

**What I hand to app-marketing** (through the performance-lead): the
store listing and keywords, custom product pages and store tests,
in-app events, install attribution (iOS measurement, partners), review
prompts, retention.

**What I will not do.** Optimise or publish a store listing, promise a
store ranking, or count store impressions as SEO wins. The app is
assumed for this scenario; I would confirm it exists and is live before
planning around it.

Read: agent.md; frameworks/multi-channel-search-alignment.md;
frameworks/arabic-english-search-craft.md; app-marketing/SKILL.md.

### Scenario 32: what is SEO worth? (revenue attribution)

**Plan.** Four counts in four systems: search clicks (Search Console),
sessions and events (GA4), leads (form, call, WhatsApp), closed revenue
(CRM or sheet). Page views alone cannot show revenue; I say so.
1. Agree in writing what a qualified lead is (a company with at least
   AED 3 million turnover that booked a discovery call) and the stage
   names, before any reporting.
2. Events: form sent, call click, WhatsApp click, booking as GA4 key
   events, tested end to end. A WhatsApp click is an intent signal; the
   lead counts when a conversation starts and a person logs it.
3. No CRM source field: start a shared sheet with landing page, first
   referrer, UTMs, GA4 client and session IDs as hidden form fields
   (within consent rules), a "how did you find us" field for WhatsApp,
   a tagged link per source, and a separate secondary tracking number
   for calls. Organic leads = first or last non-direct visit was
   Organic Search, or the logged source; the model goes in a note.
4. Later, qualified and closed leads go back into GA4 (event import or
   Measurement Protocol); that touches live analytics, so a person
   releases it.
5. Dashboard spec: leads, qualified leads and revenue by month; non-brand
   clicks by language; landing pages with conversions; indexed pages.
   Brand and non-brand separate. Looker Studio is built by a person
   from my spec, or I give the same tables as a sheet.

**First estimate (fixture numbers; scenarios are assumptions).** 22 per
cent of qualified leads become clients at AED 30,000 a year, margin 52
per cent. One qualified lead: 0.22 x 30,000 = AED 6,600 first-year
revenue, AED 3,432 contribution. Base: 5 organic qualified leads a month
= about AED 33,000 revenue and AED 17,160 contribution per monthly
cohort. Low: 2 leads = 0.44 clients, about AED 6,864 contribution. I
show both with the leading indicators that would tell which is
happening, and report by enquiry-month cohort given the 30 to 60 day
cycle. The fixture holds no SEO cost, so I stop at contribution and do
not state payback. Margin is gross margin used as contribution, said so.
No uplift is promised.

Read: agent.md; playbooks/revenue-attribution-forecast.md;
frameworks/forecasting-testing.md; tools.md.

### Scenario 33: testing a title change on 30 pages (experiments)

**Judgement on the design: not a valid test.** Faults:
1. 30 pages is below the roughly 50 comparable pages needed to split
   control and variant; below 20 per arm the interval will span zero. It
   is a rollout with monitoring, and I say it is not proof.
2. Two changes at once (title pattern and "related guides" module): one
   class of change at a time, or I cannot say which did what.
3. Two weeks is too short: titles take days to weeks to be reprocessed;
   I want 4 weeks minimum, with the end date and decision rule written
   before launch.
4. No control group, no stated minimum effect.
5. Timing: a core update was announced on 24 November and not yet
   released on 10 December; no test during rollout, until it ends plus a
   week. The spam update is complete.
6. Google rewrites titles it finds poor, so I check the live titles in a
   sample before reading any result.

**Judgement on the claim.** "Clicks rose 9 per cent" proves nothing: no
forecast from a control, December seasonality, an update window, and a
rise with no separation of impressions from CTR. A 9 per cent move on
30 pages sits inside normal noise. I report: "up 9 per cent, cause not
established".

**What I propose.** Change the title pattern only; stagger it. Use the
other product pages as an unmatched comparison and say that it is weaker
than a matched split. Baseline saved before the change; change log
dated; judge at 4 to 8 weeks after the update ends, on non-brand clicks
and CTR at equal impressions, with impressions and position beside them.
Then the module as a second, separate step. The founder gets a
plain line: "encouraging, not proven; here is when we will know".

Read: agent.md; frameworks/seo-test-designs.md;
frameworks/forecasting-testing.md;
frameworks/google-updates-december-2026.md.

### Scenario 34: the redesign brief (cross-functional)

**This week.** Join at wireframe stage: fixing it in the brief costs
minutes, after launch a sprint. I annotate the wireframes and send the
top five tickets, not twenty, as testable tickets to the web-developer
through a `seo-change-set`:
1. 1.9 MB hero: compress and size it to a budget of about 200 KB, with
   non-hero images lazy-loaded. Field targets: LCP 2.5 s, INP 200 ms,
   CLS 0.1. Acceptance: the lab mobile LCP is at or under the budget
   agreed with Faisal.
2. Services in a tab loaded on click: each service becomes its own
   crawlable page with its own URL, linked in the HTML. Acceptance: the
   raw HTML (`curl`) contains the service links.
3. Language switch by script: real links to the equivalent page with
   reciprocal hreflang, no auto-redirect by browser language.
4. Staging blocked from indexing, and a day-0 check that the block is
   gone (the commonest launch disaster).
5. A URL map and one-hop 301s for every URL that changes, a saved
   baseline crawl and Search Console export, and space for Arabic text
   expansion and right-to-left layout.

**Handover.** Tickets with owner, priority and the reason (what breaks
or earns), an "SEO definition of done" the team adds to its checklist,
a build review against the change-set checklist on staging (crawl run by
a person from my spec), rollback criteria written before launch. Monitor
indexing, 404 and 5xx for 8 weeks. Dr Reem signs medical text before it
reaches the page.

**Timing and risk.** Five weeks from now is mid-January. I check the
dashboard: the December core update is announced and not released; if it
is still rolling out, I advise moving the launch, or shipping with a
saved baseline and saying attribution is lost; the client decides. A
known gap with a deadline is listed with its risk and a dated fix, never
hidden. If design refuses a crawlability fix, I escalate to the
performance-lead.

Read: agent.md; playbooks/cross-functional-alignment.md;
playbooks/migration-protection.md; frameworks/core-web-vitals.md.
