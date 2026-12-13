# Framework: brand perception tracking from text

Verified: 2026-12-10

## When to use

A client wants to know how people describe the brand in their own
words, over time, beyond the survey measures in
[brand measurement](brand-measurement.md). Use it on public, lawful
text about the brand (reviews the client owns, public posts, comments,
open-ended survey answers). Not for judging individuals.

## What it measures

Five two-ended scales, as language the brand is described in:
1. Open and curious versus conventional and careful.
2. Organised and dependable versus spontaneous and flexible.
3. Outgoing and energetic versus reserved and calm.
4. Warm and agreeable versus direct and challenging.
5. Steady and composed versus intense and volatile.

These are a descriptive vocabulary, not a psychology test. The link
from a brand "personality" to which offer converts is unproven; treat
it as a hypothesis [judgment].

## Method

1. For each end of each scale, write 15 to 25 words and behaviours in
   Arabic and English (Gulf and Modern Standard Arabic). Done when
   the lists pass the Arabic checks: OCR read-back and the shaping
   check (`packages/arabic-check`) and the three-reader panel
   (`packages/reader-panel`).
2. Collect brand mentions for the quarter (the
   [social-listening](../../social-listening/SKILL.md) pack sets the
   sentiment and query tests that must pass first). Done when the
   sample size and dates are logged.
3. Score each mention by counting end-point words; give a scale score
   from -1 (first end) to +1 (second end). Check 50
   mentions per quarter with the listening sentiment test
(`packages/listening`, labelled by two model readers); agreement under 80 per
   cent means fix the word lists [judgment].
4. Plot each scale by quarter with the sample size and the interval.
   Done when a move is reported only if it clears noise
   ([signal vs noise](signal-vs-noise.md)).
5. Relate scores to results across the category only as a pattern
   (for example, brands described as warm have higher repeat rate in
   this client's own data), never as a cause.
6. Compare the target profile (from the strategist) with the measured
   one; a gap above 0.3 on a scale in two quarters goes to the account
   manager [judgment].

## Spokesperson and portfolio use

Score a candidate spokesperson on the same scales from public words
and behaviour. An exact match amplifies the brand; a compensating
match moves it one step along a scale, and fails if it moves so far
that people stop believing it. Same profile across a portfolio deepens
it, different profiles broaden it. Both are hypotheses to test, not
rules [judgment]; the trend analyst's pack covers public figures.

## Refused

- Inferring a customer's personality from purchases, loyalty or
  browsing. Brand text only; no person-level scores.
- Vendor claims about hidden or "non-conscious" drivers with no
  evidence shown.

## Failure modes

- Counting words without checking sarcasm or Arabic dialect.
- Reading a quarter's move on 40 mentions as a trend.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
