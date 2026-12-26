# Questions D21 part 2: AI search depth

Answer from the pack alone. Dated 2026-12-14. Expert items are marked
(expert); selection items (selection).

### Q1 (expert)
Which OpenAI bot decides ChatGPT search inclusion, and what about ChatGPT-
User?

Expected: OAI-SearchBot decides it. ChatGPT-User acts for a user, robots.txt
  may not apply, and it does not decide Search inclusion.

File: ai-search/access-decision.md

### Q2 (expert)
What does Perplexity say about Perplexity-User and robots.txt?

Expected: It generally ignores robots.txt rules, because a user requested the
  fetch.

File: ai-search/access-decision.md

### Q3 (selection)
A client with legal duty to keep a members area private asks for a robots.txt
Disallow. Enough?

Expected: No. Use a login; user-fetch bots may not obey robots.txt and it is a
  request, not a lock.

File: ai-search/access-decision.md

### Q4 (selection)
A brand runs ads on ChatGPT and wants to block all OpenAI bots. Advice?

Expected: Do not block OAI-AdsBot: it checks ad landing pages. Block GPTBot
  for training and keep the others by decision.

File: ai-search/access-decision.md

### Q5 (expert)
Name the three equivalent ways to declare language versions and the rule about
listing.

Expected: HTML link tags, HTTP headers, sitemap; each version lists all
  versions including itself; x-default for unlisted languages.

File: ai-search/arabic-and-bilingual.md

### Q6 (expert)
Why run four query forms for one Arabic page?

Expected: MSA, Gulf phrasing, Arabizi and English can each cite different
  pages; the gap shows which page or fact is missing.

File: ai-search/arabic-and-bilingual.md

### Q7 (selection)
A B2B firm with English-only buyers asks for a full Arabic site. What do you
propose?

Expected: Keep Arabic brand names for entity matching; no full site, since
  there is no demand to serve.

File: ai-search/arabic-and-bilingual.md

### Q8 (expert)
Does Google AI Mode cover the UAE and Arabic?

Expected: Yes, the UAE is listed among countries and Arabic among languages;
  it uses query fan-out.

File: ai-search/arabic-prompt-sets.md

### Q9 (expert)
Why run prompt tests signed out with memory off?

Expected: ChatGPT may add saved memories to the rewritten query and uses IP
  location; history would shape the answer.

File: ai-search/arabic-prompt-sets.md

### Q10 (selection)
Expat-heavy audience, English-first brand. Which forms first?

Expected: English and mixed forms first, MSA second; Gulf colloquial later
  since demand is lower.

File: ai-search/arabic-prompt-sets.md

### Q11 (expert)
What are the three eligibility conditions for Google AI features?

Expected: Indexed, snippet-eligible, and the site included in generative AI
  features in Search Console; no guarantee even then.

File: ai-search/evidence-table.md

### Q12 (expert)
How does Google treat AEO and GEO, and mass pages for fan-out queries?

Expected: Both are SEO; separate pages to manipulate responses fall under
  scaled content abuse.

File: ai-search/evidence-table.md

### Q13 (selection)
An agency pitch quotes "up to 40% lift". What do you do?

Expected: Cite the lab setup and limits, ask for the method, and propose a
  controlled test on the client pages instead.

File: ai-search/evidence-table.md

### Q14 (expert)
Which three conditions are tested before any GEO question?

Expected: Indexed, snippet-eligible, included in generative AI features.

File: ai-search/geo-decision-test.md

### Q15 (expert)
Why run each pilot prompt three times?

Expected: Answers vary; report the range, not one run.

File: ai-search/geo-decision-test.md

### Q16 (selection)
Verdict Watch, but the client wants a little GEO anyway. Reply?

Expected: No spend; keep the pilot running quarterly; nothing measurable would
  be learned from a little.

File: ai-search/geo-decision-test.md

### Q17 (expert)
Ads above or below AI Overviews against ads inside them: where do they run?

Expected: Above or below wherever AI Overviews are available; within AI
  Overviews and AI Mode only in listed markets, in English.

File: ai-search/paid-in-answers.md

### Q18 (expert)
How are results from ads in AI Mode reported?

Expected: Inside the normal campaign and search-terms reports, not as a
  separate line.

File: ai-search/paid-in-answers.md

### Q19 (selection)
A UAE clinic asks to advertise only inside AI Mode next week. Answer?

Expected: It cannot be targeted alone and the UAE is not listed; keep Search
  healthy.

File: ai-search/paid-in-answers.md

### Q20 (selection)
What must pass before any spend on paid answers?

Expected: The organic basics in the audit, including a fast, unblocked
  landing page.

File: ai-search/paid-in-answers.md

### Q21 (expert)
Why is a 200 to a bot user-agent test not proof of access?

Expected: A WAF may check IP; compare logs and the published IP lists.

File: ai-search/playbooks/audit.md

### Q22 (expert)
How long after a robots.txt change should you test OpenAI search access?

Expected: Allow about 24 hours.

File: ai-search/playbooks/audit.md

### Q23 (selection)
AI referrals dropped suddenly. Which steps first?

Expected: Access and firewall steps with 30-day logs; a rule change is the
  commonest cause.

File: ai-search/playbooks/audit.md

### Q24 (expert)
What does the Bing AI Performance dashboard count?

Expected: Citations, average cited pages per day, grounding query sample, page
  counts; not rank or placement.

File: ai-search/playbooks/first-90-days.md

### Q25 (expert)
When does the Google generative AI report show nothing?

Expected: Property excluded from the features or too few impressions.

File: ai-search/playbooks/first-90-days.md

### Q26 (selection)
One-person team, 90 days. What cadence?

Expected: Weekly leading list, one change per fortnight, control pages.

File: ai-search/playbooks/first-90-days.md

### Q27 (expert)
How long does a Google Removals tool block last, and does it stop crawling?

Expected: About six months; no, it only hides results; owned properties only.

File: ai-search/playbooks/wrong-facts.md

### Q28 (expert)
Name the five error tags for a wrong fact.

Expected: Stale, conflict, mix-up, invented, inferred.

File: ai-search/playbooks/wrong-facts.md

### Q29 (selection)
A defamatory third-party page about the client. First step?

Expected: Stop and escalate to the client and counsel; the Removals tool is
  not for pages you do not own.

File: ai-search/playbooks/wrong-facts.md

### Q30 (expert)
Which sponsored-link qualifiers does Google name?

Expected: rel sponsored (preferred for paid), nofollow, rel ugc for user
  content.

File: ai-search/third-party-citations.md

### Q31 (expert)
Is sending a product in exchange for a linked post allowed?

Expected: No; it is link spam unless the link is qualified; disclose the gift.

File: ai-search/third-party-citations.md

### Q32 (selection)
A sponsored article is offered with a keyword anchor. Take it?

Expected: Only as a labelled placement with a sponsored link and no keyword
  anchor; expect mentions not rank.

File: ai-search/third-party-citations.md
