# Questions D37: quality-reviewer depth pass, continued

Answer from the pack alone. Sources S15610 to S15612 and S39, read
2026-12-14. Expert items (expert); selection items (selection).

### Q1
What contrast ratio does body text need, and what is exempt?

Expected: 4.5 to 1 (3 to 1 for large-scale text); decoration, inactive
  components and logotypes have no requirement.

File: frameworks/accept-rows.md Thresholds

### Q2 (expert)
A row asks "contrast 4.5" for a toggle icon. What is wrong?

Expected: Interface parts and graphics need 3 to 1; the row asks too
  much and should be corrected before money moves.

File: frameworks/accept-rows.md Thresholds

### Q3 (selection)
Which row type for (a) integrated loudness, (b) whether the product
holds in motion?

Expected: (a) a measured row with a meter; (b) a viewer row; a viewer
  row is not used for a figure.

File: frameworks/accept-rows.md Choosing

### Q4 (expert)
A finished film measures -22.8 LUFS against a -23 target. A reviewer
fails it for being 0.2 high. Right?

Expected: No. R 128 allows 0.2 LU for QC meter error, so 0.2 passes.
  The 1.0 LU for live must not be copied onto a recorded film.

File: frameworks/accept-rows.md Thresholds

### Q5
What biases does a model judge show?

Expected: Position, verbosity and self-enhancement bias; agreement with
  humans above 80 per cent.

File: frameworks/blind-comparison.md Rules

### Q6 (expert)
A model's verdict flips when the order swaps. What is the result?

Expected: A tie, not a win; swapped order is mandatory.

File: frameworks/blind-comparison.md Rules

### Q7 (selection)
The comparison is within one point. Another run of the same judge, or a
second judge family?

Expected: A second judge family; the same judge adds no information and
  no human judge is used.

File: frameworks/blind-comparison.md Choosing

### Q8 (expert)
A fault is in one asset in ten. A sample of five assets: how likely is it
to be seen, and what follows for the review?

Expected: About 41 per cent. So the critical list runs on every asset;
  the sample serves only the full rows.

File: playbooks/sample-in-bulk.md What a sample sees

### Q9 (selection)
A lot of eleven assets. Sample, or review all?

Expected: Review every asset on the full rows; a sample would be most of
  the lot. Sampling is for 20 or more.

File: playbooks/sample-in-bulk.md Choosing

### Q10
What are the Lighthouse performance weights, and what do they not prove?

Expected: FCP 10, SI 10, LCP 25, TBT 30, CLS 25; one lab run is not a
  pass; pass is the 75th percentile of field data.

File: playbooks/review-a-website.md Numbers behind the lines

### Q11 (selection)
A booking page with no field data and a portfolio site with 3D arrive.
What does each verdict weigh first?

Expected: Booking page: speed, forms and keyboard walk, `held: no field
  data`. 3D site: the idea and the fallback first, numbers second.

File: playbooks/review-a-website.md Choosing

### Q12 (expert)
A picture ships as a thumbnail and has a drawn word the size of a grain.
Refuse?

Expected: Yes; drawn words are critical at any size, though other faults
  are judged at the size used.

File: playbooks/accept-a-picture.md Traps

### Q13 (expert)
A clip is clean for 2 seconds; the beat needs 4. Accept with a range?

Expected: No; a range shorter than the beat cannot be used. Refuse with
  one change or take the fall-back.

File: playbooks/accept-a-shot.md Traps

### Q14 (selection)
Hero film release versus a routine post: how many judges and families?

Expected: Routine: 3 model judges. Release: 5 judges from two families,
  with a ringer in one lineup in ten.

File: playbooks/run-a-blind-comparison.md Choosing

### Q15 (expert)
Two faults in one attempt and no single change cures both. What does the
refusal say?

Expected: Names both with places, says which governs and takes the
  fall-back rather than spend attempt 2 on a one-fault cure.

File: playbooks/write-a-refusal.md Choosing

### Q16 (selection)
Fine text keeps failing in a shot. Reword the request, change the shot,
or retry?

Expected: Change the shot or take the fall-back; a family the model
  cannot make reliably repeats under rewording.

File: playbooks/write-a-refusal.md Choosing

### Q17 (expert)
Tools run slower than planned with hours left. What is cut?

Expected: From the bottom of the rank (flat lay); never drawn words,
  Arabic or hero assets, never the critical list.

File: playbooks/review-under-deadline.md Choosing

