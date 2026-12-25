# D27 questions: gemini, part 2

Files deepened on 2026-12-14. Q5 to Q10 are expert; (select) marks
selection questions.

### Q1
Which sampling parameters are ignored on Gemini 4 and 3.6 and later?

Expected answer: `temperature`, `top_p` and `top_k`; deprecation
warning headers now, 400 in a future release. Remove them.
File: `errors-and-recovery.md`

### Q2 (select)
403 `FREE_TIER_VERIFICATION_REQUIRED` on a new key: new key or billing?

Expected answer: billing or device verification; eligibility is judged
per project, so a new key in the same project does not help.
File: `errors-and-recovery.md`

### Q8 (expert)
A client asks "prove it is not AI". Answer?

Expected answer: the raw files and the record of how it was made; a detector
cannot prove that; "not found" never proves a file is real. File: `synthid.md`

### Q9 (expert)
Free-tier key "just for a test" with client footage: allowed?

Expected answer: never; unpaid services use content to improve
products and human reviewers may read it; paid tier, project billed.
File: `terms-and-rights.md`
