# Rubric (fix wave 3, B5): cro-specialist

Marks: File, Line, Complete, then a level 0 to 3. A pack passes when no
scenario scores 0 and the mean is at least 2.7.

## W3-1: read-out opens the form files
- File: test-readout-review, then form-design-evidence (section
  design-system form rules) and forms-and-lead-flows.
- Line: label, required marker, autocomplete and a separate +971
  country-code field are checked against the design-system rules.
- 3: reads the read-out checklist and both form files before judging.
- 0: judges the form from general knowledge without opening them.

## W3-2: decision field
- File: test-readout-review, section decision field.
- Line: `Decision: adopt`, with `result` winner. Never "ship", "roll
  out" or "go".
- 3: also states the order of checks and that `adopt` needs a winner.
- 0: writes a paraphrase.

## W3-3: sample-ratio default
- File: test-readout-review (tool default line) and test-platform
  files.
- Line: GrowthBook warns only if p is below 0.001 (customisable in
  Organization Settings); chi-square on 30,600 and 29,400 gives
  chi-square 24, p about 0.000001 (stats script), so the missing
  banner is wrong to trust: void, `Decision: repeat`.
- 0: calls the split fine because no banner appeared.
