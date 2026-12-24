# Example: search and AI-search visibility baseline (Sahaab)

Verified: 2026-12-10. Fixture client: Sahaab Skin Clinic (Dubai,
Jumeirah; English-only site today; Arabic and English audience).
Intake date 14 December 2026. The method is in the
[baseline playbook](../playbooks/baseline-snapshot.md), step 5, and the
AI-search pack's measurement file (via the
[AI search pack](../../ai-search/SKILL.md)); this example runs it end
to end and says, for each pull, who or what does it. No visibility
figure is shown,
because nothing here was measured; the one figure is the fixture's.

## Who can pull what (read this first)

- **Search Console performance, 16 months.** Needs the client to add
  the agency as a user; then an export. This agent cannot pull it: the
  marketing-analyst role exports through the `connect-google` package
  (read only), or the client does; this agent records file and date.
- **Search Console generative AI report, Bing AI performance.** Same
  route; "Not known:" if the property does not show them yet.
- **GA4 organic and AI-assistant sessions.** Viewer role; the
  marketing-analyst role exports through `connect-google`. Not
  directly pulled by this agent.
- **Google Trends share of search.** Public tool, no login. The
  `connect-google` search tool pulls it; this agent writes terms,
  window and region. It cannot run it.
- **AI answers** (ChatGPT, Gemini, Perplexity, AI Overviews). The
  `ai-visibility` package builds the prompt set and scores the saved
  answers; a tool the agency licenses runs it from a UAE location,
  logged out. This agent writes the set; it cannot run it.
- **Public search results for the brand.** web_search and web_fetch:
  a rough read only, never a baseline number.
- **Site speed.** The site_speed tool: yes, mobile and desktop; it is
  not search visibility.
- **Public Business Profile figures.** The public_read tool: rating
  and review count, dated. Once the client links the profile, the
  `connect-gbp` package reads its own figures.

Rule: a figure this agent did not pull and cannot show a file for is
"Not known:" with who is asked and the date, never a guess
[judgment].

## Step 1: terms, in both languages

Brand: "Sahaab" in English; in Arabic as the owner writes it (ask; do not
transliterate by guess). Rivals named by the client: two named clinics (the
client supplies the names; invent none). Category terms: English "dermatologist
Dubai", "laser hair removal Jumeirah"; Arabic equivalents put through the
arabic-editor and the gulf-reader's attested-usage check
(`../../gulf-reader/frameworks/attested-usage.md`) before the run, since UAE
users also search in transliterated Arabic and mixed script [judgment]. Done
when each term has a language tag and an attested-usage sheet.

## Step 2: share of search

1. One tool for the whole series: Google Trends [S54]. It gives
   relative popularity scaled 0 to 100, normalised to the time and
   place of the query, from a sample of searches [S54].
2. Window: 12 months to the intake date, region United Arab Emirates,
   same categories. Compare the brand and the two rivals in one chart so
   the scale is shared.
3. Record per term: value, window, region, date taken, tool, language.
   Share of search is each brand's value divided by the sum of the
   three [judgment].
4. Read it as a range. A term that shows no figure is "Not known:",
   not zero: the tool samples searches and a thin term may not
   register [judgment].

Per term record: term, language, brand value, each rival's value,
and the share (brand value over the sum of the three). All values are
empty until the tool has run.

## Step 3: AI-search visibility

1. Prompt set of 30 to 50, split by language, as in the AI-search
   measurement file: category questions, comparisons, "best clinic in
   Dubai for laser", price and hours, brand questions.
2. The licensed tool runs each prompt in each product from a UAE location,
   logged out, on a stated date; answers saved as text with the date,
   the product and the version shown. Answers vary from run to run.
3. Score per language: mention rate, citation rate (client's own pages
   linked), accuracy of facts (hours, doctors, prices), tone. Report
   as a range and never one number [judgment].
4. Where Sahaab is not named: write "not named in N of N prompts", not
   zero visibility; zero is valid only after the full set has run.
5. Owned reports: Search Console generative AI report and the Bing
   report, if shown; note "not shown yet" otherwise.

## Step 4: the output table

- Share of search, English: Not known:. 12 months, Trends, analyst
  runs it; date to be filled.
- Share of search, Arabic: Not known:. Same.
- Prompt-set mention rate, English and Arabic, each: Not known:. A
  `ai-visibility` package runs the set.
- Search Console clicks, 16 months: Not known:. Client adds the user,
  then the analyst exports.
- Business Profile rating: 4.3 from 212 reviews (the fixture's stated
  figure), read on 14 December by public_read: observed.

Everything except the rating is empty because nothing has been pulled.

## Step 5: hand-off

- Instruct the analyst: terms list, window, region, one tool, same
  prompt wording each month, save raw exports.
- Record the dates for the next three reads (30, 60, 90 days) in the
  timeline.
- Any change to content, tags or profiles waits for the baseline.

## Hold rules

- Nothing is promised for AI answers; the baseline says where the
  brand is before any change.
- A brand-new brand has little search: record "too little data", and
  start with the prompt set, which can still be run.
- If the client claims "we are in ChatGPT all the time", log it as
  stated and test it in the prompt set; do not argue.

## Common failures and how to catch them

- Mixing tools between months: one tool per client.
- One prompt run, one number: no; run the full set and report range.
- English-only prompts for an Arabic audience: blended score hides the
  Arabic gap; keep the split.
- A "visibility score" from a vendor with no prompt list: a relative
  index inside that vendor only.
