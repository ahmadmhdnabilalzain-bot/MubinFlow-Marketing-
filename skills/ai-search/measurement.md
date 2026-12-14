# Measuring AI visibility

Verified: 2026-12-06. No tool shows the full picture. Combine first-party
reports, analytics and a fixed prompt set, and say what each cannot see.

## First-party data

- **Google Search Console, Generative AI performance report**: organic
  impressions and clicks from Search generative AI features over time,
  by page, device and country. It may not appear until the property has
  enough impressions [S29]. The Insights report groups queries that led
  to AI Overviews and AI Mode, and impression share shows how often AI
  responses linked the site [S3].
- **Bing Webmaster Tools, AI Performance** (public preview since
  February 2026): total citations, average cited pages per day,
  grounding queries (a sample) and page-level citation counts, across
  Copilot, Bing summaries and select partners. It says nothing about
  placement or rank, and shows no prompts [S28].
- **Server and CDN logs**: bot visits by user agent; see
  [crawlers](crawlers-and-access.md).

## Referral traffic in analytics

- Trade press reports that OpenAI added `utm_source=chatgpt.com` to
  ChatGPT links in June 2026 and that in October 2026 tagging briefly
  disappeared and was restored, with visits landing in direct
  meanwhile; the report relays a social post, not an OpenAI notice
  [S38]. Watch the Direct channel for drift when tagging is lost.
  Channel grouping, UTM values and naming are the measurement pack's:
  the default grouping has an AI Assistant channel, AI Overviews and AI
  Mode count as Organic Search, and visits with no referrer fall into
  Direct. See [measurement](../measurement/SKILL.md), file
  `utm-convention`. This pack defines no channel rule or source value.
- Other products differ and change; sample referrers monthly rather
  than trusting a fixed list [judgment].
- Many AI answers are read without a click. Pew found fewer result
  clicks on visits that showed an AI summary (non-UAE sample, figures
  not quoted) [S25]. Expect fewer clicks, judge by conversions and
  brand demand, and measure the UAE click share on the client's own
  analytics [judgment].
- Cloudflare reports AI Search referrals convert at three to five times
  traditional search; vendor claim, unreplicated here [S23].
- What to do with AI-referred visits on the page is in cro-specialist
  playbooks/ai-referred-visitors.md.

## The prompt set

1. Write 30 to 50 prompts: category questions, comparisons, "best X in
   Dubai", brand questions, price and hours, in English and Arabic
   [judgment].
2. Run each weekly on the same products, from a UAE location, logged
   out where possible. Record date, product, answer, brands named,
   sources cited, accuracy.
3. Score: mention rate (answers naming the brand), citation rate
   (answers linking the site), accuracy (facts right), sentiment.
4. Done when you have 4 weeks of runs: then report ranges, not single
   numbers. Answers vary run to run [judgment].

## Arabic and English are reported apart

Run and score the prompt set per language: English, Arabic and mixed
queries each get their own mention, citation and accuracy rates
[judgment]. A blended score hides the common case, an English page
cited while the Arabic page is thin or absent, and it lets a strong
English result cover an Arabic gap. Split Search Console and Bing data
by language version of the page and by query language where the report
allows it. The test of the split: the client can see, for each
language, which pages were cited and which facts were wrong. No AI
company publishes citation rates by language, so every figure is the
client's own and is shown as a range [judgment]. Fixes go to
[Arabic and bilingual](arabic-and-bilingual.md).

## Reading the Search Console AI data

Google's own routine, in order [S12201]:

1. Sort pages by CTR in the AI report and read the best ones: which
   related questions does each answer? Copy the pattern, not the text.
2. Use Compare mode on a recent against an earlier period. Pages that
   keep earning impressions are durable; spike-and-fade pages are
   seasonal or news. Check the seasonal pattern before blaming a
   change.
3. In Insights, the "trending up" query groups show where the
   audience is growing; use them as the next brief.
4. Impression share per query group shows how often AI responses
   linked the site. Low share on a core topic means refresh or add
   content there.
5. Add platform properties (YouTube, Instagram, TikTok, X) so the
   same brand's social and video content is counted beside the site.

Traps: the report holds Google features only, so it says nothing about
ChatGPT or Perplexity; it may be absent for small properties [S29];
it gives no prompt text. Never sum it with prompt-set rates.

## Choosing

- Brief: "prove AI is sending customers". Analytics referrals and
  conversions first (they are money); Search Console second. Why not
  a visibility score: it cannot be tied to revenue.
- Brief: "are we named at all, and correctly". The prompt set,
  per language, four weeks. Why not Search Console: it shows clicks,
  not whether a wrong price is quoted.
- Brief: "how is Google treating our pages". Search Console AI
  report and impression share. Why not a tracker: Google's own data
  is complete for Google.
- Brief: "which pages does Microsoft cite". Bing AI Performance
  [S28]; it gives citations and sampled grounding queries only.
- Large client, many languages: build the prompt set once, rotate
  it; a paid tracker pays for itself only when run weekly over 200+
  prompts [judgment], needs the owner to buy.

## What tools can and cannot show

- Third-party trackers sample prompts from their own lists, and sell
  scores no AI company publishes. Treat a "visibility score" as a
  relative index inside that vendor, tier X [judgment].
- Nothing shows true prompt volume. Bing shows sampled grounding
  queries only [S28].

## Report format

Per month: Search Console AI impressions and clicks; Bing citations;
AI referral sessions and conversions; prompt-set mention, citation and
accuracy rates; actions taken; next test date. Show each rate by
language. Add a line on what was not measurable. Paid-answer tests are
logged apart, see [paid in answers](paid-in-answers.md).

## Failure modes

- Reading one screenshot as a trend.
- Counting bot hits as audience.
- Comparing tool scores across vendors.
