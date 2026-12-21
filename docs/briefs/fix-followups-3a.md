ROLE: WORKER

# FIX-FOLLOWUPS-3A: open points from the cap-social and web reviews

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
For each item: a test that fails before and passes after, then the
fix. Live run where the item is a flow (LEDGER 4kg: nothing is done on
unit tests alone), filed in docs/verification/fix-followups-3a.txt.

1. Picture URLs in motion templates: lower-third, scene and the other
   packages/motion-html templates build a picture URL without encoding.
   A name with # ? % or a quote breaks it. Encode every one, the same
   way the loop template now does (see review-cap-social.txt, bug 12).
2. writeProject (social-templates) overwrites two pictures that share
   a file name. Give each a unique name; the project still renders.
3. ad-report join: a campaign with spend in two currencies and no
   line keeps both amounts, each with its currency, and never adds
   them.
4. ad-report join: a repeated sale id counts once.
5. Listing cells: a body split by "·" becomes icon cells only when
   every part is short (at most 4 words); prose stays prose.
6. Scroll sequence ghosting (cm-b-alpha): packages/site-runtime
   sr/scroll/sequence.ts clears the canvas before each frame, so
   cut-out frames do not ghost. Prove with a live Chromium frame read.
7. Language of a line (review cap-video): an English line holding one
   Arabic word is "en". Decide by the share of Arabic letters among
   all letters (more than half means "ar"); mixed lines get a test.
8. Rival names in shipped data: packages/image-effects/src/looks.json
   and packages/shader-library/src/looks/looks.json carry rival URLs
   in `answers` fields. A client must never see a rival's name or
   site (owner rule). Move the source notes to
   docs/references/ (named sources are fine for the team), keep a
   neutral id in the shipped JSON, and add a test that fails when any
   shipped JSON under packages/*/src holds a URL to a domain in the
   rival list at org/rival-gaps/*.json (`rival` field).
9. lab/cap-map/video-b/cm-vb-alpha-out/lt.mov is 7.7 MB in a public
   repository. Replace it with a proof that is under 1 MB (a shorter
   or smaller clip that still shows the alpha), and update the
   verification file that cites it. Add a check to
   `node tools/check-lines.mjs`'s neighbour, or a new tool test, that
   fails on any tracked file over 5 MB outside an allow-list.

Scope: the files these items name and their tests. Not LEDGER.md,
HANDOVER.md, org/rival-gaps (read only), org/judging-hold.json.

Rules quoted for you: UAE only (4fq). British spelling. No claim of
compliance. Workers never call a visual good (4tr). No price shown to
a client (4ro). No spend needed: if an item seems to need a paid
call, report it.

Merge origin/claude/magical-wright-yhgtbn first. Branch
`claude/fix-followups-3a`; push there only; no pull request; no
sub-sessions. Time limit 150 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: per item the
test, the fix and the result; package test counts.
