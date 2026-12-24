# smixs/visual-skills

Read 2026-12-11 from the repository on GitHub (README, both skill
bodies, the dramaturgy, retention, de-slop, text-rendering, Veo and
Kling reference files). Nothing was run or installed.

Note (2026-12-24): we make film only with Muse Video 2 or Happy Wan, and
some pack files named below are gone. Check the pack before acting.

## What it is

Two Claude-format skills, `video` and `image`, plus a plugin manifest.
`video` is a thin router that forces the agent to read a dramaturgy
file, a universal-rules file and one model file (Seedance, Kling or
Veo) before it writes a clip prompt. `image` is the same idea for
stills (Nano Banana, GPT Image), with pattern files for e-commerce,
fashion, food, posters and UI. About 7,000 lines of markdown in all.

## Who made it

Serge Shima, a single maintainer (credit line in the `NOTICE` file).
The NOTICE says some methods were rewritten after the MIT-licensed
`agentara/skills` repository.

## Numbers (read 2026-12-11)

- Stars 874. Last commit 2026-12-10 (the clone is shallow, so the
  commit count is not known).
- Licence: Creative Commons Attribution 4.0 for the whole repository.
  There is no code to reuse; it is prose.

## May we reuse it

Ideas only. CC BY 4.0 permits text reuse with credit to the author and
a link, but the round-12 rule is to copy no prompt, and our pack is in
its own words. If any wording is ever taken, add the credit the
`NOTICE` file asks for. Not GPL or AGPL.

## What it does well

- It puts story before syntax: a scene is five named parts (what the
  hero wants, what blocks it, who stands where, where the eye goes, how
  long each shot lives) written in one sentence each before any prompt.
- Every shot owns three physical facts: a pressure from the space, a
  small action of the body, and a sound or visual motif. "He is sad"
  is replaced by a jaw that locks.
- A list of banned filler words (cinematic, epic, stunning,
  masterpiece, dynamic camera) and the rule that each stands in for a
  detail the writer did not invent.
- A gate on the way out: a six-point check, plus a sequence check for
  anything over one clip or over 15 seconds.
- The de-slop file for "must look like a real photo": name the capture
  device and its path (phone, film scan, video grab), state each
  departure from the model's pretty default twice, ban quality
  boosters such as 8K and ultra-detailed.

## The method it teaches

Direction first, grammar second, model dialect last, then a check that
can refuse to ship. That is the same order as our six layers; the
difference is how strict the gate is and how concrete the shot facts
are.

## What is new against our pack

Our pack (`prompt-method.md`, `prompt-method-2.md`,
`film-prompt-anatomy.md`, `camera-and-motion-words.md`, the
`makers-*` files and `docs/benchmarks/makers/`) is stronger on maker
limits, prices and faults, and each fact is dated. It does not have:

1. The three-physical-facts rule per shot, and a named banned-word
   list with the reason for each.
2. A sequence check for a piece made of several clips: does the
   viewer's state change between the first and last frame of each shot,
   and does the sound change at each boundary.
3. The peak and final-image pair, named in the output of every piece.
4. The de-slop method for photographs: two-place escalation of every
   departure from the pretty default, and capture-pipeline wording
   instead of "realistic".
5. A router that refuses to write if a reference file is missing.
6. Exact Veo speech form (a lead-in verb, then the line in quotes,
   a colon often steadier) with voice words placed before the verb.
   Our Veo notes say audio is made by default but do not give this
   form; DV4 is adding it to the shot grammar, so this repository
   agrees with that work. Its stated cap of 8 seconds of speech per
   clip is not checked against the maker and stays "not found" for us.

Our pack already holds, from the maker, what its Nano Banana 3 files
say about transparency, layers, layered SVG and 8K
(`docs/benchmarks/makers/picture-nano-banana-3.md`), so that part adds
nothing.

## What is wrong or unproven

- Model facts (release dates, tier names, Elo figures, caps) are the
  author's, undated per fact and not sourced to a maker page. We must
  not take any of them without the maker's own page.
- The Murch weights are the film editor's published order applied by
  the author to clips of 5 to 30 seconds. Nobody has shown that this
  raises results from a video model. Treat it as a useful editing
  habit, not a measured effect.
- Banning words is asserted, not tested. On some models the boosters
  are inert, as the author says himself for Nano Banana.
- The retention pass is long (about 290 lines) and heavy with
  exceptions; for a single clip it tells the agent to leave it closed.
- One maintainer, no test suite, no change history visible to us.

## Verdict

**Adapt**, ideas only.

- Add the three-physical-facts rule and a short banned-filler list to
  `skills/generation-specialist/frameworks/prompt-method-2.md`
  (layer 4, "What never to write"), each with the reason, and test it
  on our own samples before it becomes a rule.
- Add a sequence check (state change per shot; sound change per
  boundary) to layer 6 of the same file for multi-clip pieces, and to
  `playbooks/make-a-full-film.md`.
- Add the peak and final-image pair to `film-prompt-anatomy.md`.
- Add a de-slop section for photographs to
  `playbooks/picture-prompt.md`, written from our own tests.
- Skip the router, the model files and the retention file as written.
