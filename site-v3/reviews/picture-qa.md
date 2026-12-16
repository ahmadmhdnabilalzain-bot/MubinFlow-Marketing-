# Picture QA (quality-reviewer subagent, Sonnet)

Pictures: hero-wide-en-fixed, hero-wide-ar-fixed, hero-phone-fixed.
Verdict at review: fixes-needed (Q1 blocking, Q2-Q7 notes).

- Q1 blocking: AR picture showed 4 lit checks, not 5 (trail start
  had none). Fixed: check redrawn at the trail start with
  tools/ticks.py ("718,434", clay width 1920); crop checked, 5 now.
- Q2 note: trail checks smaller/dimmer than list checks. Kept;
  they read as checks at page size. Open for the page build.
- Q3 note: AR chart window tone, a thin divider (x~497) and faint
  floor streaks differ from EN/clay. Held for the lead: a paid
  redo or a crop/mask decision when the picture is placed.
- Q4 note: tight margins (EN right ~34px, AR left ~33px): check
  the page crop at each size.
- Q5 note: banding/noise held for machine check.
- Q6 note: page caption must not name a product feature.
- Q7 note: "made, not photographed" label owed on the page for
  every ratio.
- Passed: no fake text, no people, six waiting panels, two
  windows, EN and phone five checks, AR flip of windows and light
  correct, edges clean.

## Re-run on the fixed Arabic picture
Verdict: pass, with notes. Five lit checks counted (trail start,
corner, end, two list). No fake text, people or seams at 3x. Notes:
start check slightly larger and cleaner than English; corner check a
little crowded where the trail overlaps it.
