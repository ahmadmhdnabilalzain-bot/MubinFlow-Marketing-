ROLE: WORKER

# FIX-FOLLOWUPS-2: open points from tonight's unit and review reports

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
For each item: a test that fails before and passes after, then the
fix. Live run where the item is a flow (LEDGER 4kg: nothing is done on
unit tests alone), filed in docs/verification/fix-followups-2.txt.

1. Headline run marks leak (cm-ss-runs): copy.headline now carries
   run marks (*, ~, ^, ==). Every reader of copy.headline outside
   packages/social-templates/src/page.ts (captions, alt text, schedule
   texts, reports, other packages: grep for `headline`) must use
   marketingVisibleOf() so a client never sees a mark. Test per reader.
2. Arabic marker box (cm-ss-runs): on the poster cover the Arabic
   marker box touches the line above and the picture frame. Fit the box
   to the glyph run, not the font's content height; the render audit
   must flag a marker box that overlaps another block or a picture.
3. 4:5 motion (cm-ss-loop): add a 4:5 (1080x1350) format to
   packages/motion-html tokens.ts and make postLoop accept it; prove
   one 4:5 loop live.
4. Motion offer (review wire-green): apps/web motionOffered() must be
   true only when the runner has a motion maker joined (read the same
   source the runner uses), not from MARKETING_MOTION_MAKER alone. A
   paid client must never be offered a step that stalls.
5. JobMotion shows its form to client-member, but chooseMotion needs
   client-owner: show it to the owner only, and explain to a member.
6. Redirect paths in `act` and chooseMotionAction: encode `job`.
7. Non-atomic writes: applyPayments and takeLockedPick write order.json
   through a temp file and rename.
8. paymentRecord: an amount of 0 or below is not paid.
9. siteBarStep: move the dynamic site-check imports inside the try so
   a missing module refuses one build only.
10. website-build-maker: a held repair round removes the stale
    index.html from the order's build folder.
11. order-timing: read a top-level JSON array; an unreadable file is a
    named fault, not a throw.
12. orderStarter: apply every distinct paid signup-payment event of an
    order, once each (idempotent by event id).
13. buildGradedPost (cm-b-post) duplicates buildPost's bloom/DoF set-up:
    fold it into one builder with optional extra passes; tests of both
    stay green.

Scope: the files these items name and their tests. Not LEDGER.md,
HANDOVER.md, org/rival-gaps, org/judging-hold.json.

Rules quoted for you: UAE only (4fq). British spelling. No claim of
compliance. Workers never call a visual good (4tr). No price shown to
a client (4ro). No spend needed: if an item seems to need a paid
call, report it.

Merge origin/claude/magical-wright-yhgtbn first. Branch
`claude/fix-followups-2`; push there only; no pull request; no
sub-sessions. Time limit 150 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: per item the
test, the fix and the result; package test counts.
