# Playbook: article from an SEO content brief

Verified: 2026-12-06

## Trigger

A content brief or `keyword-map` row assigns an article. Inputs:
`keyword-map` (primary query, secondary terms, intent, target URL,
internal links), `seo-audit` and `seo-change-set` where they name
the page, `research-dossier`, `creative-brief`, voice guide, access to a subject
expert at the client, the client's own data, and any regulator or
standard to cite.

## Steps

1. **Confirm intent and the winning format.** Open the top results for
   the primary query; note format (guide, list, calculator), depth and
   what they miss. Done when you can say what your piece adds that
   they lack: first-hand data, a worked example, a dated rule check.
2. **Ask the expert in writing** (no calls or meetings), as an open
   talk with the client's specialist (Hessa at Tharwa, Dr Reem at Sahaab),
   never a fixed list: what clients get wrong, what changed recently, what
   they would tell a friend. Record
   quotes with permission. Done when you hold three insights not in
   the top results.
3. **Outline by questions.** Headings are the questions a reader asks,
   in the order they ask them; the answer comes in the first sentence
   under each. Done when the outline answers the primary query in the
   first 60 words.
4. **Draft** following
   [search and AI answers](../frameworks/writing-for-search-and-ai.md):
   people-first, original, accurate and dated, with a clear byline and
   a named reviewer where the topic is health, finance or tax. Google asks
   readers be told who wrote and how [S1]. Done when each section has
   one concrete detail (a number, name, date, example).
5. **Cite and date.** Every rule, rate or deadline names its authority
   and the date it was checked. Rules change: write "as at <the date
   checked>" and set a review date. Done when each volatile fact has a
   named source in the text.
6. **Title and description**: unique per page, descriptive, no
   stuffing, matching the page's language; Google may rewrite them and
 sets no fixed length [S4]; our house limit is a title of 55 to 60
   characters and a description of 150 to 155.
7. **Internal links and CTA**: link to the service page named in the
   brief with a descriptive anchor; one CTA that fits the reader's
   stage, usually a guide download or a call booking, never a hard
   sell at stage 1 to 2.
8. **Use of AI help**: if a draft was machine-assisted, the claims gate
   (`preflight-claims`) checks every fact and the `copy-lint`
   package flags thin passages; add original value. Mass-produced pages with
   no added value fall under the spam policy on scaled content [S2].
   Run [machine-text marks](../frameworks/machine-text-marks.md).
9. **Edit and fact-check** with
   [editing passes](../frameworks/editing-passes.md); proofreading
   includes numbers and links.
10. **Hand to the SEO Specialist** with the title, description,
    headings, schema suggestions (FAQ only for real FAQs), image alt
    text and the review date.

## Decision points

- **Length**: as long as the questions demand. Padding to hit a word
  count lowers quality; cutting below the depth of the top results
  loses.
- **Expert quoted vs ghosted**: quote with name and role if the
  client agrees; otherwise write from interview notes and let the
  byline carry the owner's name only with their approval.
- **Sensitive topics** (tax outcomes, medical results): state rules
  and process, never outcomes; add "last reviewed" and a line telling
  readers to confirm with an adviser.
- **Competitor comparisons**: factual, dated, fair; no disparagement.

## Quality gate

Intent matched; first 60 words answer; byline and review date; every
volatile fact cited and dated; unique title and description; internal
link; no machine marks; claims log complete.

## Output

`copy-deliverable`: article in the CMS-ready structure, title, meta,
alt text, links, review date, claims log.

## Failure modes

- Thin rewrite of the top result.
- A tax article that quotes last year's rate.
- Forty articles from one outline with city names swapped.
- Invented author credentials or quotes [S1].

## When results are bad

Impressions but no clicks: title. Clicks, no engagement: the first
screen does not answer. Ranking, no leads: the CTA does not fit the
stage. Not ranking: the piece adds nothing; add first-hand data.

## Effort

A 1,500 word article with the expert's answers: one to one and a half
days.

## Methods tied to Google's current guidance (read 2026-12-14)
1. **Gap table before outline.** From the top results note, per result,
   format, depth and what is missing; the article must add at least
   one thing from the client that none holds. Google's AI guidance
   separates non-commodity content (a real decision and its
   consequences, a first-hand account) from commodity lists drawn from
   common knowledge [S14116]. Trap: a gap that is only "longer".
2. **Fan-out sections.** List the follow-up questions a buyer asks
   after the main one and answer each as a section of the article;
   do not spin a page per variant, which the scaled content policy
   targets [S14116][S2].
3. **Expert quote bank.** Interview notes become labelled quotes with
   permission; one quote per major section; the reviewer's name and
   date sit under the title.
4. **Dated facts.** Each rule, rate or deadline shows "as at <date>",
   the authority, and a review date set by a role.
5. **Machine-help rule.** A draft helped by a model passes the claims
   gate and adds an original element per section, or the section is
   cut [S14116].

## Decision rules
1. The first 60 words answer the primary query `[judgment]`.
2. One article per intent; city-swap clones are refused.
3. Sensitive topics state rules and process, never outcomes.
4. Length is set by the questions, not by a word count.
5. FAQ schema suggestions only for real, visible FAQs.
6. A page with no first-hand element is returned to the brief owner.

## Traps
- An outline copied from the top result with new words.
- An expert quote written by the writer and attributed.
- A date shown but never reviewed.
- Keyword-first headings that are not questions anyone asks.
- Forty city pages from one template.

## Choosing
- Guide: fits an informational query with several steps; a calculator
  or tool fits a "how much" query; a comparison fits a "which"
  query.
- Expert-led article: fits health, tax and finance with a named
  reviewer; a short answer page fits a narrow factual query.
- Update an existing article: fits a page that already ranks and has
  stale facts; a new article fits a new intent.
- Ghosted with approval: fits a busy owner; a quoted expert fits a
  client who will stand behind the words.
Choose by intent, risk of the topic and what the client alone can say.

Sources: [S1], [S2], [S4], [S14116].
