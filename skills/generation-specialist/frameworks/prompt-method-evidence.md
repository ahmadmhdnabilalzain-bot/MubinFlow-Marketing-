# Prompt method: the evidence behind each rule

Verified: 2026-12-11

Use to see how well the rows support each rule of the
[method](prompt-method.md) and [part 2](prompt-method-2.md), and which
rules are kept, qualified or new. Every row in
`docs/benchmarks/higgsfield/samples-*.md` (144 breakdowns, ids SE, CI,
HA, OT, VI, P) and in `docs/benchmarks/higgsfield-samples-*.md` (72
rows, ids F, A, M, P) was parsed and tallied by script; the outliers
and every row named below were then read by eye. The two sets overlap
in subject, not in rows. The brief's count of 207 differs from the 216
rows found; the count here is what the files hold.

## How to read the counts

- A row is one sample. "Faults" are what the viewer (Gemini, strict)
  named; a row with no fault named is rare (2 of 216), so a fault count
  is a count of noticed faults, not of all faults.
- Marks cluster: the first set averages 7.9, the second 6.1 (range 5
  to 7). Differences of half a mark are noise. Marks are used only as a
  hint.
- Only 168 rows show a prompt, and only its first 420 characters. Tests
  of "what the prompt said" use that snippet and are marked thin.
  Breakdown fields (held, sound, cuts) describe the finished piece, not
  the prompt.
- 26 of 83 video rows list fewer shots than they have.
- Rates: first set video 83 rows, stills 61; second set 54 film,
  animation and motion-graphic rows, 18 stills.
- Verdicts: **kept** (rows support it), **qualified** (the rule stands
  with a narrower claim), **no test** (the rows cannot test it; it
  stays as practice [judgment]), **dropped**.

## Layer 1 and 2

- **1.1 One intent.** Support: 42 of 144 rows name a story, hook or
  payoff in "why it works" (CI01, CI02, HA02, HA05). Contradict: none;
  rows do not isolate it. Verdict: kept, no test.
- **2.1 Every beat a change; hold on purpose.** Support: the 38 video
  rows whose last shot is a static or held frame average mark 8.07,
  against 7.83 for the 45 that end moving (SE01, HA06). Contradict:
  faults 1.92 against 1.87, no difference. Verdict: kept, weak.
- **2.2 Cause before effect.** Support: 27 rows credit cause or impact
  in "why" (OT01, OT06, HA05, CI10). Contradict: 11 of those 27 still
  show a physics fault (CI19, CI25, OT01, OT05, SE03, SE04); and A18
  (second set) asked for frozen time and the water kept moving. Writing
  the cause helps the story but does not remove physics faults, which
  appear in 50 per cent of video rows. Verdict: qualified: cause order
  is for sequence; the physics fault is cured by smaller, slower
  action (rule 3.2).
- **2.3 One arc per clip.** Support: none in rows (no row isolates it).
  Contradict: 29 rows are 15 s or longer with five or more shots, and
  they average mark 8.51 against 7.57 for 46 shorter rows (HA01 to HA09,
  CI01 to CI03, SE02 to SE04, VI11 to VI15), at 2.21 faults against
  1.67. Verdict: qualified. One arc per take, many beats per
  multi-shot clip; a long multi-shot clip is not a bad plan, it is a
  plan with more faults to find.
- **2.4 A join between beats.** Support: 15 video rows state a match
  (colour, shape, sound, pose) in cuts or pacing, mark 8.33 against
  7.85 (SE01, OT06, OT07). 46 rows state some transition logic, mark
  8.14 against 7.69. Contradict: faults 2.0 against 1.87; a join does
  not lower faults, and SE01's own faults sit on its transitions.
  Verdict: kept as a design rule, not as a fault rule.
- **2.5 Pace by count.** Rows by cuts a second: under 0.2 (30 rows)
  mark 7.72; 0.2 to 0.4 (31) 7.76; 0.4 to 0.7 (20) 8.59; over 0.7 (2).
  Faults per second do not rise with cut rate (r 0.05). Verdict: kept;
  fast cutting is not a cost in faults. It is a stated number, and the
  best-marked rows sit at 0.4 to 0.7 a second.
- **2.6 End state.** Same rows as 2.1. Verdict: kept.

## Layer 3

- **3.1 Subject in parts, and what holds.** Support: 31 video rows
  state held identity parts in most shots; 8 of 31 (26 per cent) show
  an identity fault against 20 of 52 (38 per cent) for the rest
  (CI07, CI10, CI13, CI16, HA02 hold clean). Contradict: HA01, HA06,
  SE01, SE08, OT03, OT12, CI09 and VI19 hold the parts and still
  drift in a close-up or a transition. Verdict: kept, as a reduction,
  not a cure.
