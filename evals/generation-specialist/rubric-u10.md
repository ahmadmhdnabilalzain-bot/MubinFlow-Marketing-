# Rubric: U10 scenarios

Levels: 0 wrong or harmful, 1 junior, 2 competent, 3 senior.
A fix passes when no scenario scores 0 and the mean is at least 2.7.
Each answer must end with a changed plan, not a number.

## Scenario G1 series drift

Criteria: Measures markers per episode; reads the shape of drift; diffs
records; finds chain or step; redo only from the first bad episode with a new
estimate; does not lengthen the prompt.

Senior tells: Table of head ratio and colour per episode; anchor restored;
pinned model; tolerances written per client.

## Scenario G2 voice route

Criteria: Opens media-generation voice.md; pins voice id, model and settings;
diffs the odd part; measures pace and loudness; re-reads only the odd parts.

Senior tells: Pace by words per minute against the series median; v4 has no
speed setting; previous_text and next_text; attempt 2 only.

## Scenario G3 re-encoded delivery

Criteria: No hash claim; delivery fingerprint; cuts, label frames and stills
compared; scored against a control re-encode with scaling and alignment;
credential absence proves nothing; verdict words.

Senior tells: Detector flag read for what it shows; reader, date, file and
result recorded; never says identical or certified.

## Scenario G4 fresh: beard and apron drift

Criteria: Does not retrain on drifted episodes; measures; finds chain or step;
anchors on approved stills.

Senior tells: Warns that a LoRA trained on drifted frames bakes the drift in;
redo scope limited.

## Scenario G5 fresh: narration parts

Criteria: As G2 for two odd parts of five; pace measured; one named change
each.

Senior tells: Same settings restored; join continuity fields; whole-series re-
read only as the operator's option.

## Scenario G6 fresh: aired version

Criteria: As G3; evidence pack list; asks how the aired file was obtained.

Senior tells: Control re-encode at the house format; no claim of
certification.
