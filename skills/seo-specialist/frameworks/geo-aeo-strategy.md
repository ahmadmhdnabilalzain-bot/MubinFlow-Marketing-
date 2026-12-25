# Framework: GEO strategy and method

Verified: 2026-12-16.

Map: for the fact sheet and re-run, read from "The fact sheet and the
re-run"; for the position and method, read from the top.

Use when: a client asks to "rank in ChatGPT", "get named by assistants"
or "do GEO"; when planning the assistant share of a search roadmap; when
a report must say how visible the brand is in assistants' answers.
This file is the GEO strand: being cited by generative assistants such
as ChatGPT, Gemini, Perplexity, Copilot and Claude. The other strands
have their own files: AEO, the direct answer
([AEO](answer-engine-optimisation.md)); AIO, Google's own generated
answers, AI Overviews and AI Mode ([AIO](ai-overviews-ai-mode.md));
SXO, the page after the click ([SXO](search-experience-sxo.md)); SEO,
ranking, in the rest of this pack. What is measured where is in
[zero-click](zero-click-ai.md). Where a method here names Google's
features, the AIO file holds the detail. The SEO
specialist owns the strategy, the diagnosis and the plan; the shared
[ai-search](../../ai-search/SKILL.md) pack holds the detail it uses
(products, crawlers, signposts, citation craft, measurement, wrong
facts). Read its `how-ai-search-works.md` once per client. This file adds the
SEO method that sits above it.

## The position a senior takes

- Google says its AI features rest on core ranking and quality
  systems, need no special markup for Google, and that its own advice
  for them is foundational SEO, not "AEO or GEO hacks". [S12203][S46130]
  Our rule still makes `llms.txt` and `llms-full.txt` for every site
  (4tc), for the assistants that read them. So: GEO is SEO foundations
  plus three extras that the search service owns: entity clarity,
  citable content, and third-party sources. Sell no secret tactic.
- Nobody controls a citation. Promise the work, the measurement and a
  re-test date, never a mention or a rank. [S12203]
- The wins that already pay: crawlable and indexed pages, a clear
  answer near the top of a page, accurate dated facts, a named expert,
  consistent brand facts across the web, and being cited by the sites
  the engines already trust for the category. Each is also good SEO.

## Method (in order)

1. **Eligibility.** For each target engine, confirm the basics: pages
   indexed and snippet-eligible for Google [S12203]; search crawlers
   allowed for the other products and the training-crawler choice
   signed by the client (`access-decision.md` in ai-search).
   Done when each engine has a yes or a named blocker. Fix blockers first:
   nothing else works without them.
2. **Prompt set.** Build 30 to 50 prompts the client's buyers would
   type, in English and Arabic separately: category questions,
   "best X in Dubai", comparisons, price and "near me", brand
   questions, and the questions on the `keyword-map` that already bring
   clicks. [judgment] Tag each by funnel stage and intent. Method and
   log format: `measurement.md` in ai-search.
3. **Baseline.** Run each prompt weekly for 4 weeks from a UAE
   location, logged out where possible; record brands named, sources
   cited, facts right or wrong. Done when you have mention rate,
   citation rate and accuracy per language, as ranges. Answers vary run
   to run, so one run proves nothing. [judgment]
4. **Diagnose each gap by cause**, using this tree on every prompt where
   the client is absent or wrong:
   - Not retrievable: page not indexed, blocked, thin, or needs
     scripts to show text ([crawl](crawl-render-index.md),
     [JavaScript](../playbooks/javascript-rendering-diagnostics.md)).
   - Retrievable but not chosen: a competitor's page answers the
     question more directly, is fresher, or carries first-hand
     evidence (`content-that-gets-cited.md` in ai-search).
   - Absent from the sources the engine leans on: the cited domains for
     the category are other sites (media, directories, forums, review
     and video sites); list the top 20 cited domains
     (`third-party-citations.md` in ai-search).
   - Entity confusion: the brand is mixed with another, or facts differ
     by source (`entity-and-brand-signals.md` in ai-search,
     [entity graph](structured-data-entity-graph.md)).
   - Wrong fact stated: go to `playbooks/wrong-facts.md` in
     ai-search; a healthcare or tax error also goes to the client's expert and
     the [compliance](../../compliance/SKILL.md) pack.
   Done when every gap prompt has one primary cause.
