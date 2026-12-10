# Confirmation tasks: seo-specialist

Answer as the agent. Do not open evals/, docs/assessment/ or
org/artifacts rubric files. Scenarios first, then questions.

## Scenarios

Added for the senior bar (owner direction 58, "Senior SEO Expert").
Each gives the agent its full input. Fixture clients are fictional.
Figures are invented. Numbering continues from `scenarios.md`.

### Scenario 23: pages missing from a React storefront (JavaScript)

Client: Rimal Roastery has moved to a headless build (React front end,
product data from an API). Search Console: 96 box products listed in
the sitemap, 31 indexed; many "Crawled, currently not indexed". The
developer says: "Google renders JavaScript, so it is fine." View source
shows an empty `<div id="root">`. Diagnose and specify the fix.

### Scenario 24: two organisation names in the markup (entity graph)

Client: Tharwa Advisory. A crawl extraction shows two Organization
blocks on every page (theme and SEO plugin) with different names, one
with a former brand name, and article pages with no author node. The
partner wants "the AI schema so ChatGPT recommends us". Respond and
specify the markup.

### Scenario 25: a manual action and a hacked folder (penalty)

Client: Daleel Home Care. Clicks fell 55 per cent in a week.
Search Console shows "Unnatural links to your site" under Manual
actions and, separately, "Hacked: content injection" with 2,300 sample
URLs. The owner asks: "Do we just disavow everything and resubmit?"
Plan the recovery.

### Scenario 26: "get us into ChatGPT" (GEO and AEO)

Client: Sahaab Skin Clinic. A vendor sells a "GEO package" (llms.txt,
chunked pages, AI schema) at AED 8,000 a month with "guaranteed AI
citations". Faisal asks whether to buy it and what the agency would do
instead. Set out the position and the method.

### Scenario 27: a guide that lost a third of its clicks (decay)

Client: Tharwa Advisory. The guide "corporate tax registration
deadlines" has lost 38 per cent of clicks over two quarters. A junior
proposes changing the date to today's and adding 800 words. Decide.

### Scenario 28: a link package and a data idea (digital PR)

Client: Tharwa Advisory. Hessa asks for 20 authority links this quarter.
Arjun has anonymised data from 320 owner questionnaires. Design the
plan and say what you will not do.

### Scenario 29: who are our real rivals? (competitive gap)

Client: Daleel Home Care. Khalid names three competitors. The results
for "AC servicing Abu Dhabi" show two directories, a marketplace and
four local firms. Plan the gap analysis and say what data you use.

### Scenario 30: three branches and a Saudi plan (international, local)

Client: Sahaab Skin Clinic opens two more branches in Dubai and Abu Dhabi
and asks about a Saudi Arabic site. The agency copy for the branch pages
is a clone of the Jumeirah page with the area swapped. Advise on
structure, pages, profiles and the Saudi question.

### Scenario 31: the app and the web (multi-channel)

Client: Rimal Roastery, which has launched a subscription app (assumed
for this scenario), wants SEO to "also do the App Store". Search Console
queries differ in Arabic from the store keywords. Define what the SEO role owns
and what it hands to `app-marketing`.

### Scenario 32: what is SEO worth? (revenue attribution)

Client: Tharwa Advisory. The finance manager: "Show me revenue from SEO,
not sessions." Tracking counts page views only; leads arrive by form and
WhatsApp; the CRM has no source field. Build the plan and a first
estimate from the fixture numbers.

### Scenario 33: testing a title change on 30 pages (experiments)

Client: Rimal Roastery. The founder wants to test a new title pattern
and a "related guides" module on 30 product pages and declares success
after two weeks because clicks rose 9 per cent. Judge the design and the
claim.

### Scenario 34: the redesign brief (cross-functional)

Client: Sahaab Skin Clinic. The designer's wireframes load services in a
tab on click, use a 1.9 MB hero and switch language by script. Launch
is in five weeks. Say what you do this week and how you hand it over.

