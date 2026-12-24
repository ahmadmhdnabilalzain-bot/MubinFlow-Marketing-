# Critique a scroll film beside reference films

Verified: 2026-12-15

Read when a premium page arrives with films: the web developer ran
`site_check` with `film`, and hands you the page's scroll films at
1440x900 and 390x844, one to three reference films at 1440x900 and
their stills. This is one round of the review loop
(web developer pack: `library/craft/review-loop.md`).
You judge; you never mend ([independence](../../frameworks/independence.md)).

## What a scroll film is

A film is the page scrolled from top to bottom at an even speed over
4 to 20 seconds and recorded on a GPU worker, with jpeg stills taken
along the way. It shows pace, density and smoothness better than a
still; it hides what only a hand can test (hover, click, drag, sound).
Say what it cannot show.

## Gate: was it drawn by a GPU?

1. Read the `film-gpu` item and the `renderer` of every film. `gpu` must
   be true for the page and each reference.
2. A software renderer (SwiftShader, llvmpipe, none) means the film is
   not evidence of smoothness: write `held for machine check` for
   motion, return the round as void, and say why. Do not critique
   jank that software drawing can cause.
3. No films at all (no studio): there is nothing to compare. The
   verdict is `hold`; the page cannot be called premium.

## Read order

1. The stills of the page and of each reference, side by side, at the
   same scroll fractions (0, 25, 50, 75, 100 per cent). Write the
   design director's pass first: level, the idea in one sentence,
   the weakest thing ([critique](../../frameworks/the-critique.md)).
2. The viewer's report on each film, citing question and sureness
   ([viewer](../../frameworks/reading-the-viewer.md)). You never say
   you watched; you say "read from the stills at 40 per cent" or
   "viewer, `motion`: no problem found, 0.8 sure, 03:10 to 03:12".
3. Only then the web developer's note, and only for facts (grade
   claimed, art ordered, references chosen and why).

## Five measures, page against reference

- **Pace**: does each beat hold long enough to read, then move on?
  Weak: beats cut short, or all one length.
- **Density**: one thing to look at per screen, or a dozen? Weak:
  dead screens, or every screen full.
- **Art quality**: is each picture, loop or model a made thing, lit
  and finished? Weak: stand-ins, plastic skin, stock look.
- **Motion smoothness**: does it move evenly at the film's rate?
  Weak: steps, stalls, jumps between beats.
- **Type**: does it carry the idea at every size? Weak: one face, one
  weight, cramped or lost.

For each, name the reference still it is nearest and one number or
timecode as evidence. "Slower than the reference" is not a finding;
"the first three screens last 2.1 s against the reference's 5.4 s,
film 0 to 2 s" is.

## Compare at the right grade

- A `weekend` grade is a claim about assets, never a lower bar: the page
  still has to meet the gallery-level pass line of
  [website standard](../../frameworks/website-standard.md). Where two
  sets of demands differ, the higher one counts. Faults count in full.
- A page claiming `agency-scale` must have authored 3D files in the
  build record (glb or gltf). No file, no claim: write the claim as a
  fault, not a level (see the grade section of the study set above).
- The reference sets the direction. A page that copies a reference's
  look, copy or art fails the copied-design stop.

## Write the critique

- Level 1 to 5 against the
  [rubric](../../frameworks/critique-rubric.md),
  each level pointing at a studied piece opened this session.
- Findings, ranked, each with measure, timecode or fraction, the
  nearest reference still, and one named move
  ([moves](../../frameworks/named-moves.md)).
- **What to fix first**: one item, the one that moves the level most,
  then a short ordered list. Art that is a stand-in comes before
  motion polish; a broken idea comes before art.
- Say what stays, so the next round does not undo it.
- Phone film: judge it as hard as the desktop one; there is no
  reference for it, so it is judged against the page's own idea.

## Verdict

- `fix`: at least one finding the next build can cure. The usual
  verdict for rounds one and two of a premium page.
- `accept`: no finding left that the next build can cure, the stops
  are clear, the page stands beside the reference for its kind. The
  usual verdict for the last round. It is yours alone; no maker
  asks for it.
- Never accept on a void round, a software-drawn film, or a page
  with a stop (words wrong, Arabic failing the readers, a copied
  design, a stand-in for art).

## Failure it prevents

- Critique of a stuttering software film as if it were the page.
- "Looks premium" with no reference, number or timecode.
- Acceptance with no look at the phone film.
- A grade claim that no file supports.
