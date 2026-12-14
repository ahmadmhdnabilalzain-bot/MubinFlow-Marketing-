# Data and charts in graphics

Verified: 2026-12-14 (W3C WCAG 2.2 Understanding pages read today)

## When to use

Use when a number, ranking, trend or comparison is the point of an
asset: statistics posts, report teasers, price comparisons, results
graphics. Skip it when a single number can carry the message: use a big
number, not a chart.

## Decision rules

1. State the takeaway as a sentence first. The headline is the
   takeaway ("VAT filings rose 14% year on year"), not a label
   ("VAT filings").
2. Pick the form from the question [judgment]:
   - one number: a big figure with a label;
   - compare few items: horizontal bars sorted by value;
   - change over time: a line, with the last value labelled;
   - share of a whole with 2 to 3 parts: one stacked bar or a donut
     with labelled slices; more than 5 parts: use bars.
3. Start bar charts at zero. Truncated axes on bars are misleading; if
   the difference is small, show the figures not the bars.
4. Label directly on the chart; remove legends where possible. Use
   at most 3 colours: one highlight, one neutral, one background.
5. Minimum sizes on a 1080 px canvas: figure 120 px or more for hero
   numbers; chart labels 32 px or more; source line 24 px [judgment].
6. Every number needs a source line and a date ("Source: <body>, <date>
   ") in the graphic or caption. If the number is the client's own,
   say so. Done when each figure traces to a named source.
7. Never rest a claim on a graphic the viewer cannot verify. Claims
   about performance, savings or outcomes go to `compliance` first.
8. Colour never carries meaning alone: add labels, patterns or
   direct annotation so greyscale and colour-blind viewers read the
   same story [S1]; chart marks 3:1 against neighbours [S19706].
9. Direction in Arabic layouts. Mirror what carries time: a time
   axis, a timeline, a sequence of years or steps runs right to left,
   earliest on the right [S23] [S117]. Do not mirror what is not time:
   the values, a quantity axis, a map, a clock, a media bar [S23].
   Category bars (regions, products) sort by value and anchor on the
   reading side, right. Digits stay in left-to-right order inside
   every label; 2021 is never written 1202 [S117]. Numeral set follows
   the client's convention (see the Arabic typography framework).
   When source data or the client insists on left to right for time,
   keep it only if the chart carries a printed arrow or the words
   "oldest to newest" in Arabic, and record who chose it.
10. Small charts in print (a pie or bar inside a card, price sheet or
    report page): labels at 7 pt or more, source line 6 pt or more at
    A4 [judgment]; 4 parts or fewer on a corner chart become one
    stacked bar with direct labels, not a pie; if the labels will not
    fit, the numbers go in a line of text and the chart is dropped.

## Worked mini-example

Tharwa Advisory LinkedIn graphic, 1080 x 1350. Takeaway: "3 in 5 of
our new clients registered for corporate tax late" is not allowed
without a source, so the graphic uses an aggregated and anonymised
internal count, labelled "Tharwa client intake, Jan to Nov 2026, n =
40" (illustrative, fictional). One big figure "24 of 40" at 220 px in
navy, two lines of explanation at 44 px, a thin bar below showing 24
of 40 in amber on grey. Source line 24 px at the bottom. Legal
disclaimer from compliance in the caption.

## Worked RTL timeline

Logistics report, Arabic spread, bars for 2021 to 2025. The 2021 bar
sits at the right edge and 2025 at the left, the axis labels read
right to left, the highlight is on 2025, and the quantity axis stays
vertical from zero. Each year label is one left-to-right run. The
headline states the takeaway; the source line has body and date.

## Failure modes

- 3D charts, drop shadows, gradients on bars: they distort perception.
- Dual axes: nearly always misleading in a social graphic. Split into
  two graphics.
- Too many series: more than 4 lines is a table, not a chart.
- Rounded percentages that sum to 99 or 101: add a "figures may not sum
  due to rounding" note or show one decimal place.

## If results are bad, check first

Whether the headline is the takeaway. If the audience cannot repeat the
finding after 3 seconds, simplify to one number.

## Choosing

- One number carries the message: a big figure and label. Not a chart.
- Compare few items: sorted horizontal bars from zero. Not a pie.
- Change over time: a line with the last value labelled. Near
  alternative: columns for few periods; fine, costs the sense of
  trend.
- Share of a whole, two or three parts: one stacked bar or a labelled
  donut. More than five: bars.
- Small differences: show the figures. Not a truncated axis.

## Traps

- A chart colour pair that fails 3:1 for the graphic itself [S15810].
- Time running left to right in an Arabic layout without a check (see
  the file's own Arabic note).
- A source line below 24 px or missing; the number has no owner.
