# Experiments on a bilingual English and Arabic site

Verified: 2026-12-16. Read when a test runs on a site that serves both
languages. Language-specific evidence is in [Arabic and right-to-left
evidence](arabic-rtl-evidence.md); the plan template is [experiment plan](
../playbooks/experiment-plan.md). This file fixes the rules that stop two
languages from producing a false winner. Website Arabic is Modern
Standard Arabic (LEDGER 4ke).

## The rule in one line

Language is the one split you plan in advance; every other split is
exploration.

## Step 1: choose separate or pooled before the test

- Each language has its own URL and its own audience, so its effect can
  differ, even in sign. Pooled results can hide opposite effects. [judgment]
- **Separate tests**: when each language alone can reach the sample
  size. Each has its own plan, sample size, stop rule and readout.
- **One test, language as a planned dimension**: when the idea is the
  same and only the larger language can reach the sample size. Report
  the pooled result and the two language results, and say which one
  decides. Do not claim the smaller language "also won" unless its own
  interval supports it. [judgment]
- **Run in one language only**: when the smaller language cannot reach
  the sample size. Decide the smaller language by research (the Arabic
  gate, the arabic-editor, task-visitor runs) and ship the same idea only
  if the research agrees. [judgment]
- Never decide by waiting for the number to turn significant in the
  smaller language.

## Step 2: assignment

- Assign by visitor, once, and keep the assignment across the language
  switch. A visitor who reads English, switches to Arabic and enquires
  must count once, in the arm first seen. [judgment]
- The assignment key is a first-party id, not the URL. A key tied to the
  language URL gives one person two arms.
- Do not randomise the language itself. A test of human Arabic against a
  machine translation randomises within the group of visitors who chose
  Arabic (see the Arabic evidence file).
- Both languages get the same idea in the same week; do not test English
  now and Arabic after Eid and then compare.
- Seasonal rules in the experiment plan apply to both (Ramadan start,
  Eid, White Friday).

## Step 3: health checks, per language

- Check the sample ratio for each language and each arm before any
  result. A failed check in one language only often means the variant
  broke there (a font, a right-to-left rule, a translated string too
  long for a button). [S21] [judgment]
- Check that the variant renders in Arabic at 320 px, with the right
  direction, in the browsers the segment really uses.
- Check that tracking fires on both language pages with the same event
  names and that the thank-you page is reached in both.

## Step 4: reading results without fooling yourself

- GrowthBook's guidance: the more metrics and dimensions you look at,
  the more likely a false positive; treat a hit found by slicing as a
  lead for a new test. [S40807]
- Multiple testing corrections exist for the frequentist engine: Holm-
  Bonferroni controls the chance of at least one false positive across
  the family; Benjamini-Hochberg controls the share of false
  discoveries and suits exploration. [S40808]
- Use that: the primary metric in each planned language is the family
  (two tests, so correct for two). Slices beyond that (device, source,
  new or returning) are exploration and are labelled so. [S40807][S40808]
- Count the reading as one: do not slice by 12 segments and report the
  winner. Pre-declare at most the language split and one more.
  [judgment]
- If effects point opposite ways, ship per language. The site can serve
  two winners because there are two URLs, but record the maintenance
  cost and the reason, so a later redesign does not merge them blindly.

## Step 5: equivalence and honesty

- The two variants must carry the same idea. The Arabic writer adapts
  the variant; the arabic-editor reads both arms for meaning, not
  word for word. A weaker Arabic variant is a translation test, not a
  result. [judgment]
- Report that the Arabic arm and the English arm are different people
  in different channels. Say "on this client's Arabic page, in this
  period"; never "Arabic visitors prefer".
- Same metric definitions in both languages. A WhatsApp-led Arabic
  audience may enquire by chat more than by form, so count both
  routes ([conversion counting](conversion-counting.md)).

## Readout checklist

- Plan names the language handling (separate, planned dimension, or one
  language only) and why.
- Assignment by visitor, kept across the switch.
- Health check passed in each language; rendering checked at 320 px.
- Correction named for the planned family; exploration labelled.
- Opposite effects, if any, handled per language with the cost noted.
