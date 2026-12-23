ROLE: WORKER

# FIX-ROWS-3: record what the merged rival and ads units closed

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

Goal. Units merged since FIX-ROWS-2 reported rows they close in their
proof files. Apply each to the gaps tables with real pointers, through
the tables' own tools (as docs/briefs/fix-rows-2.md did): open each
file and confirm the named test exists before pointing at it.

Read the "rows closed" or "rows" part of each of these proof files in
docs/verification/: gu-ads-wire, review-ads-units, rv-site-booking,
rv-site-blog, rv-site-shop, rv-site-forms, rv-site-proof, rv-scene-chat,
rv-view-index, rv-svg3d, rv-finish-editor, rv-tuner, rv-seo-walk,
rv-seo-fixes, rv-front-walk, rv-ads-commerce, rv-ads-listen,
rv-ads-preflight, rv-ads-crisis, rv-mockup-video, rv-roi-content,
rv-k-site-story. Workflow rows CAM-06, 11, 13, 15, 16 are wired by
gu-ads-wire: close them if its proof shows the live wire, else note it.
A row whose unit says "registration waits on gu-ads-wire" is closed
only if the registration is now in the code (grep it; name the line).

Then `node tools/workflow-gaps.mjs --write` and `--check`, the rival
gaps check tool, and print the open counts before and after.

Files: org/workflow-gaps.json and its generated outputs,
org/rival-gaps/*.json, docs/verification/fix-rows-3.txt. Out of
scope: any code, LEDGER.md, HANDOVER.md, docs/briefs.

Branch `claude/fix-rows-3`, from `origin/claude/magical-wright-yhgtbn`;
push there only; no pull request. Time limit 60 minutes. Report: rows
closed, rows left with why, counts.
