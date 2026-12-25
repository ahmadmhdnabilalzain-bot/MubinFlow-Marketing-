# Playbook: expert heuristic review of a page or flow

Verified: 2026-12-14 against the Nielsen Norman Group pages named below.

Trigger: no traffic or recordings, a quick read is needed before
research, or a build is about to launch. Output: a ranked list of
usability problems, graded C (expert opinion) until users or data
confirm them. Effort: 1 to 2 hours per reviewer for one narrow task
[S13522]; 3 to 5 hours when one reviewer covers a flow in two languages.

An expert review finds friction analytics cannot show; it cannot say
how much it costs. Nielsen's ten heuristics are the usual set; they
have stood unchanged since 1994 and the page was last reviewed in
January 2024 [S13520][S101]. A single reviewer misses problems; the
vendor advice is three to five reviewers working alone [S13522], so
where only the agent reviews, say so and label the list "one reviewer".

## The ten heuristics, read for conversion

1. Visibility of system status: progress in a long form, "sending",
   cart count updating, order status after payment.
2. Match with the real world: words the visitor uses, not internal
   ones ("quote" not "enquiry request"); AED shown the way UAE shoppers
   read it; date format they use.
3. User control and freedom: back works, a form keeps its data after an
   error, the cart can be edited, an overlay closes.
4. Consistency and standards: a button looks like a button; the same
   action has the same label across pages and across Arabic and English.
5. Error prevention: input masks for phone, an area picker (the
   UAE has no postcodes), a confirm step before a paid action, no
   destructive default.
6. Recognition rather than recall: show the options; a hidden menu
   costs recall, but on a phone it is often the right trade [S13522].
7. Flexibility and efficiency: saved addresses, wallet pay, autofill,
   a search box that forgives spelling.
8. Aesthetic and minimalist design: text over images that cannot be
   read, five calls to action in one screen.
9. Help users recognise, diagnose and recover from errors: a plain
   message by the field, saying what to do; never a code.
10. Help and documentation: delivery, returns, price and VAT answers
   where the question arises, reachable in one tap.

## Steps

1. Scope narrow: one task, one section, one user group, one device
   [S13522]. Choose the money path. A wide scope gives a shallow list.
2. Pick the heuristics: the ten for the base; add the
   [accessibility rows](../frameworks/accessibility-for-conversion.md),
   [form evidence](../frameworks/form-design-evidence.md), and
   [Arabic defects](arabic-reader-review.md) when relevant.
3. Walk the task as the visitor, on a phone first. Walk it twice: once
   to learn the system without judging, once to log [S13522].
4. Log each problem: place, heuristic broken, what happens, evidence
   (screenshot, `site_look` reading, recording), and a fix idea if one
   comes. Do not rate severity while hunting [S13521].
5. Where two or more people can review, each reviews alone and sees no
   one else's notes until done; then merge [S13522]. A second reviewer
   can be the web-developer or `task-visitor` runs.
6. Merge and cluster the duplicates. Ask: where do we agree, which hurt
   the business goal most, which need data first [S13522].
7. Rate severity after merging, on the full list (below).
8. Convert each to a hypothesis or a defect: a defect (broken link,
   unreadable contrast) ships; a preference goes to the backlog with
   an ICE score and its grade ([backlog](hypotheses-and-backlog.md)).
9. Pair with research: test the top five with task-visitor runs (no
   recruiting) ([usability tests](usability-tests-and-interviews.md)).

## Severity: the scale and the rule

Nielsen's scale, 0 to 4 [S13521]: 0 not a problem; 1 cosmetic, fix only
if time is spare; 2 minor, low priority; 3 major, high priority; 4
catastrophe, fix before release. Severity is made of three things:
how often it happens, how hard it is to overcome, and whether it
bites again each visit [S13521].

- Rate after the hunt, from the merged list, not during it: reviewers
  hunting new problems rate badly, and each has seen only a part [S13521].
- One person's severity is unreliable; the mean of three raters is
  "satisfactory for many practical purposes" [S13521]. With one reviewer,
  say "single rating".
- Conversion rule [judgment]: raise by one grade when the problem sits
  on the money path (price, form, pay, call route) and is hit by most
  visitors; lower by one when it is on a page few reach. A 3 on the
  quote form outranks a 4 on a careers page.
- Release rule: any 4 on the money path blocks launch; a list of only
  1s and 2s does not [S13521].

## A violation is not always a defect

A heuristic names a risk, not a law. The vendor's own example: a hidden
(hamburger) menu breaks "recognition rather than recall", yet on a
phone it is often the sensible trade [S13522]. Rule: when a design
breaks a heuristic knowingly, write the reason beside it and test the
choice with task-visitor runs before keeping it. "You should not bet that your
design is one of the few exceptions" [S13522].

## What to look at first on a UAE page

- First screen on 360 px: promise, proof, action visible.
- The WhatsApp and call routes: labelled, working, pre-filled.
- Phone field: accepts +971; correct keyboard.
- Price, VAT and delivery shown before commitment.
- Arabic page: separate, mirrored, correct numerals.
- Cookie banner and chat widget not covering the action.
- Error messages: visible, specific, constructive [S100].

## When to depart from the method

- Reviewer knows the product well: results are biased; use someone new
  or run the first walk with a stranger's eyes (a `task-visitor` run).
- A flow with real traffic and drop-off data: start from the funnel
  ([funnel analysis](funnel-analysis.md)) and review the worst step, not
  the whole path.
- Claims about how many users are affected: a review cannot give them;
  it ranks, analytics counts.

## Failure modes

- Opinion presented as fact. Catch: grade C and a count of reviewers.
- Style preferences listed as defects. Catch: each item names the
  heuristic or the criterion.
- A list of fifty equal items. Catch: severity rank and a top five.
- Reviewers comparing notes mid-way, so the list has one voice. Catch:
  separate sheets until each is done [S13522].
- Severity rated while hunting, so early finds look worse than late
  ones. Catch: a rating pass on the merged list [S13521].
- Treating the review as a substitute for users. Catch: the vendor says
  it cannot replace research [S13522]; send the top five to tests.

## Choosing

- New landing page, no traffic, launch in a week. Fits: this review by
  two reviewers, then five task-visitor runs on the top problems. Does
  not fit: an A/B test (no traffic). Near alternative: a first-click
  test ([first-click](../library/f5/first-click-and-five-second.md)):
  tests one thing only.
- Live shop with a leaking checkout and data. Fits: the funnel read
  first, review of the worst step. Does not fit: a full-site review.
  Near alternative: session replay of that step: shows how, not why.
- Redesign proposal to a client who wants proof. Fits:
  task-visitor runs (no recruiting): five users find most problems in
  research with people, and a number needs 20 or
  more [S13523]. Does not fit: a review alone.
  Near alternative: this review plus a prototype test.
- Mixed Arabic and English page. Fits: this review with the Arabic
  rows, one reviewer per language. Does not fit: a translation check
  alone. Near alternative: the Arabic reader review
  ([Arabic review](arabic-reader-review.md)): language depth only.

## Worked example (fictional)

Daleel Home Care's quote form, one reviewer. Eleven problems logged;
three severity 4: phone rejects +971, shipping-style hidden call-out
fee shown only after submit, no confirmation of reply time. Defects go
to the web-developer; the call-out fee is a price-wording matter for
the performance-lead and the client's signer; the form order becomes
a test only if traffic allows. Labelled "single rating, one reviewer".
