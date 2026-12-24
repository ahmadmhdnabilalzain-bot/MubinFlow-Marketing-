# Designing variations

Verified: 2026-12-14

## When to use

Use whenever a brief asks for A/B or multivariate creative, or when the
first concept may not win and the budget allows a test. Skip it when
the audience is under about 5,000 reachable people or the budget is
under a few hundred dirhams a day: a test will not finish, so ship the
best single concept and iterate [judgment]. Test statistics come from
`measurement`; this file covers building the set.

## The method

1. Write the hypothesis in one line: "Changing X from A to B will raise
   Y because Z." No Z, no test.
2. Choose one variable class per set, in this order of expected impact
   [judgment]: concept (the idea), hook (first frame), offer or price
   treatment, image subject, headline, colour treatment, call to
   action button, minor layout.
3. Build the control first: the best version you believe in. Variants
   differ from it in the chosen variable only. Done when a diff of any
   two variants shows exactly one changed layer group.
4. Size the set to the budget: two to four variants for most clients,
   never more than five; each variant needs enough impressions to
   reach a decision (ask `measurement` for the minimum).
5. Give every variant its own creative id (naming framework), and
   record the variable and value per id in the `design-deliverable`.
6. Export every variant in every placement. A variant missing from one
   placement contaminates the result.
7. Hand the paired list to the ad owner with the hypothesis and the
   metric to read.

## Variant types and what each tells you

- Concept test: two different ideas. Large effect, little learning
  about why. Use first.
- Hook test: same body, different first frame or first line. Best use
  of a small budget.
- Offer treatment: "AED 290" vs "from AED 290" vs "20% off". Needs the
  client's approval on record for every offer shown.
- Imagery: person vs product vs diagram. Keep the crop and copy
  constant.
- Style: polished vs creator-style (see that framework).
- Language: Arabic-first vs English-first for bilingual audiences.
  Report by language segment; do not mix.

## Worked mini-example

Daleel Home Care, AC service, 1080 x 1350 feed ad. Hypothesis: a price
in the headline raises booked jobs because the audience is
price-anxious. Control A: headline "AC service in Abu Dhabi, booked
today" with price absent. Variant B: identical, headline "AC service
from AED 190". All else identical: image, crop, button, logo, colours.
Files: `dal_c0412_img_4x5_en_v1.jpg` (control) and
`dal_c0413_img_4x5_en_v1.jpg` (variant). Metric to read: cost per booked job.

## Failure modes

- Changing two variables at once (a new image and a new headline). The
  result cannot be read. Split the set.
- Too many variants for the budget: spend is spread thin and nothing
  finishes. Cut to the top two.
- Variants that differ in quality (one rushed). Winners then reflect
  polish, not the idea. Give every variant the same finish.
- The platform's delivery system favours early winners; do not read a
  result before the minimum impressions agreed with `measurement`, and
  never before 14 days.

## If results are bad, check first

Whether the hypothesis was about the real constraint. A hook test on an
ad whose landing page is slow measures nothing about the ad; check the
page and the offer before the creative.

## Choosing

- Budget under a few hundred dirhams a day or audience under about
  5,000: no test; ship the best single concept. Not a three-way split
  that cannot finish.
- First campaign for a client: concept test of two ideas. Not a colour
  test, which teaches nothing about whether the idea works.
- A proven concept, small budget: hook test (first frame or line). Not
  a concept test, which needs more spend.
- A price question: offer treatment, every price on record as approved.
  Not an unapproved discount shown "for testing".
- Language split: Arabic-first against English-first, reported by
  segment. Not pooled, because the audiences differ.

## More traps

- Variant ids that do not match ad names: the result is read against
  the wrong file; export the id list from the design file, not by hand.
- One placement with a weaker crop: the winner is the better crop, not
  the idea.
- Stopping on the first lead: read at the minimum impressions agreed
  with `measurement` and 14 days at least, not when one variant is
  ahead.
