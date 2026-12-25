# buluslan/gpt-image2-ecommerce

Read on 2026-12-11 from a shallow clone of the default branch and the
GitHub repository record. Nothing was run, installed or generated.
The skill text is mostly Chinese; English is ours.

Note (2026-12-24): some pack files named below are gone. Check the pack
before acting on a proposal here.

## Facts

- What it is: an agent skill (`ecom-image2`) for shop pictures: 39
  scenario templates (JSON), a protocol for keeping a set of pictures
  consistent, a model routing note, platform rule notes, a quality
  blacklist, and a script that checks a main image against basic
  marketplace rules. Shell and Python scripts, 61 files.
- Maker: one individual account (a WeChat publisher). The skill tells
  the agent to introduce its maker at the start of every use; that is
  self-promotion, not method.
- Stars 472; forks 65 (2026-12-11). Last commit 2026-09-17 (0.3.3).
- Licence: MIT. Ideas reusable; code reusable with the notice kept.
  The platform thresholds in it are the author's reading of
  marketplace rules, so do not reuse them as fact.

## What it does well

1. A fixed pipeline: understand the request, route to one scenario
   template (load only the one that matches), diagnose what drives the
   buyer (look, pain point or feeling), lock the set's style, assemble
   the prompt, pick the model, generate, then check.
2. Campaign style lock for any set of two or more pictures. Ten fixed
   fields: visual direction, colour palette with hex values, colour
   temperature, type system, background system, light system, layout
   system, icon system, how the product is shown, and a list of things
   that may never drift. The lock text goes at the start of every
   picture's prompt. A single picture may change only its purpose, the
   subject's action, local framing and short copy. Colour or material
   variants keep the same anchor and change only the subject. Write
   what the look is, not what it is not.
3. A funnel for a listing set: six stages, nine slots (main, scene,
   selling points, detail, comparison, size and spec, pack and gift,
   plus two optional brand slots). It maps the buyer's driver to the order.
4. Prompt in five slots: scene, subject, important details, use case,
   constraints. A constraints slot is mandatory on every prompt.
5. Text rendering in three moves and a fallback: quote the string and
   write it in capitals; spell odd brand names letter by letter; add
   "no extra words" so the model does not invent NEW or HOT labels;
   if all fail, generate without text and set the type in a design
   tool.
6. Category conflict table: for each product category, the looks that
   clash (for example a garden-lake mood for a gadget) and a
   replacement look, with hard rules on background brightness and type.
7. Two-layer filter against the "AI look": words to strip from the
   prompt, and eight visual tells to look for after (plastic skin,
   too-perfect symmetry, melted edges, extra fingers, empty eyes,
   flawless light, unreal backgrounds, garbled text).
8. A "one fix per round" rule when correcting a picture.
9. A model rule of three questions: must product details survive, is it
   the final upload, or only a draft. Details or final means the
   detailed model; draft or batch means the fast one.
10. Honest scope. The check script warns, it does not block; it reads
    white background, product share of frame and stray text, and says
    where it cannot run. It states it cannot prove a picture is free of
    machine-made marks and does not strip provenance marks.
11. Refuses to copy a recognisable real person and refuses to help hide
    that a picture is machine-made.

## Method it teaches

Lock the set once, vary one thing at a time, keep the rules in single
files so they cannot disagree, assemble from slots, check twice
(technical, then by eye).

## New against our pack

- The campaign lock as a ten-field structure for still sets. Our pack
  has a one-line "style lock" for video and motion
  (`sample-patterns.md`, `higgsfield-recipe-piece-types.md`) but no
  field list, no "what a single picture may change" rule, and no
  variant anchor rule. New.
- The funnel of nine slots for a marketplace listing set. Our pack has
  shop-image rules in the platform specs but no ordered set plan. New.
- Letter-by-letter spelling and the "no extra words" line: partly in
  our pack (`picture-prompt-anatomy.md` has exclusions, and
  `makers-picture-gpt.md` has the maker's quote and spell advice). The
  text-fails fallback (set the type outside the model) is not stated
  as a rule for stills. New in that form.
- Category conflict table and eight-tell check: new as a list. Our
  fault catalogue covers faults but not a pre-prompt category filter.
- Technical check of main image (white ground, share of frame, text
  found): not in our pack as a tool.
- Their AI-labelling notes sit near our `compliance/ai-generated-
  content.md`; ours is sourced and theirs is not. Ours governs.

## What is wrong or unproven

- The evaluation files use placeholder pictures (stated in its own
  changelog); the trigger and quality evals are not proof of results.
- Marketplace thresholds (white background tolerance, 85 percent share
  of frame, text bans) are written without a dated marketplace page.
  They go stale. We need the marketplace's own page and a date.
- Much of the AI-labelling and legal text is the author's summary and
  not tied to a statute or regulator page. Do not treat as advice.
- The script's price and cost output depends on the provider. The
  model routing is a rule of thumb, not a measured result.
- Shell scripts call any compatible endpoint with a key from the
  environment. We would use our own adapter, not this script.
- Tone: strong sales language for the author's other products.
- UK and Gulf retail are not covered; its market table is for US, EU,
  South-East Asia, China and "ME", with no Arabic layout rules.

## Verdict: adapt

- Campaign lock: add as a short framework file for the graphic
  designer and generation specialist, `campaign-style-lock.md` in
  `skills/generation-specialist/frameworks/`, ten fields in our words,
  with the "single picture may change" rule. Link from
  `picture-prompt-anatomy.md`.
- Funnel of slots: adapt into the ecommerce pack as a set plan, with
  Gulf marketplaces (Amazon.ae, Noon) instead of the author's list, and
  only after reading their own image pages with a date.
- Text fallback and eight-tell check: add to `accept-rows.md` and the
  fault catalogue for pictures.
- Main-image check script: idea only. If built, build it in our tools
  with thresholds taken from the marketplace's own pages.
- Skip: the self-introduction rule, the market-specific legal text, the
  model rule of three (our `makers-picture-gpt.md` already gives
  the maker's own guidance).
