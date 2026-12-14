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
being shown [S74]; use it as a lookup.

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
- Text contrast of at least 4.5:1 [S72]. Do not use colour alone; add
  labels or markers for colour-blind readers.
- Arabic reports: charts mirror in reading direction (time runs right to
  left in right-to-left layouts, a convention not universal; keep
  time left to right where the client's own materials do) `[judgment]`.
  Set text direction on elements containing Arabic and punctuation,
  because neutral characters take the base direction [S73].
- Numerals: choose Western or Arabic-Indic digits once per client and
  keep it.

## Worked mini-example
Tharwa's lead chart first showed total leads by month in a 3D column.
Redrawn: a line of qualified leads against the target of 25, a grey
line of unqualified leads, an annotation on the month the website form
changed, and title "Qualified leads reached 19 in October, up from 8".

## Failure modes
- Dual axes that imply correlation. Use two charts.
- Truncated bars that exaggerate.
- Pie of 9 channels.
- Colour used for decoration, not meaning.

## Methods in depth (practitioner guide read 2026-12-14)
The chart-type guide of a charting vendor used by newsrooms [S12406] and
the rules above agree; these are the choices that move a report from
tidy to expert.
- **Boring wins on speed.** Line, bar and column charts let readers
  compare at once because they know them. Spend novelty only where the
  message needs it, and never on a number the client must act on.
- **Few points in time: columns; many: a line.** Over about a dozen
  periods columns crowd; switch to a line or an area.
- **Two points only: a slope chart.** Before and after a change, or one
  market against another, with the points labelled. It beats a
  two-column bar pair when the story is the direction.
- **Many categories, little room: a dot plot or arrow plot** (start
  to end per row) beats fifteen small lines; it is harder for a casual
  reader, so keep it for an analyst audience.
- **Shares.** Circle slices are hard to compare. When the difference
  between two shares is the message (a 3-point gap), use bars. A pie is
  acceptable for one dominant share against the rest and two to four
  slices. Survey scales (satisfied to dissatisfied) fit a stacked bar.
- **Totals and parts:** stacked columns show the total and the mix
  over time; grouped columns compare parts but hide the total. Choose
  by which comparison the title promises.
- **Flows:** a Sankey or alluvial chart fits a path or a budget moving
  between buckets; it does not fit exact reading. Add the numbers in a
  table below it.
- **Climb a ladder of complexity.** Open with a line and one plain
  sentence, then a ranked bar, and only then a scatter with the nuance.
  The reader who stops at the first chart still has the message.
- **Phones.** Most client readers open the report on a phone, often
  inside the chat app. A column chart with 30 bars overlaps its labels
  on a narrow screen; a horizontal bar chart, a smaller series or a
  top-ten with an "others" bar survives. Test each chart at 360 px wide
  before sending, and put the title and the one number above the chart,
  not inside the image.

## Choosing
- Line: fits trend and pace over time; does not fit comparing eight
  categories at one date (use ranked bars).
- Column: fits four to twelve periods or a few categories; does not
  fit long labels (use horizontal bars).
- Slope: fits before and after for a few items; does not fit a noisy
  daily series.
- Pie or donut: fits one share against the rest; does not fit close
  shares (bars) or more than four slices.
- Stacked: fits total plus mix; does not fit comparing the middle part.
- Table with a highlighted column: fits exact values a client will look
  up; does not fit finding a pattern.
- Scatter: fits a relationship the analyst will explain; does not fit a
  client who must read it unaided.
Choose by the one comparison the title states, the reader's patience and
the screen the report is read on.

Sources: [S12406].
