# Example: AI Max test for Daleel Home Care (fictional)

Client: Daleel Home Care. Author: `ppc-specialist`. Date: 2026-12-10.
Prepared for the performance lead; released by Khalid before any switch.

## Why now

The inherited account was rebuilt in the Daleel build: four campaigns, one
per language and city, brand separate. Google will upgrade legacy settings
to AI Max in stages [S115]; the agency chooses the moment and the baseline.

## Readiness checks (all done before the test)

- Budget limit: Abu Dhabi English at AED 220 a day was limited by budget on
  3 of the last 10 days, so AI Max waits until that clears; Al Ain (AED 90)
  is under the 30-conversion floor, so it stays out
  ([playbook](../../playbooks/ai-max-and-search-automation.md)).
- Language: Arabic and English ads sit in separate ad groups with pages in
  the same language [S120].
- Tracking template: one expanded URL loaded and kept its UTM [S116].
- Claims: Khalid's lines (a call-out within 60 minutes; "licensed
  technicians") are fixed text; no outcome claim is generated.

## Settings recorded in the build

- Search term matching: on, Abu Dhabi English campaign only.
- Text customisation: on, with messaging restrictions: no price, no
  "cheapest", no 24-hour claim.
- Final URL expansion: off. The quote and booking pages must stay the
  destination, and pinned lines would be ignored if it were on [S116].
- Brand exclusions: rival brand names Khalid named (no outreach to them).
- Approver: Khalid; reviewed weekly with Mariam.

## Test design

- Control: current campaign. Test: the same campaign cloned with AI Max,
  split 50/50 using Google's one-click experiments [S115].
- Window: the longer of four weeks and two conversion cycles; no edits in
  the window except negatives.
- Pass line, set before the start: at least 80% of AI Max terms relevant on
  a 7-day sample; cost per booked job at or under AED 45; booked jobs at
  least equal to control after noise [judgment].
- Record sheet (to measure in the first real job): arm, dates, spend,
  calls over 60 seconds, booked jobs, relevant-term share, assets removed.

## What the agent tells Khalid

"We will switch part of your English search on to Google's automation and
keep the other part as it is, so we can see which brings more booked jobs
at AED 45 or less. If the automation writes anything you do not want said,
we remove it the same day. Nothing changes your budget."

## Traps in this case

- **Switching on for the whole account.** AI Max starts in one
  campaign with an arm to compare; Al Ain stays out under 30
  conversions.
- **Starting while budget-limited.** A limited campaign confuses the
  cause of any change; it waits until the limit clears.
- **Final URL expansion on.** It can send traffic to pages that are
  not the quote or booking page, and ignores pinned lines [S116].
- **Generated claims.** Text customisation with no restrictions can
  write a price or a time promise the client did not approve.
- **A pass line set after the data.** Written before the start.
- **Editing in the window.** Only negatives; any other change spoils
  the comparison.

## Choosing

- **AI Max or classic.** AI Max when conversions and negatives are
  mature and reach is the limit; classic when control of terms
  matters more.
- **Experiment or before and after.** The 50/50 experiment; a before
  and after cannot separate season from setting.
- **Length.** The longer of four weeks and two conversion cycles.
