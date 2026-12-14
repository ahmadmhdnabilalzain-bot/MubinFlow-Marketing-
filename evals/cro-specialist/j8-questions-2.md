# Questions J8 part 2: cro-specialist unit J8

Answer from the pack alone. Each shows the expected answer and the file.
Sources are dated 2026-12-14. Expert items are marked (expert).
Selection items are marked (selection).

### Q21
What is the most common and severe cause of SRM per GrowthBook?

Expected: Assignment and tracking decoupled; fire the exposure event from the
  backend at assignment.

File: library/j8/sample-ratio-diagnosis.md Diagnosis in order

### Q22 (expert)
Phone arm short in the variant, and only in a social app's in-app browser.
  Cause and fix?

Expected: The variant script is blocked there so assignment never fires. Move
  assignment to the server, relaunch, discard the earlier lift.

File: library/j8/sample-ratio-diagnosis.md Worked case

### Q23 (selection)
Variant is short for a below-the-fold test. Server assignment or activation
  metric?

Expected: Activation metric: backend exposure is the denominator, and a front
  event marks who saw the part.

File: library/j8/sample-ratio-diagnosis.md Choosing the remedy

### Q24 (expert)
May you drop the odd segment to make the ratio pass?

Expected: No; that is a new analysis, labelled exploratory, and the
  headline result is not fixed by it.

File: library/j8/sample-ratio-diagnosis.md Choosing the remedy

### Q25
What is the primary metric of a B2B page?

Expected: A qualified enquiry accepted by sales, not a form fill.

File: library/j8/b2b-pages.md Decision rule

### Q26 (expert)
Fills rise and accepted enquiries fall after a shorter form. Verdict?

Expected: A loss. The accepted share is a guardrail; stop.

File: library/j8/b2b-pages.md Measuring a long cycle

### Q27 (selection)
A B2B page has 120 enquiries a month. Run an A/B test?

Expected: No. Use before-and-after with a stable source mix or one campaign
  page; traffic is too low for most tests.

File: library/j8/b2b-pages.md Choosing the test

### Q28
How is activation defined for a SaaS client?

Expected: The first action that predicts retention, taken from the client's
  data with a window, before any sign-up page change.

File: library/j8/saas-activation.md Define activation from data

### Q29 (expert)
Why is the activation event only a lead until tested?

Expected: The retention gap is correlation; a test that prompts the action
  and reads retention confirms it.

File: library/j8/saas-activation.md Define activation from data

### Q30 (selection)
Busy staff use the tool a few times a week. Tour or pull help?

Expected: Pull help; tutorials interrupt and are forgotten. Test a tour
  against it before building either.

File: library/j8/saas-activation.md Choosing

### Q31
Which store assets can the stores' own tests change?

Expected: Graphics and (Play) text for listings; Apple tests icon,
  screenshots and previews, up to three treatments. Name and keywords are
  not listed as testable; change those before and after.

File: library/j8/listing-tests.md What each store allows

### Q32 (expert)
A localised Arabic screenshot exists in Google Play. Who sees the default
  graphics experiment?

Expected: Users viewing that language are excluded; test Arabic as its own
  experiment and do not read one result as the other's.

File: library/j8/listing-tests.md What each store allows

### Q33
Order of work for cart recovery on a store?

Expected: Read reasons, fix causes, save the cart, offer a chosen way out,
  and only last an exit overlay.

File: library/j8/cart-recovery-on-site.md Order of work

### Q34 (expert)
Why is a foreign cart abandonment average not the client's rate?

Expected: It is an average of studies outside the UAE; take the store's own
  carts against orders by device on the day.

File: library/j8/cart-recovery-on-site.md Know the base

### Q35 (selection)
Thin-margin luxury store, cart overlay with a discount. Fit?

Expected: No. A discount overlay does not fit; fix causes and use a saved
  cart, with a holdout if any discount is tried.

File: library/j8/cart-recovery-on-site.md Choosing

### Q36
Name the five steps of the programme scale.

Expected: Ad hoc, repeatable, governed, learning, embedded. It is the pack's
  own scale; Speero's page could not be read.

File: library/j8/programme-management.md The scale

### Q37 (expert)
Why sum wins at the interval's low end?

Expected: Points overstate value; low ends avoid double counting and novelty
  fade. Use a holdout of 5 to 10% for a quarter.

File: library/j8/programme-management.md Report value honestly

### Q38
What win rate should a programme plan for, and what does 70% suggest?

Expected: About one win in three; 70% suggests tests are too safe or reported
  loosely.

File: library/j8/programme-management.md Velocity

### Q39 (expert)
Same five ideas under PIE, ICE and PXL: which idea ranks first under each?

Expected: Headline under PIE, phone-number fix under ICE, WhatsApp button
  under PXL; read the disagreement and check evidence.

File: library/j8/prioritisation-models.md Same five ideas

### Q40 (selection)
Five-person agency, a backlog of 30 one-line fixes, no research. Which model?

Expected: ICE (multiplied form to punish unproven ideas); PXL fits only when
  research sits behind the ideas.

File: library/j8/prioritisation-models.md Choosing
