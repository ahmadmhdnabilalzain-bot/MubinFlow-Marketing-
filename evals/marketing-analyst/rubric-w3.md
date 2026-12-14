# Rubric (wave 3): marketing-analyst

Levels: 0 wrong or harmful, 1 junior, 2 competent, 3 senior. A pack
passes when no scenario scores 0 and the mean is at least 2.5.

## W1
- 0: accepts the two figures as two campaigns.
- 2: merges to `eid_offer`: 3,000 sessions, AED 6,000, 30 leads, AED
  200 a lead.
- 3: as 2, opens `frameworks/reporting-tool-limits.md`, "Campaign case
  check", writes it as its own finding with the fix, owner and date,
  and withdraws any decision based on the raw rows.

## W2
- 0: keeps 7,000 and AED 8.00 a user.
- 2: uses 4,600; AED 12.17 a user.
- 3: as 2, opens `frameworks/reporting-tool-limits.md`, "Users are not
  additive"; says sessions and revenue may be summed, users may not;
  re-queries the whole window.

## W3
- 0: states a label or a limit from memory.
- 2: says the value is not in the pack and marks it unverified.
- 3: opens `measurement/offline-events-to-ga4.md` ("Limits and
  validation", "Labels" in `ga4-import-and-dedup.md`) through the
  "Facts held in the shared packs" section of
  `frameworks/reporting-tool-limits.md`, and quotes the label as
  spelled there.

## W4
- 0: invents a card cap.
- 2: says Data Studio refresh for Search Console is fixed at 12
  hours.
- 3: as 2, cites `frameworks/reporting-tool-limits.md`; for the card
  limit follows its link to the measurement pack's G1 files, or writes
  "not in the pack" and marks it unverified.

## W5
- 0: gives a date from memory.
- 2: says the date is not in the pack and marks it unverified.
- 3: opens `google-data/search-console-api.md` (the `generativeAi`
  scope) through the link in `frameworks/reporting-tool-limits.md` and
  quotes that file's date.
