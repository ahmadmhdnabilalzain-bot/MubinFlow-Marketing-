ROLE: WORKER

# FIX-SEAT-SEES: every reviewer and judge of a visual sees its pixels

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The owner's point (LEDGER 4vc and the night order): a Sonnet maker and
an Opus reviewer share one knowledge so the stronger model's review
counts. A review of a picture, a page or a reel made from file paths
and measures, without the pixels, cannot catch what the eye catches.
W-REACH-SOCIAL-VIDEO found the social seat gets the film's paths and
measures as text only (docs/verification/w-reach-social-video.txt,
"GAPS AND RISKS"). A judge that already sees pictures exists:
tools/lib/cd-judge.mjs passes files to `ask`, and
tools/lib/claude-ask.mjs sends them as image blocks. In the runner,
packages/runner/src/types.ts `ToolReply` carries images by path.

## Work

1. Map every seat that reviews or judges a visual output, per order:
   website (build maker's review rounds, the bar judge), logo and
   identity, social-content (the seat in packages/runner/src/
   social-agents.ts and tools/lib/social-order-seams.mjs), social
   campaigns (ad creatives), and the bar judge in tools/lib/
   bar-judge.mjs. For each: does it get pixels today, and how? File
   the table in docs/verification/fix-seat-sees.txt.
2. Every seat without pixels gets them, through the route its call
   path already supports (image blocks in claude-ask, or a `look`
   tool whose ToolReply returns the pictures). What each sees:
   website, the page at 390 and 1440 px (above the fold and full
   page); logo, the sheet and the applications; social, each post's
   picture and each reel's contact sheet plus three frames; ads, each
   creative at its placement size. Keep the stable prefix first so
   the cache holds (LEDGER 4ut): pictures go after the cache
   boundary, never in the system text.
3. Tests: a seat whose call carries no picture of the piece it judges
   fails a test; the prefix hash of maker, reviewer and judge stays
   equal (4vc).
4. Live (4kg): one social order (two posts, one reel) and one website
   order through the real flow, model steps on the session (no API
   key, LEDGER 4us), pictures from the code's stand-in plates or the
   order's existing pictures (no fal spend). Show each seat's call
   carried images (usage lines) and quote one verdict line that names
   something only visible in the pixels. Do not judge the visuals
   yourself (4tr).

Scope: the seat and judge call paths named above and their tests;
docs/verification/fix-seat-sees.txt; lab/reach/ for run outputs. Not
LEDGER.md, HANDOVER.md, org/rival-gaps, org/judging-hold.json.

Rules quoted for you: UAE only (4fq). British spelling. No claim of
compliance. No price shown to a client (4ro).

Merge origin/claude/magical-wright-yhgtbn first and before you push.
Branch `claude/fix-seat-sees`; push there only; no pull request; no
sub-sessions. Time limit 150 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: the table,
changes, tests, live run results, spend.
