# Agency and vendor SEO evaluation: scorecard

Use when the client or the agency is asked to hire, keep or replace an
SEO vendor, a link seller, a freelancer or a tool provider, or when
someone promises page-one rankings. A new paid tool or service for the
agency needs the owner's approval, whatever the score.

Verified: 2026-12-14.

Decision rule: score each vendor on evidence the vendor must show,
with any single disqualifier ending the review whatever the total.

Map: disqualifiers from "Stop at once"; questions from "Ask"; scoring
from "Scorecard"; choice from "Choosing".

## Stop at once

Any one of these ends the evaluation [judgment, aligned with Google's
spam policies in `../../frameworks/link-quality-spam.md`]:

- Guaranteed rank or traffic, or a promise of a position on Google.
  Nobody outside Google can guarantee it; Google says there is no way
  to pay for a better local rank [S9500].
- Paid links, link networks, bulk directory submission, bulk posts
  written by software with no review.
- Refusal to give the client access to the Search Console and analytics
  accounts the work is done in, or to put them in the client's name.
- Fake reviews or incentives ([reviews for SEO](reviews-for-seo.md)).

## Ask

1. Show one past case with the starting data, the changes made, the
   dates and the Search Console result. A named client is not required;
   the numbers and the method are.
2. Which changes will you make on my site, and who deploys them?
3. How do you measure, with which tools, and who owns the data?
4. What would you not do, and why?
5. What is the reporting cadence and what does a report contain?
6. How do you handle an update or a drop? (Ask for the steps, compare
   with the [traffic drop playbook](../../playbooks/traffic-drop-diagnosis.md).)
7. Contract: term, notice, who owns work and accounts at the end.

## Scorecard

Score 0, 1 or 2 per line; 2 only with evidence seen.

| Line | 0 | 2 |
|---|---|---|
| Method | vague "optimisation" | named steps, dated |
| Evidence | screenshots, no source | Search Console exports |
| Access | vendor-owned accounts | client-owned, shared |
| Arabic and English | one language | both, Arabic written natively |
| Reporting | rank only | clicks, leads, revenue link |
| Links and content | volume | earned, reviewed |
| Contract | long lock-in | short term, exit plan |

Total out of 14. Under 8: do not hire. 8 to 11: hire for a defined
trial of 90 days with measures set up front [judgment]. 12 and over:
hire, still with a 90-day review.

Trap: choosing by price or by a smooth pitch; ask for the evidence line.


## Google's own guidance on hiring, read 2026-12-14

- No one can guarantee a number one ranking; beware claims of a
  special relationship with Google or a "priority submit" [S14072].
- For an audit grant read access to Search Console only at first; an
  audit should give realistic estimates and the work involved
  [S14072].
- Google does not evaluate or endorse third-party SEO tools and they
  have no access to its internal ranking data; be wary of "approved by
  Google" claims [S14072].
- You are responsible for what a hired SEO does on your site;
  deceptive content could remove the site from the index [S14072].
- Owners can add delegated owners without a token; the vendor can be
  given Full user rather than Owner [S14040].

## Advanced methods

1. Reference questions: three the client sends to a past client (what changed,
   what was reported, what happened when results dipped).
2. Sample audit test: give every candidate the same 20-page sample and
   score the findings against ground truth you already know.
3. Contract clauses: client-owned accounts, 30-day notice, work product
   handed over at exit, no link purchases, a named lead.
4. Report test: ask for a redacted report; check it for clicks and
   leads, not rank only.
5. Access ladder: read-only first, Full user after the trial, never
   Owner.
6. Red-flag log across vendors so the pattern is learned.

## More traps

- Hiring on a case study with no source numbers.
- Giving write access before a trial result.
- Treating a tool badge as Google approval [S14072].

## Choosing

- Scorecard with a trial: fits a new vendor; does not fit a quick
  one-off audit, where the audit quality is the test.
- In-house hire: fits ongoing volume across many pages; does not fit a
  site that needs a fix list and nothing more.
- Specialist (technical, local, links): fits a known gap; does not fit
  when the gap is not yet diagnosed, which needs an audit first.
- Tool vendor: fits a chosen job (see `../../tools.md`); the licence
  needs the owner.