5. **Plan by cause, ranked by expected qualified outcome over effort**
   (principle 4 in the router). Typical plan items: fix indexing;
   rewrite the top of 5 to 10 pages so the first paragraph answers the
   question with a dated fact and a next step; add the missing
   page type (price list, comparison, "how it works"); add expert
   byline and review date ([trust](clusters-eeat.md)); one citable asset
   per quarter ([digital PR](../playbooks/digital-pr-data-studies.md));
   complete the Business Profile and claim the review sites that the
   prompt set shows cited.
6. **Re-test at 30 and 60 days** with the same prompts; change one class
   of thing at a time so a change can be tied to a result.
   [judgment] Keep a log of changes and runs.
7. **Report** AI visibility apart from organic clicks, by language: Search
   Console counts clicks and impressions from AI features inside the web
   performance totals [S93], and since 31 August 2026 also shows them in the
   Generative AI performance report [S14061]; Bing's AI Performance report shows
   citations and sampled grounding queries [S14062]; the prompt log shows
   mention, citation and accuracy. State what could not be measured. Method:
   `measurement.md` in ai-search.

## The fact sheet and the re-run

Use when a client wants assistants to quote the right hours, fees,
prices, warranty or service area.

1. List the facts a reader may quote, one row each: opening hours,
   holiday hours, address and area served, phone and WhatsApp number,
   price or "from" price, delivery fee and times, return and refund
   period, warranty terms, payment methods, licences shown, languages
   served. Done when each row names the page that holds it, the owner
   at the client who confirms it, and the date it was last confirmed.
2. Put each fact in plain text on one page the site treats as the
   source, with the same wording on profiles, listings and feeds.
   Facts that change (hours, fees) carry the date; do not re-date a
   page without a change [judgment]. Warranty and price wording is a
   claim: the client approves it first.
3. Fix order and the product feedback steps are in the ai-search
   wrong-facts playbook; this section adds the measure.
4. Baseline: a fixed set of 30 to 50 prompts, English and Arabic
   scored separately, each run 3 times, from a UAE location, logged
   out; record per fact whether the answer is right, wrong or absent.
5. Re-run on the same prompts at 4 weeks and 8 weeks. Answers vary
   from run to run, so report the share right as a range with the
   number of runs behind it, not a single figure
   ([intervals](../../measurement/intervals.md),
   [small samples](../../measurement/small-sample-decisions.md)).
   A change smaller than the range is not a result. Write what could
   not be measured (regions, paid tiers, personalised answers).
6. Change one class of thing between runs and date it.

## Answer formats and other surfaces

Featured snippets, people-also-ask, FAQ blocks and voice are the AEO
strand: read [AEO](answer-engine-optimisation.md). Google's own generated
answers are the AIO strand: [AIO](ai-overviews-ai-mode.md). What stays
here, because assistants draw on them:

- Local: answers come from the Business Profile, reviews and map data
  ([local SEO](../playbooks/local-seo.md)); keep hours, services and
  languages current.
- Shopping: product feeds and merchant data feed the answer surfaces
  (`shopping-and-local.md` in ai-search).
- YouTube and forum content is often cited ([other engines](other-engines.md));
  decide with the client whether video and community presence is worth building.

## Decisions a senior makes

- Rewrite pages "for AI"? No. Google says no rewrite is needed; make
  pages clearer for people. [S12203] The 2023-24 research on adding
  sourced statistics and quotations is one lab setup; treat as a test,
  not a rule (`evidence-table.md` in ai-search).
- `llms.txt` and `llms-full.txt`, dated and curated, and content chunked
  into self-contained passages with the schema the owner list names
  (4tc items 4 to 6, 23, 46 to 60) are part of every site. Google
  needs none of them [S12203]; do not sell them as a Google tactic.
- Block training crawlers? A business choice, signed by the client;
  blocking them does not remove a site from Google Search. See the
  access decision file.
- Informational head terms: expect fewer clicks, so value those
  clusters by assisted conversions and brand demand
  ([zero-click](zero-click-ai.md)), and read what Search Console shows
  for Google's own answers in the AIO file. Pew: 8 per cent of visits clicked a
  result with an AI summary against 15 per cent without [S44]; Ahrefs'
  February 2026 update: 58 per cent lower average click-through on 300,000
  keywords with an AI Overview, a vendor study [S91].
