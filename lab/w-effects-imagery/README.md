# w-effects-imagery: the ten effects pairs we lost (2026-12-17)

Imagery lifted with our own pictures (Nano Banana 3, metered, job
INT-effects-imagery), then each pair re-judged with the effects judge
(Claude, metered, job INT-effects-imagery-judge), three runs per pair,
median per aspect. A win counts only if all three runs win and no
median of ours is below the reference (`holds`).

- `tools/effects-imagery.mjs`: two curated sets of twelve pictures
  (cobalt/vermilion/cream; iridescent on black) and two studio-light
  pictures. The sets feed gallery, chroma, tunnel (no words on its
  cards) and film; the studio light feeds the blob.
- `tools/effects-imagery-judge.mjs`: the re-judge. Verdicts and medians
  in `verdicts.json`, pictures in `pairs/`, the judge's own answers in
  `pairs/*/answers-r*.txt`, usage in `jobs/`.
- `tools/effects-imagery-sheets.mjs`: side-by-side sheets in
  `side-by-side/` (git-ignored: they show reference pictures; held by
  hash in `side-by-side.sha256`, pushed to the private references
  repository).
- Shader changes: film (frame rim, brighter, faster, fuller strips),
  gallery and chroma (compact boxes: larger, climbing cards; a gentle
  wave), tunnel (crisper panels, less haze), blob (studio picture as
  reflection and backdrop). The glass and orb tries made no pair better
  and are not used (the glass shader keeps the code path, off).

Wins (judge outcome) before (rounds 3 to 5) and after (final run: rounds
21 to 23, glass 27 to 29), medians colour/layout/imagery/motion,
originality before / after / reference. `ahead`: no median of ours
below the reference's.

| pair | before | after | ahead | ours before | ours after | reference | originality |
|---|---|---|---|---|---|---|---|
| blob--horizonx--tools-cobalt-sphere | 0/3 | 0/3 | no | 5/5/5/4 | 7/6/6/7 | 6/6/7/6 | 4 / 6 / 4 |
| blob--lusion--hero-objects | 1/3 | 2/3 | yes | 6/5/6/5 | 7/6/6/6 | 5/4/6/5 | 3 / 5 / 5 |
| chroma--horizonx--home-gallery | 0/3 | 2/3 | yes | 7/6/6/6 | 8/7/7/7 | 5/6/6/5 | 6 / 7 / 4 |
| film--horizonx--home-gallery | 0/3 | 0/3 | yes | 6/6/6/6 | 8/7/8/6 | 6/7/6/6 | 5 / 6 / 6 |
| film--unicorn-studio--hero-scenes | 0/3 | 0/3 | no | 6/6/7/5 | 7/6/8/6 | 7/7/6/5 | 5 / 5 / 7 |
| gallery--horizonx--home-gallery | 0/3 | 3/3 | yes | 7/6/6/6 | 8/6/7/6 | 5/6/6/5 | 5 / 6 / 4 |
| gallery--horizonx--tools-spiral-flux | 0/3 | 0/3 | no | 6/5/6/5 | 7/6/7/2 | 7/7/6/7 | 4 / 5 / 7 |
| orb--unicorn-studio--scene-star | 0/3 | 0/3 | no | 7/5/7/6 | 7/5/6/6 | 7/7/6/5 | 4 / 4 / 6 |
| tunnel--horizonx--tools-tunnel-fold | 0/3 | 2/3 | yes | 5/4/5/6 | 8/8/8/7 | 7/7/7/7 | 6 / 8 / 6 |
| orb--horizonx--tools-plasma-orb | 1/3 | 0/3 | no | 6/6/5/6 | 6/6/5/5 | 6/6/7/6 | 4 / 5 / 4 |
| glass--horizonx--tools-glow | 0/3 | 0/3 | no | 6/6/5/6 | 6/6/6/6 | 7/8/8/7 | 5 / 5 / 6 |
| glass--paper-shaders--image-filters | 3/3 | 0/3 | yes | 7/6/7/7 | 7/6/6/6 | 7/6/5/1 | 6 / 5 / 5 |

Nothing here is a claim to beat a reference (LEDGER 4ns, 4nt): the lead
reviews the sheets by eye first. Judge runs vary by about one pair: the
guard pair glass/paper-shaders won 4 of 4 rounds before and lost 3 of 3
here with the glass picture unchanged. Earlier iterations of the
imagery are in `verdicts-iter1.json` and `verdicts-final-a.json`.
