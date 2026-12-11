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
2. **Interview the expert.** Fifteen minutes with the client's
   specialist (Hessa at Tharwa, Dr Reem at Sahaab): what do clients get
   wrong, what changed recently, what would you tell a friend. Record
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
   and the date it was checked. Rules change: write "as at 6 December
   2026" and set a review date. Done when each volatile fact has a
   named source in the text.
6. **Title and description**: unique per page, descriptive, no
   stuffing, matching the page's language; Google may rewrite them and
 sets no fixed length [S4].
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

A 1,500 word article with expert interview: one to one and a half
days.
