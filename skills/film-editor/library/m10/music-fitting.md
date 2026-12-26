# Music fitting: bars, loops, tempo and stems

Verified: 2026-12-14. Topic T38. Basic bar work and endings are in
[music editing](../../../video-editing/music-editing.md); this file adds
the arithmetic for fitting a track to a locked length, the loop-point
rule, a tempo-fit limit and the stem edit.

## The arithmetic

Duration of one bar = beats per bar x 60 / BPM. At 120 BPM in 4/4 a bar
is 2.000 s and 16 bars are 32.000 s. To fit a track of length L to a cut
of length C by tempo alone, the speed factor is L / C and the new BPM is
BPM x L / C. Example run: 32 s at 120 BPM into 30 s gives a factor of
1.0667 and 128 BPM.

## Method

1. Read the tempo and bar count from the stem pack or the licence
   sheet; measure by tapping only if neither is given.
2. List the cut's hard points (hook, turn, end) as times.
3. Choose the route that moves the music least:
   - **Edit by bars** first: remove or repeat whole bars (two, four or
     eight) so the musical phrase stays whole.
   - **Loop** a section only where the music is steady (a bed).
   - **Tempo** only for the last few seconds of slack; see the limit.
4. Put each cut on the bar line and crossfade 0.1 to 0.5 s; longer for
   sustained sound. [judgment]
5. End on a natural ending or a short fade; never a fade over a
   phrase that was still rising.

## Tempo limit

`atempo` accepts 0.5 to 100 and, above 2, drops samples rather than
blending [S10900]. For music the safe zone is a change of up to about
5 per cent without a listen test; above 8 per cent pitch-sensitive
material (voice, strings) is audibly altered. [judgment] The run here:
`atempo=1.066667` gave 29.98 s from 32.00 s, 0.02 s short; correct with
the last bar.

## Loop points

Loop at a bar line, on the first beat, in a section with no vocal and
no riser. Run here: 16 bars at 120 BPM; bars 1 to 8, bars 5 to 8 again,
then bars 13 to 16, with `acrossfade d=0.25` at both joins gave 31.50 s,
exactly 32 s minus two 0.25 s overlaps. Every crossfade removes its
length: add it to the arithmetic. [S10900]

## Stems

If the track comes as stems (drums, bass, harmony, lead), cut the lead
and the drums separately: drop the lead stem under a voice, keep the
drums to hold the pulse. Fit by bars on all stems together so they stay
locked. Licence: a stem pack's terms may bar editing of a stem; read the
licence record first (the compliance pack's `licence-record.md`).

## Trap

Looping 1 s of a loop with a tail that rings across the bar gives a
double hit at the join. Cut the tail and let the crossfade carry it.

## Choosing

- **Bar edit** fits a track longer than the cut by a whole number of
  bars; does not fit a track with one through-composed melody.
- **Loop** fits a bed under voice; does not fit a track with an obvious
  lead line, which will repeat audibly.
- **Tempo change** fits a gap under about 5 per cent; does not fit voice
  or live-played material.
- **A new track from the sound pass** fits any brief where the first two routes
  need a visible seam; do not make a seam audible to save a search.
