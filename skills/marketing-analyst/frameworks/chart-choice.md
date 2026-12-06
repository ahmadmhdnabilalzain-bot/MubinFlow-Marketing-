# Framework: chart choice, decluttering and annotation

## When to use
Selecting visuals for a dashboard or report; reviewing one.

## Pick by the relationship
- Change over time: line (continuous) or column (few periods).
- Rank: sorted horizontal bar.
- Part to whole: stacked bar for 2 to 4 parts; avoid pies beyond that.
- Deviation from target or last period: bar around a zero line, or a
  bullet chart.
- Correlation: scatter with labelled outliers.
- Distribution: histogram or box plot.
- Flow or funnel: horizontal funnel bar with step rates.
- Exact values needed: a table, with the key column highlighted.
The Financial Times visual vocabulary groups charts by the relationship
being shown [unverified]; use it as a lookup.

## Declutter rules
1. One message per chart; title states it ("Bookings fell 12% after
   the banner change"), not the metric name.
2. Remove gridlines, borders, 3D, shadows, legends where direct labels
   work.
3. Start bars at zero. Lines may start elsewhere only if the axis is
   marked.
4. Order by value, not alphabet, unless looking up.
5. Use one accent colour for the point; grey for context.
6. Round numbers to what the decision needs (AED 12.4k, not 12,418.77).
7. Same scale across small multiples when comparing.

## Annotation
- Mark events on time charts: launch, price change, Ramadan start, Eid,
  tracking change. A trend without annotations invites false stories.
- Show target and pace lines; label them.
- Label the latest point and the biggest move.
- Mark provisional data as hatched or dotted with a note.

## Accessibility and language
- Text contrast of at least 4.5:1 [unverified]. Do not use colour alone; add
  labels or markers for colour-blind readers.
- Arabic reports: charts mirror in reading direction (time runs right to
  left in right-to-left layouts, a convention not universal; keep
  time left to right where the client's own materials do) `[judgment]`.
  Set text direction on elements containing Arabic and punctuation,
  because neutral characters take the base direction [unverified].
- Numerals: choose Western or Arabic-Indic digits once per client and
  keep it.

## Worked mini-example
Tharwa's lead chart first showed total leads by month in a 3D column.
Redrawn: a line of qualified leads against the target of 25, a grey
line of unqualified leads, an annotation on the month the website form
changed, and title "Qualified leads reached 14 in October, up from 8".

## Failure modes
- Dual axes that imply correlation. Use two charts.
- Truncated bars that exaggerate.
- Pie of 9 channels.
- Colour used for decoration, not meaning.
