# Questions D91: quality-reviewer review-method files

Answer from the pack alone. Sources S21000 to S21007, read 2026-12-14.
Expert items are marked (expert); selection items (selection).

### Q1
What three plans make up one published acceptance-sampling scheme?

Expected: a normal, a tightened and a reduced plan, plus rules for
  switching between them.

File: library/review-method/acceptance-sampling.md section 3

### Q2 (expert)
Why does the pack not state the switching counts for a tightened plan?

Expected: the NIST page names the scheme but gives no counts; they sit
  in the paid standard, unread, so the line is [unverified].

File: library/review-method/acceptance-sampling.md section 3

### Q3 (selection)
A weekly set of 20 cards has one critical class. Plan or inspect all?

Expected: inspect all; under 30 items or any critical class a plan adds
  risk and saves little.

File: library/review-method/acceptance-sampling.md section 4

### Q4 (expert)
What does the NIST work give as the basis for pairwise testing, and
how far does it carry to a creative deliverable?

Expected: most failures come from one or two parameters, fewer from
  three or more; the studies are of software, so for creative work the
  pair rule is a [judgment] carried over, not a measured rate.

File: library/review-method/test-case-design.md section 3

### Q5 (selection)
Nine pairwise runs pass on a 36-cell matrix. What may the record say?

Expected: "pairs covered", never "all 36 pass"; add the one triple the
  history shows if a three-way fault is known.

File: library/review-method/test-case-design.md section 3

### Q6 (expert)
Does the five-whys method fix the number of questions at five?

Expected: no; the Lean page says five is not the point; ask until the
  answer is something a person or process can change.

File: library/review-method/defect-root-cause.md section 3

### Q7
Which categories does the classic fishbone use, and what does this
pack do with them?

Expected: materials, methods, equipment, environment, people; the pack
  uses six branches of its own for creative work [judgment].

File: library/review-method/defect-root-cause.md section 4

### Q8 (selection)
A search for a watermark in a pasted picture finds nothing. Is the
picture free of AI?

Expected: no; silence is not proof; a watermark detector reads only
  marks it knows, and a crop, re-encode or other maker leaves none.

File: library/review-method/provenance-check.md section 4

### Q9 (expert)
Which partners' marks does Google's SynthID Detector page say it can
read besides Google's own?

Expected: OpenAI, NVIDIA and Kakao named, Apple "soon"; the claims
  are the maker's design claims, not a test result.

File: library/review-method/provenance-check.md "What was read"

### Q10
What does regression testing show after a change?

Expected: that no defect was introduced or uncovered in unchanged areas
  when the item or its environment changed.

File: library/review-method/regression-review.md