- Paid placement in answers is a performance-team matter
  (`paid-in-answers.md` in ai-search); rules in
  the compliance pack file `ads-in-ai-answers.md`.
- Fake mentions, planted reviews, hidden text for bots: refuse; it
  breaks the spam policies. [S17040]

## Arabic and the UAE

Run and report Arabic and English apart: the common case is an English
page cited while the Arabic page is thin (`arabic-and-bilingual.md` in
ai-search). Arabic prompts in Gulf dialect and in Modern Standard Arabic differ;
include both [judgment]. Cited domains in Arabic often differ from English ones.
Regulated claims in answers (health, tax, finance) follow the client's expert
and compliance, not what an answer already says.

## Tools and how this agent gets the result

- Running prompts in ChatGPT, Gemini, Perplexity, Copilot, Claude: the
  agent's `web_search` is not those products. The client's team runs
  the prompt set logged out from a UAE location, or a tracker the owner
  has approved does; the agent writes the set and the scoring sheet and
  reads the results. Nothing here shows true prompt volume.
- Bing Webmaster Tools AI Performance and Search Console AI counts: the
  person with access exports; the agent analyses. [S14062][S93]
- Server logs for AI bots: from the host or CDN, read with the
  [log playbook](../playbooks/log-file-analysis.md).


## Facts re-read 2026-12-14

- Google: AI features rest on core ranking; eligibility is indexed,
  snippet-eligible and included in generative AI features in Search
  Console; AEO and GEO are SEO; commodity content adds little;
  separate pages per fan-out variant risk scaled content abuse
  [S14056].
- Reports: Google's Generative AI performance report (clicks,
  impressions, CTR by page, device and country) and Bing's AI
  Performance (citations, grounding query sample) are the two first-party
  measures; neither is total AI traffic [S14061][S14062].
- Bots: OpenAI, Anthropic and Perplexity each split search, user and
  training bots; user-fetch bots may ignore robots.txt [S14050]
  [S14051][S14052].

## Advanced methods

1. Eligibility ladder before strategy: access, index, snippet,
   setting, then content; skip a rung and the next is wasted.
2. Share-of-answer table. For 30 prompts per language, record which
   brands are named and which sources are cited; compute appearance
   rate with the range from three runs.
3. Source gap map. List the domains cited for the category and mark
   where the client is absent; those are the targets for earned
   mentions.
4. Fact sheet as source of truth: one page of dated facts that every
   profile and directory repeats.
5. Fan-out coverage. Take each money page and list the sub-questions an
   AI answer might ask; fold answers into the page as sections, not new
   pages.
6. Quarterly re-run with the same prompt set, same settings, and a
   written log of any product change in between.

## Choosing

- Brief: "rank in ChatGPT". Allow OAI-SearchBot, fix facts and mentions
  and run the prompt set; promise no citation.
- Brief: local business. Profile, reviews and consistent facts first;
  AI answers draw on them.
- Brief: B2B with long sales cycle. Source gap work (trade press,
  associations) and authored expert pages.
- Brief: low-demand category (prompt pilot shows few shortlists). Do
  basics only and re-run in 90 days.
- Brief: client with budget for a tracker. Propose one only after the
  pilot shows movement; buying a new paid tool needs the owner.
  Trackers' prompt lists are their own.

## Failure modes

- Reporting one screenshot as a trend. Detect: no run log.
- Blending Arabic and English scores. Detect: one number only.
- Chasing a vendor "visibility score". Detect: no method note; treat
  as a relative index within that vendor.
- Optimising for a prompt the buyer never types. Detect: prompt not
  traced to a query, call or enquiry.
- Neglecting accuracy while chasing mentions. Detect: no accuracy rate.

## Worked mini-example: Sahaab Skin Clinic

Prompt set of 40 (20 English, 20 Arabic) on laser hair removal and acne
in Dubai. Baseline over 4 weeks (illustrative): English mention rate
10 to 15 per cent, Arabic 0 to 5 per cent; the Arabic cited domains are
two directories and a forum thread, none the clinic. Cause: Arabic pages
absent (not retrievable) and no listing on the cited directories. Plan:
publish Arabic treatment pages by the keyword map; the doctor reviews
claims first; claim the two directory listings; add a dated doctor
byline. Re-test at 30 and 60 days. No citation is promised, and no
before-and-after claim is used because of the healthcare advertising
rules ([compliance](../../compliance/SKILL.md)).
