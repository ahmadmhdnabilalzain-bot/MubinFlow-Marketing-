ROLE: WORKER

# W-TITLE-KIT: titles and cards at the level of a film trailer

Read `docs/briefs/attachments/lean-rules.md`, then the whole of
`docs/briefs/attachments/owner-film-guide.md`. Do the work yourself, start
no sub-sessions, skip any plugin set-up prompt. Never read `HANDOVER.md` or
`LEDGER.md`.

## Goal (5ax)

Our film agents can order, by name, a set of titles that follow the owner's
"Motion graphics" part, and the edit can lay them over a film.

## Do

1. Look first at what exists and extend it: `packages/studio` (its
   transparent export), `packages/motion-html`, `packages/text-presets`,
   `packages/edit`, `packages/media-gen` (mattes), `skills/motion-design`
   (`end-cards.md`, `transparency-and-delivery.md`), `skills/blender`.
   Add no second way of doing what is there, and no new dependency.
2. Five pieces: studio mark, cards between scenes, screen overlay, hero
   title, closing card. The hero title is real type in Blender, solid,
   bevelled, lit, with a camera push and a transparent ground; the small
   words are made by code. Input: words, brand colours, letter style,
   shape (9:16, 4:5, 1:1, 16:9, 21:9), length, and the times of the hits.
3. Rules as code, each with a test that fails when broken: drift never
   still; arrival in 3 to 5 frames on a hit; whites no brighter than
   #EDEDED; transparency survives the export; no system letters; spacing
   +150 to +300 for Latin and none for Arabic; words inside the safe area
   of each shape; 24 frames a second; the blur of a 180-degree shutter on
   fast arrivals.
4. Letters: only ones free for commercial use, with the licence filed.
   Show which free one stands for each the owner named.
5. A place to order it from: an entry the film flow can call by name. Do
   not edit `tools/lib/social-genfilm*.mjs`: another session does; put
   the call it should make in your report.
6. Extend the motion-design guides with the owner's part and the "Where
   something else holds" points 1, 8 and 9. File in the pool as craft.
7. Prove it: one invented UAE brand, English and Arabic, all five pieces
   in 9:16 and 16:9, laid over a free or self-made moving picture, on this
   machine, nothing paid. Put the films in the scratch store, not the
   repository, and send the lead stills and the path. Do not call them
   good: the owner judges.

## Checks and finish

`npm run check`, the suites of the packages you touch, line length 80,
files under about 300 lines, `node tools/regen-text.mjs --check`. Branch
`claude/w-title-kit`, from `claude/adoring-rubin-ijyjx6`; push only there,
open no pull request. Three hours, pushing each hour. Report to
session_013JoX2gufpA9B8Vif9hnGGA with send_message.