### Q18
How many assets before a share carries an interval?

Expected: Five; under five, counts only.

File: playbooks/first-attempt-share.md Choosing

### Q19 (expert)
The share is 0.97 over 30 assets. Praise?

Expected: No; audit for a rubber stamp first (kappa on a sample, late
  faults at the film audit).

File: playbooks/first-attempt-share.md Choosing

### Q20 (selection)
A retargeting film and a cold paid film: where does the review weigh
hardest in each?

Expected: Cold: frame one, first two seconds, sound-off. Retargeting:
  the middle's promise and the call to action.

File: playbooks/hook-and-journey.md Choosing

### Q21 (expert)
A platform's label page will not render today. What goes in the row?

Expected: `not checked`; hold that platform, release the others; never
  write an action from memory.

File: playbooks/label-the-piece.md Choosing

### Q22 (expert)
7 assets, AED 52 an attempt, first-attempt share 0.7, budget AED 700.
Ceiling, expected, near-worst, and the verdict?

Expected: Ceiling 728, expected about 473, near-worst about 624 (5
  redos). Ceiling is over the money: return the plan.

File: frameworks/expected-spend.md Checked

### Q23 (selection)
Plan of three assets with one hard asset. Price by average share?

Expected: No; price the hard asset on its own share; under five assets
  give counts, not a rate.

File: frameworks/expected-spend.md Choosing

### Q24 (expert)
A clean, fault-free attempt has flat light. Accept?

Expected: Refuse naming the quality against an accept row; free of
  faults is not the bar.

File: frameworks/the-bar-at-the-reviewers-desk.md Choosing

### Q25 (expert)
How many different lineups of four references does a set of 10 give, 20?

Expected: 210 and 4,845; so film sets repeat sooner and retire sooner.

File: frameworks/reference-sets.md Checked

### Q26 (selection)
Thin sector, new client. Build the set from which half first?

Expected: The sector half, then craft leaders from any field; never
  below the table's count, or the result is provisional.

File: frameworks/reference-sets.md Choosing

### Q27
How does a model judge go wrong in a lineup?

Expected: It prefers the answer in a given position, a longer answer and its
own kind of work; hide owner and order and score each piece alone.

File: frameworks/blind-comparison.md Why blind

### Q28 (expert)
A brand pairing fails 4.5 to 1 body-text contrast. Which wins?

Expected: Accessibility outranks the pairing for text; logotypes are
  exempt; a guideline-versus-law conflict is routed, not chosen.

File: frameworks/brand-conformance.md Choosing

### Q29 (expert)
Kappa for two reviewers on 20 units: 14 both accept, 2 both refuse, 3
and 1 split. Value, and what next?

Expected: About 0.385, under 0.6; fix the rows first, then the tiers;
  look at the four disagreements against the critical list.

File: frameworks/evidence-and-sampling.md Checked

### Q30 (selection)
Share from four assets, from twenty, and two reviewers at accept rate
0.95. What does each get?

Expected: Four: count only. Twenty: Wilson interval. Reviewers: kappa
  misleads at 0.95; draw 8 or more refused or doubtful units.

File: frameworks/evidence-and-sampling.md Choosing

### Q31
Why can a site have no field data on launch day?

Expected: The dataset holds only publicly discoverable origins and
  pages with enough visitors; give lab only and a script reporting to
  the client's analytics.

File: frameworks/field-data-after-launch.md Read today

### Q32 (selection)
Good average LCP but a bad 75th percentile on the Arabic mobile pages.
Which governs?

Expected: The 75th percentile, per edition and device.

File: frameworks/field-data-after-launch.md Choosing

### Q33 (expert)
A headline Arabic is too wide for the lockup. Add tatweel?

Expected: No; change the size or the line. One drawn swash is allowed;
  typed tatweel to match Latin width is a stop. Excess kashida gives
  uneven colour.

File: frameworks/arabic-letterforms.md Read today

### Q34 (expert)
An Arabic page sets direction in CSS only. Which row fails and what
is the one change?

Expected: Row 1; put `dir="rtl"` on the root element; base direction
  is not set by CSS.

File: frameworks/arabic-edition-rows.md Choosing

### Q35 (selection)
A consent exists for a voice recording but not for synthesis. Proceed?

Expected: No; `not on file` for this use; the stop holds; use a
  different voice described by its qualities.

File: frameworks/voice-and-likeness-stop.md Choosing
