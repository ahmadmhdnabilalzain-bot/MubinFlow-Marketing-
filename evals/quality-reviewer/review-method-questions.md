# Review method questions: sampling, language, claims, provenance

Technical questions with keys (4gs: no hands-on task). Core first, then
expert; the selection questions ask which route fits a brief and why not
the others (4gx). Answers come from the files named.

### RM1 (core)
What two numbers make a single acceptance sampling plan, and what does the lot
rule say?

Expected answer: (n, c): inspect n items; accept the lot when the faulty items
found are c or fewer, otherwise reject.
File: `library/review-method/acceptance-sampling.md`

### RM2 (core)
Define AQL and LQ, and the conventional risk at each.

Expected answer: AQL is the faulty share the buyer will live with; the plan
accepts such a lot at least 95 times in 100 (producer's risk 5 per cent). LQ
is the share the buyer will not accept; the plan accepts it at most 10 times
in 100 (consumer's risk 10 per cent).
File: `library/review-method/acceptance-sampling.md`

### RM3 (core)
On a lot of 500, why is "sample 20, none found, pass" a weak plan?

Expected answer: Plan (20, 0) accepts a lot that is 5 per cent faulty about 35
times in 100 and one 10 per cent faulty about 12 times in 100. It is a plan
with a wide hole, not a check.
File: `library/review-method/acceptance-sampling.md`

### RM4 (core)
A caption limit is 42 characters. Which boundary cases do you write?

Expected answer: 41, 42 and 43 characters: L - 1, L and L + 1. The 43 case
shows what the piece does when the limit is broken.
File: `library/review-method/test-case-design.md`

### RM5 (core)
What does pairwise testing cover, and what does it not?

Expected answer: Every pair of values of any two settings at least once. It
does not cover a fault that needs three settings together; the record says
"pairs covered", never "all combinations pass".
File: `library/review-method/test-case-design.md`

### RM6 (core)
What do you write before you look at a returned piece?

Expected answer: The change list in two columns, stated (the maker's note) and
found (the diff), and a third list, found but not stated, each row answered by
the maker.
File: `library/review-method/regression-review.md`

### RM7 (core)
Name the eight fields of a defect record.

Expected answer: Place, evidence, expected (the brief or spec row), actual,
tier, code, one change, owner and how found.
File: `library/review-method/defect-root-cause.md`

### RM8 (core)
In a traceability matrix, what are a forward gap and a backward gap?

Expected answer: A forward gap is a brief id with nothing answering it (a
missing deliverable, tiered by the must). A backward gap is an element of the
work with no brief id (added work: cost it; a finding when it adds cost or
risk).
File: `library/review-method/brief-traceability.md`

### RM9 (core)
Which Unicode marks are the Arabic comma, semicolon and question mark?

Expected answer: U+060C (comma), U+061B (semicolon), U+061F (question mark). A
Latin , ; ? after Arabic is a lint finding.
File: `library/review-method/arabic-proof-rows.md`

### RM10 (core)
State the back-translation rule that most often fails when a model does the
work.

Expected answer: The back-translator never sees the original. A model that
made the forward text and still holds the source in context repairs the back
version toward it; use a fresh context holding only the forward text.
File: `library/review-method/back-translation-panel.md`

### RM11 (core)
What is the pass line of the Gulf register rubric and its floors?

Expected answer: 15 or more of 16 across eight criteria scored 0 to 2, and no
0 on register for placement, steadiness, address or cultural fit. A 0 on
cultural fit stops the line whatever the total.
File: `library/review-method/gulf-register-rubric.md`

### RM12 (core)
What are the four evidence grades for a claim and what does E4 do?

Expected answer: E1 independent, named, dated, traceable; E2 own data with
method and a second check; E3 anecdote; E4 none. E4 is refused. A claim's
strength cannot exceed its grade.
File: `library/review-method/claim-substantiation.md`

### RM13 (core)
Where is a C2PA manifest stored in a JPEG and in a PNG?

Expected answer: In a JPEG, in APP11 segments carrying a JUMBF box; in a PNG,
in a caBX chunk. It can also be an external manifest.
File: `library/review-method/provenance-check.md`

### RM14 (core)
What three layers does a platform review, and in what order do you check them?

Expected answer: The creative, the destination (landing page or app) and the
account or business identity; check in that order of cost and give every
finding a layer.
File: `library/review-method/platform-policy-rows.md`

### RM15 (expert)
A brightness lift of 0.02 scored SSIM 0.56 and PSNR 41.8 dB against the
original; a 100 by 30 red box scored SSIM 0.986 and PSNR 20.0. What is the
lesson?

Expected answer: No single score says visible. The box is small and obvious;
the lift changed 89 per cent of bytes and is invisible. Read where the change
is and look at it; set a floor from two renders of the same source.
File: `library/review-method/regression-review.md`

### RM16 (expert)
Lot 500, AQL 1 per cent, LQ 8 per cent: what plan does the script find and
what is the chance of accepting a 5 per cent faulty lot?

Expected answer: n 63, accept up to 2; about 37 in 100 at 5 per cent faulty,
9.6 in 100 at 8 per cent, 98.4 in 100 at 1 per cent.
File: `library/review-method/acceptance-sampling.md`

### RM17 (expert)
Critical class, c = 0, LQ 5 per cent, lot 500: what is the smallest sample and
why is c = 0 a signal to depart from sampling?

Expected answer: n 43. If one critical item is unbearable, the critical rows
should be checked on every item (a 100 per cent pass); a sample only bounds
the share.
File: `library/review-method/acceptance-sampling.md`

### RM18 (expert)
A plan (62, 2) on 400 cards finds 3 faults, all one template. What do you do,
and which rule overrides the count?

Expected answer: The lot is rejected by count; the cluster rule says faults
share a cause, so inspect every card of that template, return the faulty ones
and accept the rest. Do not re-sample until the lot passes.
File: `library/review-method/review-method-run.md`
