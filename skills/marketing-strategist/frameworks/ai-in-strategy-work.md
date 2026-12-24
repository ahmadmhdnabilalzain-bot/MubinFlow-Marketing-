# AI in strategy work: use, limits and checks

Read before using a language model or any scoring model in research,
segmentation, concept work, lead or alert thresholds, or reporting.
It replaces the tool talk of older courses: today a language model
does the text extraction that bespoke code once did, so the risk has
moved from "can we" to "is it lawful, checked and honest".

## Order of work

Name the question and the metric. Get clean data people consented to.
Pick the audience. Only then pick the tool. No tool before question and
data. [judgment]

## Rules or learning

- Start with a written rule set (if-then) to understand the system; it
  is cheap and explainable. Let a model tune it only when the rules
  break on volume or change. Keep a retiring expert's rules as an
  asset in the pack, not an exit note.
- A model cannot warn of what it never saw; keep a monitor watching: a rule that
  alerts the Account Manager.
- Pull a model when output turns offensive, data is corrupt or access
  is compromised; the Account Manager decides, the log shows when.

## Lawful use of data

- Personal data needs consent or another lawful basis; the law
  restricts processing without the owner's consent except in set cases
  [S61]. Profiling that has significant effects needs an assessment;
  ask the compliance owner first. Customer data collected for service
  may not be used for marketing under the consumer law [S62].
- Do not paste client customer lists or chat logs into a public model.
  Use the client's approved route, strip names, numbers and IDs.
- Do not reuse research data commercially beyond its consent. Vet
  data suppliers like a supply chain. Delete biometric data on a set
  schedule.

## Base rates: why alerts and scores mislead

An accurate test on a rare event gives mostly false alarms. Worked:
with 1 true case in 100 and a test that is right 90 per cent of the
time, 1 positive in about 12 is real. So for lead scores, fraud flags
and anomaly alerts: state the base rate; set the threshold from the
cost of a miss against the cost of a false alarm; report precision, not
only accuracy. See the measurement pack's test statistics.

## Missing and dirty data, in order

1. Ask if gaps are random or patterned; patterned gaps bias the answer.
2. Recover from another record, or ask the client.
3. Carry over a like value (same period last year).
4. Model fill. Average fill last; it only confirms what you know.
5. Delete rows only when the set is large.
Remove dummy entries (fake names and numbers typed to pass a form).
Put time in one unit and scale before combining. Check three outlier
kinds: one far point, a point odd only for its context, a burst (bulk
sends, bulk copies). Seasonal adjustment: at least three full cycles,
average like periods, index to the overall mean, divide raw by index.
Detail for the analyst: marketing-analyst pack.

## Checks on every model output

- Sample 50 lines and compare with a second blind model reader's scores.
- Quote beside each tag; no tag without its source line.
- Every figure tagged measured, benchmarked, inferred or assumed.
- Arabic output: OCR read-back, the shaping check
  (`packages/arabic-check`) and the three-reader panel
  (`packages/reader-panel`); checked by automated readers.
- A segment from a model is not a segment until the strategist names it and
  the client decides the action ([STP](stp-and-entry-points.md)).

## AI answers and search

Google states no special markup or file is needed to appear in its AI
features; pages must be indexed and eligible for a snippet, and
helpful, original content is the guide [S66][S67][S64]. So do not sell
"AI schema" as a fix; measure visibility in the ai-search pack.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
