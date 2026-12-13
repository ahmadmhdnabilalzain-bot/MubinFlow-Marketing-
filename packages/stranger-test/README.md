# stranger-test

The stranger test for a mark, run by machine. It replaces a person
shown the logo. Everything it says is "checked by automated readers".

```
pnpm --filter ./packages/stranger-test check mark.svg \
  --brief brief.json --out out/ [--recorded answers.json]
```

`brief.json` is `{ "name", "sector", "sectorWords"?, "feelings",
"lang"? }`. The command writes `out/stranger.json` and
`out/stranger.md`, each check with its evidence. Exit code 0 only
for `passed`. The CLI runs the machine checks; the viewers and the
guide task run from `--recorded` answers (`{ "script", "model"?,
"guide"? }`) until a live `ModelSession` is wired (`LEDGER.md` 4eg).

In code: `strangerTest({ svg, brief, session?, model?, readBack?,
viewers?, guide?, comparison? })`.

## The checks

1. **Small and blurred** (machine). The mark is drawn at 16, 24, 32
   and 64 px and at the 256 px reference with Gaussian blur (sigma
   2, 4, 8, 16 px). A 64 bit perceptual hash (32 px grey, 8 by 8
   low frequencies of a DCT, split at the median) of each is
   compared with the reference. Pass line: at most 16 bits differ
   (unrelated images differ in about 32, a mild resize or blur of the
   same mark in under 10, so 16 is half way) and each size keeps at
   least half the reference's ink (a hairline can keep its shape in
   the hash and still fade to nothing). Blur up to sigma 8 is gated;
   sigma 16 is reported only.
2. **Confusion** (machine). The mark is compared, at 256 and 32 px,
   with five plain generic marks drawn in `src/generic.ts`: circle,
   shield, leaf, wave, letter in a box. Nothing is copied. A mark
   within 10 bits of any is confused with it. Pass a longer set with
   `comparison`.
3. **Read back** (port). `ReadBack = (png, lang) => Promise<string>`.
   The name must read back at 16, 24, 32, 64 and 256 px, exact after
   folding case, accents, Arabic marks and digits, as the whole read
   or inside it. No OCR here: round 45 AR1 builds one and the lead
   wires it. With no reader the check is `unsure`.
4. **Blind viewers** (model). N viewers (default 5) at full size and
   N more at 32 px, one after the other, each through the
   `ModelSession` port. A viewer is told no brief, sees the mark once
   with `see_mark`, and submits `{ name, sector, feeling[3] }`. Pass
   line for 5: name read by 4 at full size and 3 at 32 px, sector
   placed by 3 (for other N: 80 %, 60 % and 60 % rounded up). The
   name must match exactly after folding; the sector must equal the
   brief's sector or one of its `sectorWords`. Feeling words are
   scored against the intended words and reported, not gated. A
   reading that does not parse counts as a name not read.
5. **Guide task** (model). A model given only the guide text and
   pictures, with its numbers (clear space as a share of the mark's
   height, minimum height, colour version per layout kind), places
   the mark on a light, a dark and a photo layout. A checker
   measures each placement: kept ratio, minimum height, clear space
   from the edges and from other elements, colour version. Pass: all
   placements right (at least three layouts). A bad answer is
   retried once.

Overall: `failed` if any check failed, `passed` only if all five
passed, otherwise `unsure` (a check that was not run is `unsure`).

## Limits

It measures a mark's silhouette, legibility and placement. It does
not judge taste. Marks are drawn dark on white; a white-only mark
needs a dark ground drawn into the SVG. Viewer answers in tests are
recorded (`RecordedSession`), not live.
