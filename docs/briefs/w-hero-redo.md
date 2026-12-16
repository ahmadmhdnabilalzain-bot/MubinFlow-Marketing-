ROLE: WORKER

# Brief: redo the R1 hero pictures with real product screens

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch: `claude/site-v3-heroes`, from `origin/claude/site-v3`. Push
there only; no pull request. Time limit: 3 hours.

## Goal

The owner judged the three R1 hero pictures (wide English, wide
Arabic, phone poster) "pretty cheap" (LEDGER 4km). Cause, agreed by
the lead: the prompt made the picture model copy a grey clay layout;
the windows hold blank grey blocks and "no lettering", so they read as
placeholders; five prompt reviews checked placement, never quality;
the creative director (CD) passed them. Make pictures that read as a
premium software product shot.

## Done when

1. Real screens: the two windows show real interface. Marketing:
   capture pages of `apps/web` run locally with demo data (planner or
   approvals view). Insurance Brokers: an HTML screen in the same
   design system (client rows, renewals calendar, quote cards, claims
   list), invented data only, no real names. English screens for the
   English picture, Arabic (MSA) screens for the Arabic one. No word
   "AI" on any screen (4kl).
2. The screens are textures on the windows in the Blender scene; light
   is richer (key, rim, soft bounce, real reflections on the frames);
   passes re-rendered on the GPU studio. GPU inside the 8 USD cap.
3. A new prompt: a premium product shot, the windows' content kept as
   rendered (the model must not redraw text), finish and light from a
   premium reference. The generation specialist reviews it (loop,
   4kf) before any paid call.
4. The premium bar: add to the CD's picture kit in
   `tools/gemini-review.mjs` (and its test) a required side-by-side
   judgement against 3 to 5 reference hero shots of high-end software
   products (stored as links and your own captures in
   `site-v3/reviews/premium-refs/`, not committed if licence is
   unclear; describe them instead). Verdict "premium" or "not
   premium"; "not premium" returns. Run the new kit on the OLD
   pictures first: it must return them (the live proof that the bar
   works).
5. Three Nano Banana 3 calls, once each, about 0.21 USD (approved by
   the owner, 4km); one redo per slot at most inside that sum. CD
   (Gemini, new kit) and the quality reviewer check; loop until
   accept or two returns, then stop and report.
6. Wire the accepted pictures into the page (AVIF/WebP, same budgets);
   bar checks en/ar x off/force pass; update PICTURES.md and
   SPEND.md.

## Out of scope

Pages, copy, the scene code (`site-v3/src` except the hero picture
paths), `org/`. Another worker is building the contact, terms,
privacy, about and marketing pages on `claude/site-v3`; do not touch
those files.

## Checks

`node tools/check-lines.mjs`, `node --test tools/gemini-review.test.mjs`,
`node --test tools/*.test.mjs`, the site bar checks.

## Report

Before and after stills (paths), the old-pictures verdict under the
new kit, the new verdicts, every cost line, anything left open.
