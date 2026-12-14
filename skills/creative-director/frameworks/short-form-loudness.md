# Loudness for short-form content (adverts, promos, stingers)

Verified: 2026-12-14

## When to use it

Use it when a spot, promo, trailer, bumper or stinger is delivered
to a broadcaster or any channel whose sheet names EBU R 128, and
when you review the loudness line of a delivery spec. It adds one
measure to the long-form rule in [sonic direction](../library/j1/
sonic-direction.md): the highest short-term loudness.

## The numbers (EBU R 128 s1, version 3, August 2020) [S32000]

| Measure | Target or limit | Tolerance in QC |
|---|---|---|
| Programme loudness | -23.0 LUFS | plus or minus 0.2 LU |
| Maximum short-term loudness | -18.0 LUFS | plus 0.2 LU |
| Maximum true peak | -1 dBTP | meter plus or minus 0.3 dB |
| Loudness range | not applicable | none set |

- Short-term loudness is the 3 second measure of EBU Tech 3341.
  The maximum is the highest 3 second reading in the whole item.
- On the relative scale the limit is +5.0 LU: the maximum
  short-term reading minus the programme loudness is at most 5.0
  LU. The two forms say the same at a -23.0 programme loudness.
- Why loudness range is dropped: it is built from the 3 second
  readings, and an advert has too few of them to give a result. Set
  no loudness range limit on a spot [S32000].
- Measure the whole mix, not only speech, music or effects, with a
  meter that follows ITU-R BS.1770 and Tech 3341 [S32000][S7702].
- A programme may be normalised lower than -23.0 LUFS on purpose.
  The exception must be stated in the delivery note, so nobody
  lifts it back [S32000].
- The tolerances exist for measurement error in QC. Aim at the
  target and keep the tolerance in reserve; do not plan to use it
  [judgment].

## When it applies, and when it does not

- Short-form means an item of up to about 2 minutes, typically
  under 30 seconds: adverts, promos, trailers, interstitials,
  stingers, bumpers [S32000]. Above that, the long-form rules of
  R 128 apply, with loudness range [S7700].
- It applies when the delivery sheet names R 128 or the channel's own
  sheet copies it. The channel's sheet wins over this file. Never
  say that a UAE broadcaster or regulator accepts or requires
  R 128; say "the sheet names -23.0 LUFS" and cite the sheet.
- It does not bind social video or a streaming platform that
  normalises on playback. For those use the platform sheet in
  [specs](../../platform-specs/SKILL.md) and the figures in
  [sonic direction](../library/j1/sonic-direction.md).
- Loudness is the sound designer's craft. The mix method, the
  radio and multichannel supplements and the true-peak ceiling for
  re-broadcast are in the `sound-designer` pack, topic broadcast
  loudness (its file on levels, ducking and bands). Do not copy
  those figures here.

## The check, in order

1. Read the delivery sheet. Write the programme target, the
   short-term limit, the true-peak ceiling and the meter standard.
   If the sheet is silent, ask for it; do not assume. Done when
   four figures and the sheet's name are in the spec.
2. Get three numbers from the meter on the final mix: programme
   loudness, maximum short-term loudness, maximum true peak.
3. Subtract: spread = maximum short-term minus programme. Pass if
   the spread is at most 5.0 LU (5.2 with QC tolerance) and the
   maximum short-term is at most -18.0 LUFS (-17.8 with tolerance).
4. If the spread fails, the cure is in the mix, not in gain: lower
   the loudest 3 second passage (music swell, tag, voice peak) or
   compress it, then bring the whole item back to -23.0 LUFS and
   measure again, because lifting the gain lifts the maximum too.
   Gain alone moves both numbers together and cures nothing.
5. Check true peak last, after every gain or limiter change.
6. Record the three final numbers and the meter in the review. Do
   not write "loudness OK".

`scripts/craft-checks.mjs loudness` checks programme loudness and
peak only. Do step 3 by hand, or ask the sound designer.

## Worked case

A 30 second spot for a regional broadcast slot. The sheet names
R 128. The meter reads: programme -23.1 LUFS, maximum short-term
-16.4 LUFS, true peak -1.5 dBTP.

- Programme: 0.1 LU off the target, inside 0.2. Pass.
- Spread: -16.4 minus -23.1 = 6.7 LU. Limit 5.0 (5.2 with
  tolerance). Fail by 1.5 LU at least. Maximum short-term -16.4 is
  also above -17.8. Fail.
- Peak: -1.5 dBTP is under -1. Pass.
- A cut of 1.6 dB across the whole spot gives programme -24.7:
  now off target, and the spread is still 6.7. Wrong cure.
- Right cure: the final 3 seconds (the voice over the music swell)
  is the loud part. Lower that passage by about 2 LU in the mix,
  raise the whole item to -23.0, re-measure. Expect spread near 4.7.
  If the sound designer cannot hold the idea at that level, say so
  to the client; do not ship over the limit.

## Full source

The full source of broadcast levels, documents and tolerances is
sound-designer's `frameworks/broadcast-loudness-documents.md` (plain
text; this file keeps only the short-form numbers).

## Traps

- Reporting only integrated loudness for a 20 second spot.
- Adding a loudness range limit to a short-form spec.
- A true-peak check made before the last limiter change.
- Quoting the long-form tolerance of 1.0 LU for a spot: that is for
  live programmes where the target is not practical [S7700].
