ROLE: WORKER

# Round 43

Branch base: `claude/gallant-ptolemy-ow2xx9`. Report to session
`session_013JoX2f6CmJZ8tHqNeYqcwr` with send_message: what changed,
checks run with their results, anything left open.

## LK2. vector-kit: what a real logo test found

Files: `packages/vector-kit/**` only.
A three-route logo test with the kit found these gaps. Fix each, with
tests:

1. `smallSizeCheck` takes heights only. Add a `widths` option so a
   lockup can be tested at 80 px wide; report both.
2. Its gap measure takes the 3rd percentile of paper runs, so round
   counters read far thinner than they are and a normal bold sans
   fails at 80 px wide. Measure the gap the way an eye sees it: the
   smallest run that is not an anti-aliasing edge (for example the
   median of each counter's narrowest run, or ignore runs of one
   pixel at round edges). Keep the stem measure unchanged. Add a
   test with a bold round letter that should pass and a fused mark
   that should fail.
3. Add `offsetOutline(path, units)` (grow or shrink an outline by a
   distance, with a negative value eroding) so weights can be matched
   without hand-written code. A permissively licensed (MIT, ISC, BSD,
   Apache-2.0) library such as clipper-lib style offsetting is fine;
   no GPL or AGPL code.
4. `matchWeights` must state, and check, that both outlines use the
   same em; add an `em` option that scales one to the other.

Update the package README. Done when typecheck, vitest and
`node tools/check-lines.mjs` pass. 90 minutes. Branch
`claude/r43-lk2`.
