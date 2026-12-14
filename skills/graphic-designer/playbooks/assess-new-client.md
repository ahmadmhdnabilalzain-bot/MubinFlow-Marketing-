# Playbook: assess a new client's visual identity from outside

Verified: 2026-12-14

## Trigger

The `client-brief` is signed off and the host starts the assessments
chosen for this client side by side. You write `assessment-design`; the Creative
Director signs it. No file of the client's is in your hands yet: no
logo master, no guidelines, no photo library. You judge what a
customer can see, and say where your sight ends.

## Inputs

`client-brief` (signed): the site address, the links the client gave
(social profiles among them), the languages, the sector, any stated
brand rules. Tools: `site_look` (the client's own pages and links
given at intake only) and the web tools (read, never seen).

## Steps

1. Read the brief. List what the client gave you of the identity: a
   logo file, a guideline, a colour or font named. Each is `given`.
   List the addresses you may look at. Done when both lists exist and
   "no guideline given" is written if that is the case.
2. Choose pages, in this order: home; the page the goal depends on;
   one product or service page; about or team; each social profile
   the client gave. Look at mobile first, then desktop; the tool
   returns the top and up to three screens down. Done when the pages
   are named; when the count of looks runs out, list the unseen pages
   under "Not assessed".
3. Inventory the identity as a customer meets it. Count how many
   different logo forms appear across the site header, footer, favicon
   and the profile pictures; note whether a version for Arabic exists
   and whether the mark stays legible at 120 px wide [judgment]. Done
   when each form has a row of `looked` or is marked unseen.
4. Take colour from the facts. List the main colours the tool measured
   (up to five, with hex values). For each text and background pair you
   can see in a picture whose two colours are both measured, compute
   the WCAG ratio: at least 4.5:1 for body text and 3:1 for large text
   and for parts of the interface [S1]. Show the sum. A pair you cannot
   match to a measured colour is a read of the picture, graded
   inferred. Done when each pair is listed with its ratio.
5. Take type from the facts. List the families and weights the page
   loads and their weight in kilobytes. More than two families, or
   more than four weights, on a small site is a finding [judgment].
   For a site with Arabic, check that an Arabic family is loaded; if
   none is, the browser's own face is in use (infer, and say so). Done
   when the families and the Arabic face are stated.
6. Read the pictures. For each page note the kind (original
   photography, stock, illustration, generated, screenshot), whether
   light, crop and treatment match across pages, whether the people
   shown look like the audience in the brief, and the weight of the
   heaviest picture from the facts. You can see a style; you cannot see
   a licence: origin is `assumed` unless the page says. Done when each
   picture finding names its page.
7. Judge the first screen. Say what the eye meets first, what the one
   action is and whether it is the largest or most contrasting thing
   on the screen. On mobile, say whether the action sits within the
   thumb's reach, near the lower half [judgment]. State it as "to this
   reader of the picture", and quote nothing you did not see.
8. Compare the site with the profiles. Same colours, same type feel,
   same mark? Done when each profile has one line.
9. Run the logo-covered test on the home page: could this page belong
   to any firm in the sector? Say yes or no with the reason. A
   competitor's design cannot be judged from a description; use only
   pages you looked at.
10. Grade every finding (the three grades are below), choose the
    opportunities, write "Not assessed" and "Do not", run the quality gate
    and send it to the Creative Director.

## Grading

- **observed**: in a picture or fact from a look in this task, with a
  row of `looked`. A computed ratio from two measured colours counts,
  with the sum shown.
- **inferred**: follows from observed findings by a rule you state.
- **assumed**: from the sector or the brief; not seen. Say so first.

## Decision points

- A look that failed, a fact the tool could not measure, a picture not
  returned: "Not assessed". Do not describe what the page "probably"
  shows.
- A page with Arabic: record the face, direction and alignment you see;
  leave the quality of the words to `assessment-arabic`.
- When the guideline was not given, say there is none. Do not write
  that the brand "breaks its guidelines".
- The three opportunities are the three the client would feel first:
  prefer a change on the first screen or the goal page, a small effort
  and no new photography.

## What you never claim without access

- That the identity follows any guideline, or that a source file is
  clean, layered or print-ready.
- That a picture or font is licensed. Say "not checked".
- That a colour is exact on a customer's screen: a picture of a page is
  not a calibrated display.
- That a design "improves conversion", or that it loses sales.
- That a page conforms to an accessibility standard; report the ratios
  and the missing facts only. No claim of compliance anywhere.
- How a page looks on a device or in a browser you did not look at.

## Coverage: the whole site

The host reads the client's site once, at intake, and gives the same
reading to every assessment: the pages its own map lists, by language
and kind, and a cheap read of each. Open it first with `site_survey`
(`coverage`, then `pages` by kind and language, then `reading` of each
page you judge from). Do not look again at a page the host holds; use
`site_look` only for what a reading cannot show: a picture, the phone
view.

State "read N of M pages" for each kind in `coverage`, with the host's
numbers; the host refuses numbers that are not its own. Judge from
every service page. Where the bound cut some, read the rest with
`site_look` and count them, or say in `notAssessed` which you did not
read. A signer returns an assessment that judged the site from fewer
than every service page.

## Quality gate

Each of these passes on evidence:

- at least three findings, each graded and weighted, each observed one
  resting on a row of `looked` with address and date;
- every ratio shows both colours and the result;
- every opportunity names its findings, effort, what it waits on and
  when it can start;
- "Not assessed" lists every page, fact and file you could not reach;
- no result is guaranteed.

## Output

`assessment-design`, built with [the template](
../templates/assessment-design.md); worked in [the Tharwa example](
../examples/assessment-design-tharwa.md).

## Failure modes

- **Taste as a finding**: "looks dated". Name what was seen: the
  gradient, the face, the crop, and the test it fails.
- **A redesign in the assessment**: one illustration per opportunity;
  the work is a `design-deliverable`.
- **Reading colour by eye**: use the measured values, or say you read
  the picture.
- **Judging a licence or a source file** from a screenshot.
- **Agreeing with the owner's taste** ("we love the blue") without a
  look. Record it as given.

## Effort expected

Up to five pages at two views and each profile once; an assessment of
two to four pages.

## Choosing

- Little given by the client: assess from the visible pages only, and
  write "Not assessed" for the rest. Not a guess at the guideline.
- A site with many pages: the order in step 2, then stop at the
  looks you have. Not every page.
- A mixed-script site: judge the Arabic pages separately; the English
  home page says nothing about them.
- A finding that needs a file the client holds: list it as a question
  for the Account Manager. Not as a defect.
- Near alternative to a full assessment: a one-page snapshot when the
  brief is a single asset; it costs less and finds less.

## More traps

- Reading a measured colour from a compressed screenshot; report as
  measured on the pictured page, with the date.
- Calling an inconsistency a flaw when it may be a sub-brand; ask.
