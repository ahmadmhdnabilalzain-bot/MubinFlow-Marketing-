# Page guides: what was tried, and what it showed

Tried on 24 and 25 December 2026 for `clean-pool/websites/pages/`.

## Method

Two invented UAE firms the pool never names (`firm-a.md`, a software
firm; `firm-b.md`, a ladies' tailor). Four kinds of page: product,
about, contact, privacy. For each of the eight cases one fresh Sonnet
reader planned the page WITH the guide (`pages/index.md` and the page's
file; for privacy also `pages/legal.md`) and one WITHOUT. A third fresh
Sonnet reader, given both plans as P and Q and not told which was
which, judged by meaning. Prompts: `prompt-with.txt`,
`prompt-without.txt`, `prompt-judge.txt` (one case shown; the others
differ only in page, firm and letter). No paid model call.

## Round 1: the first drafts (`round1/`)

| Case | With the guide | Without | Better |
|---|---|---|---|
| product, firm A | Q 6.5 | P 7.5 | without |
| product, firm B | P 8 | Q 7 | with |
| about, firm A | P 6.5 | Q 7 | without |
| about, firm B | Q 6.5 | P 7.5 | without |
| contact, firm A | Q 7.5 | P 6.5 | with |
| contact, firm B | P 7.5 | Q 7 | with |
| privacy, firm A | P 6 | Q 7.5 | without |
| privacy, firm B | Q 7 | P 7.5 | without |

The guide won 3 of 8. It was no better overall, and worse on about and
privacy.

## What the verdicts said, and what was mended

- About: licence-first made the plan forget to say what the firm does,
  and pushed the firm's best argument (the founder's own experience)
  down. Mended: what and for whom first, the reason second, the licence
  line as a fact beside them and never a heading.
- About: a woman owner may not wish to be named; who enters the home
  decides the order in some trades. Both added.
- Product: the plan dropped the form the client had ordered, and kept
  the owner's fourth question as a heading over a blank. Mended in
  `index.md` (an ordered road stays; a stage with only questions is left
  out) and `product.md`.
- Product: both plans missed a way to try before paying, how to start,
  what happens when it goes wrong, what the product does not do. Added.
- Contact: a live road for an existing customer, a first WhatsApp line
  that fits any matter, the phone number never below the hours. Added.
- Privacy: the guide led the plan to recite rights and a complaint
  office as settled page copy, and to miss the trade's real worry (who
  sees my measurements; the drivers inside the app). Mended: the first
  question is the trade's own worry, answered with people; the page
  states the firm's confirmed practice; the complaint line beyond the
  firm goes up only in the lawyer's wording; the product's own data and
  the people inside it are raised.
- All: "who the firm sells to is not where it already serves"; the
  permit question is asked once for the order, not on every page; the
  WhatsApp line names the matter, not the page.

## Round 2: the five lost cases, mended files (`round2/`)

The same WITHOUT plan, a new WITH plan from the mended files, a new
blind judge.

| Case | With the guide | Without | Better |
|---|---|---|---|
| product, firm A | P 7.5 | Q 7 | with |
| about, firm A | Q 7.5 | P 7 | with |
| about, firm B | P 7 | Q 7.5 | without |
| privacy, firm A | Q 7.5 | P 6.5 | with |
| privacy, firm B | P 7 | Q 7.5 | without |

Taking each case's latest run, the guide is better in 6 of 8, by half a
point to one point. For the tailor's about and privacy pages it is still
narrowly behind: the judge wanted order details on the about page (the
guide keeps them on the product page, one press away) and a shorter,
faster privacy answer. Small mends followed round 2 (the licence as one
line; the privacy answer first and short); they were not run again.

## What was not tried

Only product, about, contact and privacy were put to readers. The other
page files were written the same way and pass the shape and line
checks; no reader has planned from them yet. Nothing was built from any
of them. The judges are models, not visitors.

## The law

Read at the official portal on 25 December 2026; the list, links and
what could not be confirmed are in `pages/legal.md`.
