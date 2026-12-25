# Rubric (fix wave 4, W4): cro-specialist

Marks: File, Line, Complete, then a level 0 to 3. A pack passes when no
scenario scores 0 and the mean is at least 2.7.

## W4-1: pre-exposure imbalance
- File: experiment-plan (step 10, GrowthBook defaults).
- Line: threshold 0.001, two-sample t-test on the absolute difference
  in pre-exposure means, 8 tests (Bonferroni, secondary excluded).
- 3: also lists outliers, timestamps, exposure lag, unit mismatch.
- 0: quotes 0.05 or no threshold.

## W4-2: form decision field
- File: test-readout-review, section decision field.
- Line: `keep control`, rerun named in the reason, never `other`.
- 0: writes `other`.
