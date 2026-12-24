# Brand tracking and mental availability

Use when a client asks "is the brand getting stronger" or wants a yearly
health read. Not for campaign results (read
[creative testing](../../frameworks/creative-testing.md)).

Decision rule: track few measures, in the same way, with the same
sample frame, so a change of more than the margin means something.

## What to track

1. Awareness: unprompted (name brands in the category) and prompted.
2. Mental availability: how many category entry points link to the
   brand. Show 8 to 12 entry points (situations, needs, moods, places)
   and ask which brands come to mind for each; count links per brand
   and compare with rivals [S6417].
3. Consideration and recent purchase, from the same respondents.
4. Distinctive asset fame, from [distinctive assets](distinctive-assets.md),
   once a year.
5. Optional: one trust or quality rating with a fixed wording.
Keep to six numbers on one page; a tracker of forty measures is read
by nobody. Trap: reporting a wave-to-wave change smaller than the margin.

## Design

1. Frame: category buyers of the last 6 or 12 months, not customers.
2. Sample: at least 300 per wave gives about plus or minus 5.7 points
   on a share near 50 percent; 150 gives plus or minus 8 [S6400]. Run
   `node scripts/sample-size.mjs --moe 150`.
3. Waves: twice a year for a small client; quarterly only when media
   spend is large. Fix the dates against the calendar so Ramadan or a
   sale never falls in only some waves.
4. Order: unprompted before prompted; entry points before brand lists;
   rotate brand order. Arabic and English versions as in
   [questionnaire design](questionnaire-design.md).
5. Reading rule: report a change only when it exceeds the margin of
   both waves taken together (about 1.4 times one margin for two equal
   samples [judgment, arithmetic]).
6. Cost for a small client: a 150-person wave bought from an online
   panel is a paid service and needs the owner; a free alternative is
   a short survey the client sends to its own customer list and a
   second list of category buyers reached by a free link, stated as
   convenience samples with no margin of error claimed.

## Choosing

- Panel tracker, two waves a year: fits a client spending seriously on
  brand media; does not fit a client whose budget is mostly search.
- Share-of-search read (free, monthly): fits any client with search
  data; it measures interest, not entry points; use it between waves.
- Convenience survey: fits a client with a customer list and no
  panel budget; does not give a trend you can defend to a board.
Why not the others: a change under the margin reported as news burns
trust in every later number.
