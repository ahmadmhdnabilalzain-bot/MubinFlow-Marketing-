# The products that matter

Verified: 2026-12-06. Product line-ups change monthly; re-check the
owner's page before advising. Each entry says what the owner publishes
about how it picks sources and what a site owner controls.

## Google AI Overviews and AI Mode

- Built on a customised Gemini model joined to Google's ranking and
  quality systems; it retrieves from the Google index and fans out
  related searches [S5].
- Eligibility: indexed, snippet-eligible, and the site is not excluded
  by the Search generative AI control in Search Console [S3][S30].
- Arabic: AI Mode rolled out in Modern Standard Arabic, and English AI
  Mode had already launched in the Middle East and North Africa [S39].
- Controls: `nosnippet`, `data-nosnippet`, `max-snippet`, `noindex`,
  the Search Console setting [S4][S30].
- Official stance: "AEO" and "GEO" are SEO from Google's view [S3].

## ChatGPT (search, shopping, business profiles, agent)

- Searches the web per question, sometimes through partner search
  providers, rewriting the query [S40]. Eligible sites allow
  OAI-SearchBot and its IP ranges [S1][S40].
- Businesses can claim a profile in Business Hub; retailers can upload
  product feeds [S31][S7]. ChatGPT may also use the public web [S8].
- A cloud browser can visit sites for users; firewalls should
  recognise it [S6].
- OpenAI's publisher guidance says search-opt-out sites can still
  appear as navigational links [S1].

## Claude

- Claude can search the web for current information. On Team and
  Enterprise plans an owner must enable it for the workspace; in the
  newer experience there is no toggle and Claude searches when it
  helps [S41].
- Anthropic runs ClaudeBot (training), Claude-SearchBot (search) and
  Claude-User (user requests) [S2].

## Perplexity

- PerplexityBot surfaces and links sites in search results and is not
  used for foundation-model training; Perplexity-User fetches pages on
  a user's behalf [S14].

## Microsoft Copilot and Bing

- Bing Webmaster Tools reports citations across Copilot, Bing AI
  summaries and select partners [S28]. Google's equivalent is the
  Generative AI performance report in Search Console [S29].
- IndexNow is Bing's recommended way to push content changes [S28].

## Apple and Meta

- Applebot data powers Spotlight, Siri and Safari search and may give
  context to AI answers; `nosnippet` limits use in answers [S15].
- Meta-WebIndexer crawls to cite and link content in Meta's AI
  products [S16].

## Choosing where to spend effort

- Choose by evidence. Ask the client: which assistants do customers
  say they used; what do new customers say about how they found you;
  which questions does the sales team hear. Then open analytics:
  Acquisition, traffic by session source, filtered to the AI
  assistant referrals (the default AI Assistant channel; see the
  measurement pack, file `utm-convention`), and Search Console's
  Generative AI report for Google [S29][S38][judgment].
- For UAE buyers the practical default is Google (AI Overviews, AI
  Mode, Business Profile), ChatGPT and Perplexity tests, then others
  [judgment]. Check each product's own Arabic and country availability
  page; availability changes.
- Never claim a product "prefers" a content style unless a first-party
  page says so.