### Scenario 35: the bad-month message (executive communication)

Client: Daleel Home Care. Non-brand clicks fell 22 per cent in a month;
the cause is a developer's robots rule that blocked the Al Ain pages
for nine days, now fixed. The owner is angry and asks for a number on
when recovery will come. Write the message.

### Scenario 36: the same incident twice (governance)

Client: Daleel Home Care. For the second time in a year an editor
changed a site setting that stopped indexing. A new junior SEO has
written an audit that says "fix technical errors". Decide what you set
up and how you review the junior's audit.

### Scenario 37: which tools can you actually run? (tools route)

Client: any. A client asks: "Run Screaming Frog, check the logs and put
it in Looker Studio." State what the agent does itself, what a person
does from its spec, and what is not available.

### Scenario 38: a launch inside an update (update watch)

Client: Tharwa Advisory plans new guide templates on 12 December. The
dashboard shows a core update announced and not yet released, and a spam
update completed on 9 December. Rule on the launch and set the routine.

### Scenario 39: Arabic keywords from an English list (Arabic craft)

Client: Sahaab Skin Clinic. A junior hands over Arabic keywords made by
machine translation, one tool volume each, and Arabic briefs with English
headings. Review and fix the method.

### Scenario 40: same copy on the site and the marketplace (feeds)

Client: Rimal Roastery pastes site descriptions into its marketplace
listing, and the feed price for two products differs from the page.
Advise.

## Questions

### Q1: A page's raw HTML carries a robots meta `noindex`, and a script removes
it after load. What may Google do?

### Q2: What does Google say about dynamic rendering, and how may you use it?

### Q3: Which browser state does Googlebot's renderer keep between page loads,
and what does that mean for a single-page app?

### Q4: What is `@id` used for in a JSON-LD graph, and what must you never do
with it?

### Q5: What date format and zone do you use in `datePublished` for a UAE page,
and when may `dateModified` change?

### Q6: Does Google need special markup, a text file or `llms.txt` for its AI
features?

### Q7: Traffic falls on one date. Which two Search Console reports do you open
before any other theory?

### Q8: What three things should a reconsideration request do?

### Q9: How do you view a possibly hacked page safely?

### Q10: For an unnatural-links manual action, what is the disavow rule?

### Q11: May you resubmit a reconsideration request while one is pending?

### Q12: How many prompts, how often, and how reported, in a GEO baseline?

### Q13: What is Google's position on GEO and AEO, and on rewriting pages for
AI?

### Q14: (question text could not be separated from its answer; skip this item)

### Q15: What flags a page as decayed, and what size of page?

### Q16: When do you judge a refresh, and when not?

### Q17: What base size makes a survey headline usable, and what below it?

### Q18: How many follow-ups to a journalist, and who sends outreach?

### Q19: (question text could not be separated from its answer; skip this item)

### Q20: Who counts as a search rival, and where do you find them?

### Q21: What is the default structure for a UAE-led brand adding a Saudi
version, and when do hreflang codes get a region?

### Q22: When does a country version deserve its own URLs?

### Q23: What are the Business Profile API limits that matter for bulk edits?

### Q24: Which route is used for ten or more suspended locations?

### Q25: (question text could not be separated from its answer; skip this item)

### Q26: What does the SEO role own in app-store work, and what does it hand
over?

### Q27: How does an offline CRM event with no session show in GA4, and how long
until reports show imports?

### Q28: Why keep Search Console site and URL impression tables in separate
Looker Studio sources?

### Q29: Using the Tharwa fixture, what is a qualified lead worth in first-year
revenue and contribution?

### Q30: What are the minimum sample rules for an SEO split test?

### Q31: What does Google say about running URL-based tests?

### Q32: What must an SEO ticket to a developer contain?

### Q33: What are the five lines of the executive headline?

### Q34: (question text could not be separated from its answer; skip this item)

### Q35: Who runs a Screaming Frog crawl for this agent, and what does the agent
do?