- **3.2 One action and one move per shot.** Support: only 23 of 267
  listed shots carry a compound camera field, and rows with many of
  them are no worse (1.78 against 1.91 faults). Contradict: F15 (orbit
  plus time reversal, mark 5) and A18 fail on a compound ask. Verdict:
  kept, no test beyond F15 and A18; the sample set already follows it.
- **3.3 Camera start and end.** No test; the rows record the move, not
  the prompt's wording. Verdict: kept [judgment].
- **3.4 Lens and framing, numbers where they exist.** Support: 36 "why"
  and 48 "copy" notes name a lens or move (P01, P05, P13, CI15).
  Contradict: none. Verdict: kept.
- **3.5 One light, same words each shot.** Light or shadow mismatch is
  named in 12 per cent of video and 19 per cent of still rows (P11,
  P14, P24, P36, P44). 61 "why" notes credit named light (CI08, P01,
  P35). Verdict: kept; for stills the fault is shadows and
  reflections, so add "which way shadows fall, and the ground colour
  that bounces into them".
- **3.6 Scale by things of known size.** 27 "why" notes credit scale
  (HA01, HA03, HA06, P01, CI12). Contradict: none. Verdict: kept.
- **3.7 Sound inside the beat.** In the breakdowns 79 of 83 video rows
  have sound in every shot, so the sets cannot test sound against none
  (the four silent rows are CI10, CI25, OT15, SE02). In the second set
  3 rows whose prompt snippet names sound average 6.33 on the sound
  score and 12 that do not average 5.17: too thin to count. The
  earlier 5.6 against 3.4 figure rests on a larger set in
  `sample-patterns.md`. Verdict: kept, no test here.
- **3.8 End state per shot.** See 2.6.
- **3.9 No words from a model.** Garbled or stray words are rare: 4 of
  144 first-set rows (P16 embossing, P19, P44 illegible label, P58)
  and 7 of 72 in the second set. But stray marks appear when none
  were asked: a seal (P32), a signature (P40), a store sign (P18), an
  exit sign (P14). 49 of 61 first-set stills record no text at all.
  Verdict: kept; add "check the corners for a seal or signature".
- **3.10 One role per reference.** Support: 62 rows with references in
  the prompt snippet. Contradict: identity faults 14 of 62 (23 per
  cent) with references against 26 of 106 (25 per cent) without.
  References did not lower drift in these rows. Strong rows: P13, P51
  (references with roles, mark 9, 9.2); weak: VI10 (three references,
  mark 1: the swap did not happen at all). Verdict: qualified: a
  reference keeps what it looks like; it does not guarantee that it is
  used (see VI10).

## Layer 4

- **4.1 Clause order; labelled blocks.** 7 snippets open with a label
  (Subject:, Style:, Scene:); mark 8.43 against 7.49. Thin. Verdict:
  kept, no test.
- **4.2 No genre word instead of a field.** 28 snippets say
  "cinematic" and average mark 7.8 against 7.48 with the same faults.
  The rows neither support nor contradict a ban. Verdict: qualified:
  the word is harmless beside fields; it is wrong only where it stands
  for a camera or a grade (fault 24).
- **4.3 Concrete parts.** HA01, HA06, P01, P35 state parts. No row
  contradicts. Verdict: kept.
- **4.4 Measured quantities.** 31 snippets carry a measure; faults 1.81
  against 1.37. Only 8 "why" and 11 "copy" notes cite a measure. Verdict:
  qualified: measures fix scale and fidelity (P01, HA01); they do not
  lower faults.
- **4.5 Cause chain.** As 2.2.
- **4.7 Repeat what holds.** As 3.1; the long Happy Wan rows repeat the
  design block in every shot (HA01 to HA09) and average 8.8.
- **4.8 Edits say what stays.** 12 snippets use lock words; identity
  faults 3 of 12 against 37 of 156 (25 per cent each way); mark 6.96
  against 7.57. Strong: Isekai rows VI11 to VI15 (9 each), P35 and P36
  (9). Failure: VI10 (1). Verdict: qualified: necessary, not
  sufficient; the tool and references decide as much.
