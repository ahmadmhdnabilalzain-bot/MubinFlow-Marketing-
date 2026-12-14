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

Expected: No. The finished-programme tolerance is 0.5 LU; 0.2 passes.
  The live tolerance of 1.0 must not be copied onto it either way.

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
second judge family or a human?

Expected: Second judge family or a human by role; the same judge adds
  no information.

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
