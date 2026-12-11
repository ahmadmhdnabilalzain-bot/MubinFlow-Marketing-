# ChrisChen667788/wind-comic

Read: 2026-12-11, README, AGENTS.md, licence and about a dozen `lib/`
files, on a shallow copy. Nothing run, installed or copied. Stars and
dates come from the GitHub repository record read the same day.

## What it is

A Next.js and TypeScript studio that turns one line of text into a
finished short vertical drama: script, characters, storyboards,
voice, timeline and an exported film. Built mainly for Chinese
short-drama ("manju") makers. Its own description names the engines it
routes between: Midjourney, MiniMax, Veo, Sora, Kling, Seedance, fal
and ComfyUI.

## Facts

- Maker: ChrisChen667788 (owner account and copyright holder).
  The head commit I read is by a bot.
- Stars: 834 (forks 95)
- Last push: 2026-12-10
- Created: 2026-04-26
- Licence: MIT (file read)
- Reuse: ideas yes; code yes (MIT, keep the copyright line).
  We copy none, by the brief's rule.

## What it does well

- Every rule is a small pure function with a header that says why it
  exists and what the maker's documents said on a stated date. The
  headers record limits as "hard: breaking one rejects the whole call".
- It keeps a failure from taking a paid result with it. A planner that
  cannot fit every shot into one call hands the leftovers back
  instead of dropping them. A failed extension keeps the paid first
  clip and says why.
- It admits its own errors in the README (a wrong claim about one
  maker's length was overturned by a second search and corrected in
  public). That is a habit worth copying.
- Engine fallback is a plain loop: skip an engine that is cooling
  down, try, check the returned link is real, mark a fatal failure,
  move on.

## Method and prompt patterns it teaches

1. **A look frame first.** One canonical key picture is made from the
   plan before any character or scene, and it goes in as the first
   style reference of every later picture. All shots then share one
   look instead of each re-deciding "cinematic".
2. **Character signature in words plus a picture.** A vision model reads
   each character sheet once and writes about eight structured fields
   (eye shape, jaw, nose, mouth, hair style, hair colour, skin tone,
   signature outfit item). That short line is added to every shot the
   person is in, next to the reference picture. A match score under a
   set line triggers a regeneration with a stronger reference weight.
3. **Reference priority written down.** User-supplied face first, then
   the sheet of the person in the shot, then the first sheet. Scene
   anchors are looked up by location name, not by matching words in
   the shot text (which failed when the shot said "dim room" and the
   scene said "attic").
4. **A scoring gate per picture.** A vision model scores each shot
   frame for photo-real feel, baked-in text and face or hand damage,
   with default floors (photoreal 70, quality 55). Below the floor the
   picture is regenerated, because a good picture makes a good clip.
   If the vision call fails, the shot is let through, never blocked.
5. **Strip speech from the film prompt, burn captions later.** The
   dialogue text is removed from the clip prompt (so the model does not
   draw garbled glyphs), negatives forbid text, and real captions are
   laid on in post.
6. **Pacing as a diagnosis.** Per-shot conflict scores, the shape of
   the curve (rising, flat, front-loaded, no climax), the exact stretch
   that drags, the density of the opening third, and whether every
   shot is the same length. No model call.
7. **Plan, then repair.** Retake only the broken seconds of a shot,
   step frame by frame to choose the range, re-encode once.
8. **Honest capability notes.** A switch the account cannot honour
   (for example native audio) shows a warning, not a silent no-op.

## New against our pack

Compared with `skills/generation-specialist/frameworks/prompt-method*.md`,
`makers-*.md` and `docs/benchmarks/makers/`:

- Not in our pack: the look-frame-first step (no "key art" or
  "style anchor" rule exists), the structured character signature
  written into every shot line, the per-picture scoring gate with
  numbers, and the pacing diagnosis (we have pacing words in the
  editor packs but no curve-shape test).
- Already in our pack: first and last frame use, reference roles,
  stripping on-screen words from model output (our brief rule 1.3
  says no words from a model).
- Their Kling multi-shot header (6 shots, each 3 s or more, 15 s in
  all, 2,500 characters per shot) is a maker fact dated 2026-09-03 in
  their file. Our round-12 DV4 unit rechecks it against Kling's own
  pages; we do not take it from here.

## Wrong or unproven

- Most of it is built around the Chinese short-drama market and a
  Chinese advertising law word list (absolute claims, medical claims).
  The list is useful as a pattern for us (a banned-claim list per
  market) but its words are not ours. UAE rules differ and need our own
  list from the regulator pages, not from here.
- Market size and "no competitor has a pacing audit" claims in the
  README are the maker's own, unchecked, and dated 2026-08.
- The conflict dictionary is Chinese words; it will not score Arabic
  or English scripts.
- The test count (7,297) and "no fake coming soon" are self-reported.
  We ran nothing.
- Several features say "not verified yet" in their own README (sketch
  delivery to some engines), which is to their credit but means those
  paths are untested.
- The repo is very large (about 350 files in `lib/`), moves fast, and
  has an unusual release script. Treat it as a source of ideas, not of
  a stable reference.

## Verdict: adapt

Adapt four ideas into our own words; copy no code or text.

1. Look frame first and character signature line: add to
   `skills/generation-specialist/frameworks/prompt-method.md` layer 3
   (shot spec) as a "series anchor" rule, and to the film
   consistency rows in `reference-roles.md`.
2. Per-picture scoring gate with floors: adapt as a pre-spend and
   post-spend check in layer 6 (check) and in the fault catalogue.
3. Pacing diagnosis (curve shape, drag stretch, opening density,
   length rhythm): adapt for the film editor pack's review step.
4. Banned-claim list per market: adapt the pattern for a UAE list in
   the compliance pack, built from regulator sources.

Skip the pipeline, the studio, the lip-sync, the market and the
Chinese-language parts.
