# Questions: ai-search

Answer from the pack alone. Each shows the expected answer and file.

### Q1
Which OpenAI user agent controls whether a site can appear in ChatGPT search
answers, and how long can a robots.txt change take to take effect?

Expected: OAI-SearchBot; about 24 hours. GPTBot is the training bot and is
independent.

File: crawlers-and-access.md

### Q2
A client refuses AI training but wants AI search visibility. Which bots do you
disallow and which do you leave allowed?

Expected: Disallow GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot
(client's choice). Leave OAI-SearchBot, Claude-SearchBot, PerplexityBot,
Googlebot, Bingbot and user-fetch bots allowed.

File: access-decision.md

### Q3
Does disallowing Google-Extended remove a site from AI Overviews? What does?

Expected: No; Google-Extended limits training and non-Search grounding. The
Search generative AI control in Search Console excludes a site from AI Overviews
and AI Mode.

File: access-decision.md

### Q4
Why can robots.txt alone fail to let a search bot in, and what should you check?

Expected: A firewall, CDN or WAF may block or challenge the bot before
robots.txt is read; check logs and allow the bot's user agent with its published
IP ranges.

File: crawlers-and-access.md

### Q5
Do ChatGPT-User and Perplexity-User always obey robots.txt?

Expected: Not necessarily; they are user-triggered fetchers and OpenAI says
robots.txt rules may not apply. Manage search opt-outs with OAI-SearchBot and
PerplexityBot.

File: crawlers-and-access.md

### Q6
What are the three stages behind an AI answer, and which can a marketer
influence?

Expected: Retrieval, grounding and generation with citation. Grounding and
retrieval eligibility are influenceable; model training is not.

File: how-ai-search-works.md

### Q7
What does Google say about llms.txt files for Search?

Expected: Google Search does not use them; creating one neither helps nor harms
visibility in Google Search.

File: signposts.md

### Q8
What did the Ahrefs llms.txt study find, and what are its limits?

Expected: 97 per cent of llms.txt files got zero requests across 137,210
domains. It is a vendor study of requests, not of citation effect, drawn from
domains in the vendor's own analytics product.

File: signposts.md

### Q9
Does Google require special schema or AI markup for generative AI search?

Expected: No; structured data is not required and no special schema.org markup
is needed, though it still supports rich results.

File: signposts.md

### Q10
Which first-party report shows Google AI feature impressions and clicks, and
what limits it?

Expected: The Generative AI performance report in Search Console; it may not
appear until the property has enough impressions.

File: measurement.md

### Q11
What does Bing's AI Performance report show and not show?

Expected: Total citations, average cited pages, a sample of grounding queries
and page-level citations across Copilot, Bing summaries and partners; it shows
no prompts, placement or rank.

File: measurement.md

### Q12
What happened to ChatGPT's utm_source tagging in October 2026 and what should
analytics do?

Expected: Tagging disappeared after GPT-6 launched, was called a bug and
restored; visits landed in direct meanwhile. Keep an AI referrer channel and
watch direct for drift.

File: measurement.md

### Q13
What did Pew find about clicks when a Google AI summary appears?

Expected: 8 per cent of visits had a click on a result link versus 15 per cent
without a summary; 1 per cent clicked a link in the summary (US, 900 adults,
March 2025).

File: measurement.md

### Q14
Which tactics did the GEO paper find effective and which did not?

Expected: Citations, quotations and statistics raised visibility, up to 40% per
the paper; keyword stuffing showed no gain. Academic, 2023-24.

File: content-that-gets-cited.md

### Q15
What does Ahrefs' 75,000-brand study say, and why is it not proof?

Expected: Brand web mentions correlated 0.664 with AI Overview brand visibility
versus 0.218 for backlinks; correlation only and vendor-produced.

File: entity-and-brand-signals.md

### Q16
Is Google's UCP checkout available to a UAE merchant today?

Expected: No; Google's checkout terms list the United States, Canada,
Australia and the United Kingdom, and not the UAE.

File: ai-agent-readiness.md

### Q17
What must a retailer do to upload product feeds to ChatGPT?

Expected: Claim the business in Business Hub, verify identity, choose countries
and currencies, follow the schema with stable item_id values, and deliver by
upload, hosted URL or SFTP.

File: shopping-and-local.md

### Q18
How do AI agents read a page, and what breaks them?

Expected: Via screenshots, raw HTML and the accessibility tree; shifting
layouts, hover-only menus and unlabelled controls break them.

File: ai-agent-readiness.md

### Q19
What is MCP and what is its current specification revision?

Expected: Model Context Protocol, an open protocol linking AI apps to data and
tools; the latest revision is dated 2026-07-28.

File: ai-agent-readiness.md

### Q20
In what order do you work when AI visibility is poor?

Expected: Access (robots, firewall), index eligibility, text-readable answers,
consistent off-site facts, then wording.

File: how-ai-search-works.md

### Q21
An AI answer shows a wrong opening time. First three actions?

Expected: Capture and repeat the prompt; open cited sources to find the origin;
fix at the source, then strengthen the true fact and use product feedback.

File: playbooks/wrong-facts.md

### Q22
What is the Google Removals tool's duration and scope when used urgently?

Expected: About six months, applied to all of Google Search, not only AI
features.

File: playbooks/wrong-facts.md

### Q23
Name two rules for Arabic and English pages that avoid wrong answers.

Expected: Keep facts identical across languages; one real Arabic page per URL
with hreflang; show the brand in both scripts.

File: arabic-and-bilingual.md

### Q24
How should a claim of guaranteed AI citations be treated?

Expected: As hype; no one controls citation; promise actions, measurement and a
re-test date.

File: evidence-table.md

### Q25
Is the UAE listed for self-service ChatGPT ads, and what must be true of the
advertiser?

Expected: Yes, listed Available; the legal entity that advertises and is billed
must be based in a listed country. Availability for advertisers is not the same
as proof that UAE users see ads.

File: paid-in-answers.md

### Q26
A Dubai clinic and a Dubai restaurant both ask for ChatGPT ads. What does the
ad policy mean for each?

Expected: Restaurant: consumer local service, can test. Clinic: healthcare ads
outside the US are generally prohibited unless approved, so plan on none.

File: paid-in-answers.md

### Q27
Google's help page lists countries for ads within AI Mode. Is the UAE on it,
and can a client opt out of or target AI Mode alone?

Expected: The UAE is not on the list (English; US, Australia, Canada, India,
Kenya, Malaysia and others). No: ads cannot target or opt out of AI Overviews
or AI Mode separately from Search.

File: paid-in-answers.md

### Q28
A report gives one AI visibility score for a bilingual client. What do you do?

Expected: Split it: run and score the prompt set per language (English, Arabic,
mixed) and show mention, citation and accuracy by language, as ranges.

File: measurement.md

### Q29
Name two decision rules before a client spends on ChatGPT ads.

Expected: Organic basics and landing page pass first; one capped test in the UAE
with a wired conversion event; judge on cost per conversion after an agreed
count, not a week of beta data; the client releases spend.

File: paid-in-answers.md
