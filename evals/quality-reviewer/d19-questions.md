# Questions D19: quality-reviewer depth pass

Answer from the pack alone. Sources S13800 to S13816, read 2026-12-14.
Expert items are marked (expert). Selection items are marked (selection).

### Q1
Two judges agree on 90 of 100 lineups, 93 pass in each set. Is the
judge in calibration on the kappa line?

Expected: No. Chance agreement is 0.87, so kappa is about 0.23, under
  the 0.4 drift line, though raw agreement is 90 per cent.

File: frameworks/judge-calibration.md Method depth

### Q2 (expert)
A judge scores 97 per cent agreement with the known answers on your
12 pieces. Is that a better judge?

Expected: Not by itself. Strong judges reach about 80 to 85 per cent
  agreement with human experts; 97 per cent suggests an easy or
  leaked set. Check the seeded faults and the swap trial.

File: frameworks/judge-calibration.md Method depth

### Q3 (expert)
Who may not score a film made with one model family, and what is the
fix?

Expected: A judge of the same family, because of self-enhancement
  bias. Use the other family.

File: frameworks/judge-calibration.md Method depth

### Q4 (expert, selection)
A 200-lineup run on one sheet and a one-off gate of 12 pieces: which
position method for each, and why not the other?

Expected: Run: random positions plus a ringer in one lineup in ten.
  Gate: swap rule with ties held, two families. Swapping every pair
  doubles cost for little gain at scale; random positions on 12 keep
  the bias in the result.

File: frameworks/judge-calibration.md Choosing

### Q5
What three sizes does WCAG 2.2 set for text contrast, non-text
contrast and touch targets?

Expected: Text 4.5 to 1 (large 3 to 1); icons, chart marks and
  states 3 to 1; targets 24 by 24 CSS pixels or spaced.

File: frameworks/accessibility-rows.md Numbers behind each row

### Q6 (expert)
Why is letter spacing left out when you test Arabic for text spacing?

Expected: The criterion lets a script skip a property it does not use;
  letter spacing breaks Arabic joins. Test line height and word
  spacing only, and check nothing is clipped.

File: frameworks/accessibility-rows.md Numbers behind each row

### Q7 (expert)
A white logo sits on a pale photograph with a tagline beside it. What
fails contrast?

Expected: The tagline can fail; a logotype has no contrast
  requirement. Measure the tagline on the export.

File: frameworks/accessibility-rows.md Numbers behind each row

### Q8 (selection)
A paid banner at one fixed size and a client's landing page: which
accessibility rows each?

Expected: Banner: contrast, colour alone, flash, alt text. Landing
  page: all rows plus reflow, text spacing, target size, measured in a
  browser. Reflow and target size do not apply to an image ad.

File: frameworks/accessibility-rows.md Choosing

### Q9
What three numbers make a Core Web Vitals pass, and at what
percentile?

Expected: LCP 2.5 s, INP 200 ms, CLS 0.1, at the 75th percentile of
  page loads, mobile and desktop separately; all three must pass.

File: frameworks/website-standard.md Measuring line 7 and 8

### Q10 (expert)
Why is a lab run of a configurator not an INP result, and what do
you do?

Expected: INP is a field metric over real interactions. Script the
  main task, read the slowest interaction as a proxy, label it lab,
  and say field data was not seen.

File: frameworks/website-standard.md Measuring line 7 and 8

### Q11 (selection)
A quarter-hour check of our own live site every week, and a pre-launch
review: which lines and how many runs?

Expected: Weekly: lines 7 and 8, same script and profile. Pre-launch:
  all ten lines, three runs with the median, the stops, a second
  reviewer on a sample.

File: frameworks/website-standard.md Choosing

### Q12
You draw 59 assets and find none critical. What can you say?

Expected: The critical share is under about 5 per cent at 95 per cent
  confidence (exact bound 4.95), and the draw must be random.

File: frameworks/sampling-power.md Exact bounds

### Q13 (expert)
A lot of 480 holds 5 critical stills. How many must you draw to be
95 per cent sure of seeing one?

Expected: About 216, from the hypergeometric; the binomial figure
  overstates it. Use the exact figure when the draw is over a tenth.

File: frameworks/sampling-power.md Small lots

### Q14 (expert, selection)
Zero found, one sentence wanted; some found, next step planned; a lot
of 80: which interval or rule each?

Expected: Zero: rule of three with n. Some: Wilson both ends. Lot of
  80: read all of it.

File: frameworks/sampling-power.md Choosing the interval

### Q15
Which three parts make up a severity, and what is the scale?

Expected: Frequency, impact, persistence (plus harm to brand). Scale 0
  to 4: not a problem, cosmetic, minor, major, catastrophe.

File: frameworks/severity-and-the-budget.md How severity is judged

### Q16 (expert)
Why list faults first and rate them in a separate pass?

Expected: A reviewer hunting faults rates them badly, and one rater's
  severity is unreliable; rate blind in a second pass.

File: frameworks/severity-and-the-budget.md How severity is judged

### Q17 (selection)
One card against a film going to a media flight: how is severity
handled for each?

Expected: Card: three tiers, one reader. Film: frequency, impact and
  persistence per finding, blind second rating, worst agreed decides.

File: frameworks/severity-and-the-budget.md Choosing

### Q18
Why does the critique write the verdict before the meters?

Expected: Meters anchor the reviewer; the verdict is written first so
  they may lower it but never raise it.

File: frameworks/the-critique.md Why the first look is guarded

### Q19 (expert)
Three fresh passes give three different idea sentences. What does
that show?

Expected: The piece has no single idea, a finding one pass cannot see.

File: frameworks/the-critique.md Why the first look is guarded

### Q20 (expert, selection)
A logo to be kept and a feed post seen once: how many passes each?

Expected: Logo: three fresh passes, compared, plus the shelf test.
  Post: one pass at phone size.

File: frameworks/the-critique.md Choosing

### Q21
Name the five threats to independence.

Expected: Self-interest, self-review, advocacy, familiarity,
  intimidation.

File: frameworks/independence.md The five threats

### Q22 (expert)
The fifth piece from one maker keeps passing. Which threat, and what
do you do?

Expected: Familiarity. Keep the rows the same and sample a piece you
  would skip.

File: frameworks/independence.md The five threats

### Q23 (selection)
A re-review after a refusal and a batch for a flight: how much
independence work each?

Expected: Re-review: same rows, re-run the refused code plus one more.
  Batch: four questions plus a second fresh pass on a quarter.

File: frameworks/independence.md Choosing

### Q24 (expert, selection)
A spot's read-back is missing on Friday, media starts Monday. Hold or
pass, and why?

Expected: Hold and run the read-back: a late fault costs the pull and
  a remake, more than a one-day wait. A minor missing input would be
  a pass with a note.

File: playbooks/hold-or-release.md The arithmetic behind a hold
