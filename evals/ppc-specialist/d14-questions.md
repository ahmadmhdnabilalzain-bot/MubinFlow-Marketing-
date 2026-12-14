# Questions D14: ppc-specialist depth review

Answer from the pack alone. Sources are dated 2026-12-14. Expert items are
  marked (expert); selection items (selection).

### Q1
After a switch to data-driven attribution, how do you reset a Target CPA?

Expected: Add the (current model) columns, leave out the newest two weeks,
  take the percentage change in cost per conversion and move the target by that
  same percentage [S13301].

File: frameworks/attribution.md

### Q2 (expert)
Is 200 conversions and 2,000 interactions a minimum for data-driven attribution?

Expected: No. Every action is eligible; the figures are advice for accuracy
  over 30 days [S13300].

File: frameworks/attribution.md

### Q3 (selection)
A one-touch brand-search account has 25 conversions a month. Data-driven or
  last click, and why?

Expected: Last click is acceptable: little data and one touch, so the model
  adds noise; report both against the client's record.

File: frameworks/attribution.md

### Q4
Which wins a query that matches an exact keyword: Search or Performance Max?

Expected: Search with the exact match keyword [S13302].

File: frameworks/brand-bidding.md

### Q5 (expert)
Do search themes outrank exact match keywords?

Expected: No. They rank with phrase and broad match [S13302].

File: frameworks/brand-bidding.md

### Q6 (selection)
A clinic's name has no rival bidders and ranks first organically. Fund brand
  Search?

Expected: Test first with a pause test; low incrementality is expected, so cap
  it at a defensive floor. Competitor terms stay out for a clinic.

File: frameworks/brand-bidding.md

### Q7
What is the longest frequency cap period in Display & Video 360?

Expected: 30 days; lifetime caps were withdrawn [S13303].

File: frameworks/frequency-placements.md

### Q8 (expert)
A line item cap of 3 a day sits under an insertion order cap of 2 a day. Which
  binds?

Expected: The insertion order cap; it caps every line item under it [S13303].

File: frameworks/frequency-placements.md

### Q9 (selection)
Audience of 12,000, frequency 9 a week, click rate halved. Rotate creative or
  widen?

Expected: Cut the cap, add a materially different creative and shorten the
  window; an audience under 20,000 fits rotation [judgment].

File: frameworks/frequency-placements.md

### Q10
Why is a frequency cap not written into a Sales ad set?

Expected: It is unverified for those auctions; read frequency in the report
  and pause by rule instead.

File: frameworks/meta-settings-that-conflict.md

### Q11 (expert)
How do you size a cap on a small radius?

Expected: Write potential reach first; cap = reach target / potential reach
  spread over the days.

File: frameworks/meta-settings-that-conflict.md

### Q12 (selection)
A Ramadan evening push needs hourly timing. Daily or lifetime budget?

Expected: Lifetime budget, with a real end date; a daily budget cannot be
  scheduled by hour [unverified, test in the account].

File: frameworks/meta-settings-that-conflict.md

### Q13
What must each live line have in the pause list?

Expected: An off-control, an owner and the minutes to stop it; a line with no
  owner is not built.

File: frameworks/pause-and-start.md

### Q14 (expert)
Why does a reserve named inside a phase share break the plan?

Expected: It is a draw, not a second reserve; the held figure must fall.

File: frameworks/pause-and-start.md

### Q15 (selection)
A recalled product and a live brand search campaign. Keep it?

Expected: No; keeping brand search live in a crisis is the client's written
  decision and does not fit a recall.

File: frameworks/pause-and-start.md

### Q16
How can ten 20% budget steps break a cap?

Expected: They compound to about 520% (1.2 to the tenth); change once in 7
  days and never above the plan total.

File: frameworks/guardrails.md

### Q17 (expert)
Is restarting after a safe stop the agent's call?

Expected: No. The stop is alone; starting again is a release.

File: frameworks/guardrails.md

### Q18 (selection)
New client, new platform, regulated sector: level 1 or level 2?

Expected: Level 1; level 2 fits 60 days of clean results and signed limits.

File: frameworks/guardrails.md

### Q19
What does a geo test need before it is read?

Expected: Matched cells, 8 weeks of history, a full purchase cycle and about
  100 outcomes a cell [judgment].

File: frameworks/incrementality.md

### Q20 (expert)
Why not run an on-off pause during Ramadan?

Expected: Demand moves under you and the control shares no shift; use a geo
  control.

File: frameworks/incrementality.md

### Q21 (selection)
A one-location clinic spends AED 2,500 a month on retargeting. Test it how?

Expected: Judgment only with a cap, or an on-off pause; a lift study and geo
  test do not fit.

File: frameworks/incrementality.md

### Q22
What must appear in the first screen?

Expected: The offer, words, language and proof that made the visitor click.

File: frameworks/message-match.md

### Q23 (expert)
Why not run an Arabic ad when no Arabic page exists?

Expected: The page completes the sale; the mismatch loses the click.

File: frameworks/message-match.md

### Q24 (selection)
Movers with price differences by emirate: one page or several?

Expected: One page per ad group where price or response time differs.

File: frameworks/message-match.md

### Q25
What does 'limited seats' need on file?

Expected: The real cap set in writing and a same-day live count, or a dated
  intake.

File: frameworks/claim-words.md

### Q26 (expert)
Is 'guaranteed 8% yield' fixable?

Expected: Refuse; offer the developer's dated, sourced figure instead.

File: frameworks/claim-words.md

### Q27 (selection)
A claim has partial evidence ('best'). Refuse or rewrite?

Expected: Rewrite to the dated, sourced rank; refuse only with no source.

File: frameworks/claim-words.md
