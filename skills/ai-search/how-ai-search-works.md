# How AI search works

Verified: 2026-12-14

Read this first. It explains the three stages behind every AI answer,
so you can diagnose why a company is or is not named.

## The three stages

1. **Retrieval.** The system turns the question into one or more
   searches and fetches pages. ChatGPT search may rewrite the question
   into targeted queries and send them to search partners [S40][unverified:
   page returned no text on 2026-12-14; earlier reading 2026-12-06].
   Google's generative features run "query fan-out": several related
   searches at once against the Google index [S12201][S17004].
2. **Grounding.** The model reads the retrieved text and writes the
   answer from it, so facts are fresher than its training. Google calls
   this retrieval-augmented generation, or grounding [S12201][S17019].
3. **Generation and citation.** The model composes the answer and links
   the pages that support it. Google's systems check claims against top
   web results, data feeds and the Knowledge Graph before showing a
   response [S17004].

Of the three, a marketer can influence retrieval eligibility and
grounding: whether a page can be fetched, indexed and read, and what it
says. Citation choice and training are not controllable. Keep two things
separate:

- **Training** shapes what a model "knows" without searching. It is
  slow, opaque and cannot be edited by a client.
- **Grounding at answer time** is what a marketer can influence. Google
  states the two are independent: the Search Console setting for
  generative AI features governs grounding and display in AI Overviews
  and AI Mode, and does not affect model training; Google-Extended
  limits training and non-Search grounding for products such as Gemini,
  and is not a Search ranking signal [S17019].

## What this means in practice

- A page cannot be cited if the retrieval step never finds it. For
  Google, a page must be indexed and eligible to show with a snippet
  [S12201][S17004]. For ChatGPT search, the site must allow OAI-SearchBot and
  its published IP ranges [S40].
- Fan-out means one user question becomes several searches. Coverage
  of the sub-questions around a topic matters more than one page
  targeting one phrase [S12201]. Google warns that writing a page per
  variation to manipulate answers breaks its scaled content abuse
  policy [S12201].
- Citation is selective. Google says supporting links balance relevance
  and quality signals from Search ranking with a diverse set of sources
  [S17004]. No product publishes a ranking formula for citations.
- Answers differ by product, by day and by user location. ChatGPT
  search uses approximate location from the IP address [S40]. Treat one
  test as one sample, never as a result [judgment].

## How it differs by product

- **Search-engine AI** (Google AI Overviews and AI Mode, Bing and
  Copilot): built on that engine's own index and ranking systems
  [S12201][S14062]. Classic SEO eligibility comes first.
- **Chat assistants with search** (ChatGPT, Claude): decide per
  question whether to search; ChatGPT may use partner search providers
  [S40]; Claude searches when it helps, with a workspace
  setting on Team and Enterprise plans [S17022].
- **Answer engines** (Perplexity): run their own crawler, PerplexityBot,
  to surface and link sites [S14052].
- **Phone and browser assistants** (Apple Siri and Safari, Meta AI): Applebot
  data powers Spotlight, Siri and Safari search and gives AI models extra
  context; disallowing Applebot-Extended opts out of training only, and Applebot
  may still crawl [S17020]; Meta runs Meta-WebIndexer to improve AI search
  quality [S17021].
- **Agents** act for a user: they read pages, click and fill forms
  [S17009][S17006]. See [agent readiness](ai-agent-readiness.md).

## Query fan-out, with an example

Google's own example: a question on a weedy lawn fans out into
related searches such as the best herbicides, removing weeds without
chemicals and preventing weeds [S12201]. For a UAE clinic the fan-out
of "best dentist in Jumeirah for veneers" plausibly includes price in
AED, before and after photos, licence of the doctor, and opening
hours on Fridays [judgment]. Do not guess it: run the prompt set,
read which sources are cited, and treat each cited question as a
sub-question your pages must answer in plain text.

## Choosing

- Brief: "why are we not in Google AI Overviews". Check indexing and
  snippet eligibility first, then Search Console generative AI
  setting, then content [S12201]. Why not llms.txt: Google ignores it.
- Brief: "why does ChatGPT not name us". Check `OAI-SearchBot` access
  and CDN rules first; ChatGPT search uses partner search [S40]. Why
  not content rewrite: a blocked bot cannot read a better page.
- Brief: "why is the answer wrong about us". Training cannot be edited;
  fix the live sources the answer cites (wrong-facts playbook).
- Brief: "which engine matters for us". Run the Arabic and English
  prompt set on four products and report each; do not assume.

## When results are bad, check in this order

1. Can the bot fetch the page? Check robots.txt, firewall and CDN
   rules, and login or script walls ([crawlers](crawlers-and-access.md)).
2. Is the page indexed and eligible for a snippet in the engine behind
   the product? [S12201]
3. Is the answer on the page in plain text, not in an image or a script
   that never renders? [S17006]
4. Is the brand's fact consistent on other sites the engine reads?
   ([entity signals](entity-and-brand-signals.md))
5. Only then look at content wording.

What cannot be controlled: which sources a model picks, whether an
answer appears at all (Google withholds AI responses on sensitive or
low-consensus topics [S17004]), and the order of citations.
