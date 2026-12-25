# blendi-remade/dioramas

Read 2026-12-11 from the repository on GitHub (README, engine guide,
one brief, the job files, the licence notes). Nothing was run or
installed.

## What it is

A framework and 20 example sites for landing pages in which a 3D
scene is the page: one hyper-detailed hero object, real lighting, a
camera choreographed to the scroll, and one thing the visitor can
touch. Three parts: an asset pipeline (a prompt makes a product picture
on white with Nano Banana 2, an image-to-3D model on fal turns it into
a game-ready model, a script compresses it); a small three.js engine
(post effects, volumetric light, reflections, scroll control); and a
method (one-page brief, build by an AI coding agent, screenshot
battery, strict review, revise).

## Who made it

The GitHub user `blendi-remade`.

## Numbers (read 2026-12-11)

- Stars 994 (page cache of 2026-12-09). Last commit 2026-09-29.
- Licence: code MIT; generated models and pictures CC BY 4.0, credit
  "Dioramas (github.com/blendi-remade/dioramas)". Third-party
  libraries keep their own licences.

## May we reuse it

Ideas now; MIT code is allowed in principle but we do not need it.
The engine is heavy (the models alone are about 330 MB in the
repository) and the generated models would need the CC BY credit. Not
GPL or AGPL.

## What it does well

- The brief is one page and always has the same five parts: a
  signature interaction (what the visitor touches and what happens),
  the page sections, the art direction (palette, type pair, motion
  mood), the objects needed, and one "must be true" line that a
  reviewer can check (the hero looks like a photograph of a real pond).
- Hero objects are prompted as one noun with its material, its wear,
  its stand and its view ("antique brass astrolabe on a carved walnut
  stand, patinated, worn highlights"), one object per picture, on a
  plain ground, ready to go to a 3D step.
- A review loop that does not trust the agent: screenshots at fixed
  scroll stops and on a phone size, then a numbered checklist of
  eleven questions, among them a poster-grade hero frame, motivated
  light, no placeholder copy, a loader that fits, phone layout with no
  sideways scroll, no console errors, and that every site looks
  unlike the others.
- A short "lessons after the build" list that records real faults
  (glass renders as a white void without a background; a setting that
  silently does nothing) so the next agent does not repeat them.
- Every prompt is kept in job files, so a run can be resumed or
  repeated.

## The method it teaches

Brief, build, shoot, judge, revise, with the judge written as a
numbered list the agent must answer yes to. The asset step is a
two-stage chain: a clean plate first, then a derived asset.

## What is new against our pack

Our pack covers product and place fidelity
(`playbooks/product-and-place-fidelity.md`), a blender pack
(`skills/blender`) and a motion-design pack. Not in our pack:

1. The one-page brief with a "must be true" line a reviewer can test.
2. The numbered quality checklist for a scroll-driven page, and the
   habit of shooting at fixed stops plus a phone size before judging.
3. The plate-then-3D chain, and the object-prompt shape (noun,
   material, wear, stand, view).
4. The author's figures: about 1.20 US dollars for one textured
   model and about 90 US dollars for 65 models and 111 pictures. These
   are the author's own, not a price list, and our price rows come
   from `prices-fal.ts`, not from this.

## What is wrong or unproven

- Tuned for a desktop graphics card (the guide says 60 frames a second
  "on the 4090"); phones were checked only at 390 by 844 on the
  author's script.
- Nothing about Arabic, right-to-left layout, Arabic type or UAE
  holiday timing; every example is Latin text.
- The sites are brand fictions; none shows a result for a real client.
- No accessibility notes (reduced motion, keyboard use, contrast over
  moving 3D). A heavy page also costs load time, which hurts a
  conversion page.
- The image-to-3D step is a third-party service with its own terms; we
  have not read them and must before any use.

> **Overtaken, 2026-12-24.** The owner has since asked for 3D pages: a
> brand site carries live 3D, film or 3D made in advance (LEDGER 5bb).
> Our picture models are Nano Banana 3, Flux 3.1 and Muse Image 2.

## Verdict

**Adapt**, ideas only.

- Add the one-page brief shape with a "must be true" line to the
  briefs used by the creative director and the web/CRO packs
  (`skills/creative-director`, `skills/cro-specialist`) for a
  landing-page hero.
- Add the numbered review checklist, extended with Arabic
  right-to-left, reduced motion and load time, to
  `skills/cro-specialist` as a pre-launch check.
- Add the object-prompt shape to `playbooks/picture-prompt.md` for a
  hero product plate.
- Skip the engine, the 20 sites and the 3D step until the owner asks
  for interactive 3D pages.
