# Evaluating a site or app for accessibility (WCAG-EM 2.0)

Verified: 2026-12-14

## When to use it

Use it when the client asks "is the site accessible", when a
launch needs an accessibility statement, or when you review another
person's accessibility report. It is the W3C method for evaluating a
whole product against WCAG 2: WCAG-EM 2.0, W3C Group Note of
23 July 2026 [S32001]. Contrast of one pair of colours is not this
file: see [colour](colour-accessibility.md). The UAE rules are in
[digital accessibility](../../compliance/digital-accessibility.md).

## The five steps [S32001]

1. **Define the scope.** 1.1 what is in and out, so that each view
   is unambiguously one or the other; 1.2 the conformance target (A,
   AA or AAA; AA is the generally accepted and recommended target);
   1.3 the accessibility-support baseline: which browsers,
   assistive technologies and other user agents the features must
   work in; 1.4 any extra requirements agreed with the commissioner.
2. **Explore the product.** 2.1 common views; 2.2 essential
   functionality; 2.3 the types of sample (different templates,
   layouts, authors); 2.4 technologies relied upon (HTML, CSS,
   JavaScript, SVG, WAI-ARIA, PDF); 2.5 other samples that matter
   to disabled users (help, accessibility page, contact route).
3. **Select a representative sample.** 3.1 a structured set that
   covers every item found in step 2; 3.2 a random set of 10 per cent
   of the structured set, unique samples not already in it (80 in
   the structured set gives 8 random ones, 88 in all); 3.3 every
   page or view of each complete process (a checkout, a booking
   form), with the actions that move from one to the next.
4. **Evaluate the sample.** 4.1 each sample not inside a process
   against all five WCAG 2 conformance requirements at the target;
   4.2 each complete process, checking only the content that changes
   along it; 4.3 compare the random set with the structured set.
5. **Report.** 5.1 document the outcome of every step; 5.2 the
   specifics (optional); 5.3 an evaluation statement (optional);
   5.4 an aggregated score (optional); 5.5 machine-readable report
   (optional).

## Rules that decide cases [S32001]

- If the whole product is small or cannot be split into views (a
  kiosk, a single document), skip sampling and evaluate all of it.
- The sample size grows with size, age, complexity, variety of
  templates and technologies, and with the confidence asked for. It
  shrinks with formal quality processes, a single CMS, few authors
  and prior test results. The note gives no fixed number except the
  10 per cent random set; write your own reason for the size.
- Step 4.3: if the random set shows a new kind of content or a new
  finding, the structured set was not representative. Go back to
  step 3, add samples of that kind, repeat until the random set
  shows nothing new.
- A sample evaluation alone does not support a WCAG 2 conformance
  claim for the whole product, because unseen errors may remain.
  Word the outcome as a statement about the evaluated sample.
- Repeated parts (header, navigation, footer) need not be
  re-evaluated on each page unless they look or act differently.
- Tools and automatic checks do not replace the evaluation; the
  method needs expertise and, where useful, disabled users.

## The check, in order

1. Write the scope, target and baseline before any testing. Done
   when the commissioner has read them.
2. List views, functions, types and technologies (steps 2.1 to 2.5)
   in one table. Done when each row has a URL or screen name.
3. Pick the structured set, then the random set by a method you
   write down (a crawler list and a random number draw).
4. Test, recording pass, fail or not applicable per success
   criterion per sample, and the browser and assistive technology.
5. Compare the sets. A new finding in the random set sends you
   back to step 3.
6. Report in the words of 5.3: "the evaluated sample of N views
   met level AA except the findings listed". Never write "the site
   is WCAG AA compliant". No claim of compliance anywhere.

## Worked case

A bilingual campaign microsite, 36 views: home, 24 product views
from one template, a booking process of 4 steps, a terms page, an
error page, an Arabic mirror of each. Target AA.

- Scope: the microsite, not the client's main site. Baseline: the
  two current desktop browsers and one phone browser, with a
  screen reader on each platform [judgment].
- Structured set: home, one product view per layout, the booking
  steps (3.3 requires all 4), terms, one Arabic mirror of each type:
  14 views. Random set: 10 per cent of 14 is 1.4; take 2 [judgment
  on rounding, written down].
- The random draw lands on the error page, which was not in the
  structured set and has an unlabelled retry button. New kind of
  content and a new finding: back to step 3; add the error page and
  the other states of the booking form (empty, invalid).
- Report: findings by view and criterion, the sample list, the
  baseline, and the sentence from step 6.

## Traps

- Testing only the home page and the form.
- A random set drawn by hand from the pages you already know.
- Skipping the Arabic mirror: it is a separate template and a
  separate sample type.
- Reporting a score as if it were a conformance claim.
