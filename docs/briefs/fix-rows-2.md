ROLE: WORKER

# FIX-ROWS-2: record what the merged units closed

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

Goal. Merged units reported rows they close. Apply them to the gaps
tables with their real pointers, through the tables' own tools.

A. org/workflow-gaps.json, then `node tools/workflow-gaps.mjs --write`
   and `--check`. Rows and the files that prove them (open each file
   and confirm the named test exists before you point at it):
   - CAM-03: packages/contract/src/marketing-ads-form.ts,
     packages/host-prod/src/ads-form.ts; tests in contract, host-prod
     and apps/web ads-form tests; proof docs/verification/gu-ads-form.txt
   - CAM-08: packages/host-prod/src/ads-ports-meta.ts; test
     packages/host-prod/tests/ads-ports-meta.test.ts; proof
     docs/verification/gu-ads-meta.txt
   - CAM-10, CAM-12: packages/worker-service/src/ads-preview.ts; test
     tests/ads-preview.test.ts; proof docs/verification/gu-ads-preview.txt
   - CAM-17: packages/host-prod/src/ads-accounts.ts,
     packages/connect-zernio/src/accounts.ts; test
     packages/host-prod/tests/ads-accounts.test.ts; proof
     docs/verification/gu-ads-accounts.txt
   - CAM-19, CAM-20: packages/worker-service/src/ads-run.ts; test
     tests/ads-run.test.ts; CAM-22: src/ads-report.ts, test
     tests/ads-report.test.ts; proof docs/verification/gu-ads-run.txt
   - CAM-21: src/ads-replies.ts and src/ads-reply-rules.ts; test
     tests/ads-replies.test.ts; proof docs/verification/gu-ads-replies.txt
   Use the statuses the table's tool allows. Where a row also needs the
   live wire (gu-ads-wire, not merged), say so in the row's note, the
   way existing wired-later rows do.
B. org/rival-gaps/*.json: apply docs/plan/rival-units.md, "Rows met
   already" (37 met rows, close with the proof paths given; the three
   logo rows record the 4so/4tj exception as the plan says) and
   "Proposed `unit` values" (replace stale unit names). Use the tool
   that checks those files if there is one (look in tools/ for
   rival-gaps); run its check after.

Files: org/workflow-gaps.json, its generated outputs, org/rival-gaps/
*.json and their generated outputs. Nothing else.

Done when: both tables' checks pass, `node --test tools/workflow-
gaps*.test.mjs` and any rival-gaps tests pass, check-lines ok. Proof
(4kg): the check outputs and the open-row counts before and after in
docs/verification/fix-rows-2.txt.

Branch `claude/fix-rows-2`, from `claude/magical-wright-yhgtbn`; push
there only; no pull request. Time limit 45 minutes. Report by
send_message to the lead: counts before and after per table, and any
row you could not prove.