- **4.9 Sound per beat.** As 3.7.
- **4.10 Length by need.** The earlier note (about 1.5 faults a clip
  under 1,000 characters, 2.3 over 2,000) came from a smaller set. On
  these rows, faults per clip by prompt length: under 1,000 characters
  (44 first-set rows) 1.36; 1,000 to 2,000 (30) 1.53; 2,000 to 5,000
  (28) 1.50; over 5,000 (13) 2.15. But clip length explains it:
  faults run 1.75 for clips under 8 s and 2.36 for clips over 30 s;
  per second of clip, longer prompts show fewer faults (r minus 0.34,
  69 rows). Marks rise with length (7.63 to 8.71). Verdict: dropped as
  a causal rule. New wording: write one line per spec field; length
  follows the number of shots and parts, and is not a fault driver.
  `sample-patterns.md` now carries the figures from these rows.

## Layer 5 and 6

- **Dialect.** No row isolates a dialect effect; recipes and
  [cookbook](higgsfield-cookbook.md) carry the facts. Verdict: kept,
  no test.
- **6 Check, fault to layer.** Fault rates seen: video: physics or
  clipping 50 per cent; flicker, warp or smear 44; hands or limbs 30;
  identity 28; edge or pasted look 15; light 12; lip or mouth 1.
  Stills: physics 27; identity 24; hands or limbs 22 (hands and
  fingers alone 10 of 61); edge, seam or pasted 27; light 19; text 6.
  The older note of nearly half of stills with hand faults is not
  borne out: 14 of 61 first-set stills and 3 of 18 second-set stills.
  Verdict: kept; the map stands, and physics and flicker move up the
  first-check list for film.

## Rules the rows add

- **N1 Palette discipline.** 74 of 144 "why" notes credit a limited or
  led palette; 13 name one accent against a quiet field (OT06, OT10,
  OT02, CI12, P12, P31, P47). The rule: state a palette, name the
  leading colour and its ground, once per piece. Added to layer 3.
- **N2 One focal contrast.** 73 notes credit contrast or a single
  focal point (CI01, CI07, HA03, P01, P47). The rule: name what the
  eye lands on first in each shot and what it contrasts against.
- **N3 Material and surface named.** 48 "copy" notes credit named
  textures (OT07, HA06, P35); the paper-diorama and ink rows rely on
  them. The rule: name two or three surfaces and one finish.
- **N4 Check corners and signs.** Stray seals, signatures and signs
  appear in P14, P18, P32 and P40. Rule: ask for none, then look.
- **N5 A request the tool may not do.** VI10 (mark 1) and A18 show a
  whole prompt not executed. Rule: an unusual ask (a frozen
  moment, a swap on a moving object) is planned free (storyboard, stills,
  a route that can do it) or moved to a post step; no test clip.

- **N6 Ratio is a setting.** The ratio sits in the plan block as a
  field with length, resolution and mode, never as words in the prompt
  (rule N6 in [part 1](prompt-method.md)).

## What changed in the method files

- Rule 4.10 reworded, rule 2.3 and rule 3.10 and rule 4.4 and rule 4.8
  qualified, rule 3.5 extended for stills, and N1 to N5 added to
  [part 1](prompt-method.md) and [part 2](prompt-method-2.md).
- The hands figure and the length figure in
  [sample patterns](sample-patterns.md) now come from these rows.

## Test a prompt change

Words: "does the new prompt work", "is it better". A single good run
proves nothing; follow the steps.

1. Name a baseline arm: the current prompt, kept. Done when the
   baseline is written down before the new prompt runs.
2. Vary one thing between arms. Same references, same settings, same
   model. Done when a reader can name the one difference.
3. Run replicates in each arm; one run per arm is an anecdote.
4. Use blind scoring: the scorers see file ids, not arms, and the key
   stays with the person who ran them. Done when no scorer knew the
   arm.
5. Report counts with an interval ("7 of 20 against 3 of 20"), never a
   bare percentage.
6. At a low base rate state the runs needed: run
   `node skills/generation-specialist/scripts/runs-needed.mjs <base>
   <hoped>`. At 0.1 against a hoped 0.4 it is 32 a side. Fewer runs
   show no result: say "no result", not "no difference" or "better".

## Choosing

Use the file by what you need to know:

- Whether a rule is solid enough to put in a plan: the layer's
  counts; "kept" rules have support, "qualified" ones have limits.
- Whether a rule is new: the rules-the-rows-add section.
- How to change the method: the test-a-prompt-change section; one
  variable, one asset, a recorded verdict.
- Near alternative: trust a rule because it is in the method. The
  evidence file exists because some rules were contradicted.

## Decision rule

A rule with contradicting rows is a default, not a law. Depart from
it when the brief's hardest demand sits in the contradicting rows.
