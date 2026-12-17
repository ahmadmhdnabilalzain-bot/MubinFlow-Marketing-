# Scorecard: our search work against the five rivals (LEDGER 4nj, 4nh)

Date: 2026-12-17. Sources: `org/seo-rivals.json` (public pages read with
`tools/web.mjs`), `org/seo-matrix.json` (36 capability rows),
`measured.md` (our tools run on all six sites today), `ai-answers.json`
(10 UAE questions, English and Arabic). Rival claims are their own and
are not verified. Speed was read from one container, so read it as a
comparison of the six, not as field data. mubinflow.ae is the platform
site, not an agency site, so its speed is not a like-for-like win.

## Coverage of what each rival shows

| Rival | Rows it holds | We hold | Not held (open or declined) |
| --- | --- | --- | --- |
| SEO Sherpa | 16 | 12 | case studies, reviews and awards, multi-country (declined, 4fq), own-site basics |
| AY Rank | 17 | 13 | case studies, live AI engines, multi-country (declined, 4fq), own-site basics |
| Digital Gravity | 12 | 7 | case studies, reviews and awards, app build and ERP (declined, not marketing), own-site basics |
| SEO Tech Experts | 21 | 18 | case studies, reviews and awards, own-site basics |
| Mutant Media | 14 | 12 | case studies, own-site basics |

Built in this unit to close rows a rival held and we did not: vitals
reading and bands (`packages/site-look/src/vitals.ts`), audit sheet,
readiness score and llms-full.txt (`packages/ai-visibility`), and a
roundups and comparison-posts section in `skills/ai-search`.

## Where we beat each rival (measured)

- All five: our site was the fastest and lightest read (LCP 605 ms,
  85 KB, 11 requests, against 1,148 to 3,372 ms and 0.9 to 6.7 MB).
- SEO Tech Experts: it sells speed work and Core Web Vitals, yet its
  own home page read LCP 3,372 ms and first byte 2,990 ms (needs work
  and poor).
- SEO Sherpa: the heaviest page (6.7 MB, 266 requests); it holds hreflang
  and Arabic like us.
- Digital Gravity: no Arabic page found and no hreflang; we have both.
- Mutant Media, AY Rank: we hold the audit sheet and monthly re-run
  that AY Rank sells, and our pack covers the steps of Mutant's six-step guide.
- Language pairs: only we and SEO Sherpa publish hreflang links.

## Where we do not yet beat them

- Our own site's search basics: only FAQPage markup (they all carry
  Organization or WebSite markup), no llms.txt (all five have one), a
  six-URL sitemap against 106 to 849. The brief barred changing the
  site: open gap `g-own-site`, closed by a site change unit.
- Proof: none of our results are published (no live client yet);
  three rivals show case studies, reviews and awards. Gaps
  `g-case-studies`, `g-reviews-awards`; closed by the first live client.
- Live AI-answer measurement: paid Gemini calls answered 423 ("the lead
  has not opened them"), so Gemini was not asked at all. Arabic never
  goes to Google (4mn). ChatGPT and Perplexity have no seat. Claude
  was asked without web search and named none of the five rivals more
  than once in 30 answers and never named us, so this run shows no
  one wins that way; it says nothing about live engines. Gap
  `g-engines-live`: the lead opens paid calls; the owner buys engine
  access.
- Declined by rule: multi-country SEO (4fq), app build and ERP (not
  marketing).

## What the run found out about our own tooling

The Claude command line reads the CLAUDE.md of the folder it runs in.
A first AI run, started inside the repository, produced answers that
named "MubinFlow" from our own file (kept as
`ai-answers-contaminated-run1.json`). The run was repeated from an empty
folder. Anything that calls `claudeAsk` for a measurement must do the
same; that file is out of scope here, so this is a note for the lead.
