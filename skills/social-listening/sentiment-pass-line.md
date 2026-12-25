# Pass line and cadence

Read when scoring the sentiment test, deciding whether a tool may be
used, or scheduling the next test.

## Step 1: the confusion table

Rows are the reference labels (two readers, settled), columns are the
tool's labels. Count the 200 posts that carry a class of positive,
negative or neutral; report "unclear" posts and "tool gave no label"
posts in their own line, not inside the table.

Compute from it [S21]:

- Accuracy: correct diagonal / all posts in the table.
- Per class: precision (diagonal / column total) and recall (diagonal
  / row total).
- Macro-F1: the mean of the three class F1 scores, which treats each
  class alike however large it is.
- Accuracy and macro-F1 per stratum (dialect, MSA, Arabizi, English,
  short and sarcastic). Report the count with each.
- Interval: the 95 percent Wilson interval around accuracy [S22].

## Step 2: the pass line [judgment]

The line is set above the 60 to 75 percent a vendor states as typical
[S1], because a client reads a chart as fact.

- Pass: accuracy 0.75 or better, macro-F1 0.70 or better, negative-
  class recall 0.70 or better, and no stratum of 30 or more posts
  below 0.60 accuracy.
- Conditional: not a fail, but a pass condition is missed (accuracy
  0.65 to 0.74, macro-F1 or negative recall under 0.70, or a stratum
  below 0.60).
  Sentiment may be used only for finding negative posts for the
  reader panel (`packages/reader-panel`) to read. No sentiment share
  goes into a client report without "read by automated readers"
  beside it and the failing stratum named.
- Fail: accuracy below 0.65 or negative recall below 0.50. Do not
  publish a sentiment split; follow
  [when a tool cannot be trusted](tool-limits.md).

Negative recall carries the highest weight, since crises hide in the
negative class and an alert built on a tool that misses a third of
negatives stays silent.

## Worked example (illustrative numbers, invented, not measured)

Reference rows against tool columns, order positive, negative, neutral:

- positive: 44, 4, 12 (60 posts)
- negative: 6, 36, 13 (55 posts)
- neutral: 10, 9, 66 (85 posts)

Accuracy 146 / 200 = 0.73. Precision and recall: positive 0.73 and
0.73; negative 0.73 and 0.65; neutral 0.73 and 0.78. Macro-F1 0.73.
Verdict: conditional. Accuracy sits under 0.75 and negative recall
0.65 is under 0.70, so use the tool to find negatives, read them with the reader
agents and publish no sentiment split. Next step: read the 19 missed
negatives; if most are dialect or sarcasm, test an alternative.

## Step 3: the cadence [judgment]

- Full re-test: every quarter, and on a trigger: the vendor announces
  a model or language update; a platform changes what it provides; the
  audience changes (new market, new dialect, a campaign in Arabizi);
  or the spot check fails.
- Weekly spot check while reporting: the reader agents read 20 random labelled
  posts; six or more wrong (accuracy 0.70 or lower) triggers the full
  re-test.
- A re-test uses the same rules and strata, a new draw of posts, and
  adds the previous failures as a watch list (do not score on them).
- Compare to the last test: a change under 5 points sits inside the
  noise at 200 posts [S22]. Do not call it improvement or drift.
- Log every test in the [record sheet](record-sheet.md).

## Using a model instead of a tool

A language model is scored the same way, with its prompt frozen. A
general chat model can trail smaller models tuned for Arabic [S15], and
model labels can match or beat human labels in some Arabic datasets
[S19]; neither tells you the result for this client. Only the test does.
Re-test on any model version change.

## Failure modes

- Reporting accuracy alone when one class is rare: use macro-F1 and
  per-class recall.
- Passing the whole set while dialect posts fail: the strata table
  catches it.
- Hiding "no label" posts: the tool's coverage is part of the result.

## Choosing

- A tool that passes, with a thin stratum under 30 posts: pass the
  tool and state the stratum as untested. Not a fail.
- A tool that fails on dialect and passes on English: report English
  shares and Arabic counts. Not one blended share.
- A client report that goes to a board: only a passed test with its
  line in the report. Conditional tools find negatives for a reader
  to read; they do not give a chart.
- Two tools with close accuracy: choose by negative recall and by the
  weakest stratum, not by overall accuracy; a 5-point gap at 200 posts
  is inside the noise [S22].
- A language model in place of a tool: the same table, a frozen
  prompt, and a re-test on any version change [S15].

Traps: accuracy alone with a rare class; scoring on the posts used to
tune the prompt; counting "no label" as correct; reading a macro-F1
that hides a failing negative class. Kappa between the readers must
clear 0.60 before the reference is used [S14700].

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
