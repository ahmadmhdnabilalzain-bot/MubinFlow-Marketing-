ROLE: WORKER

# FIX-SPLITS: files over the size rule, and one contract gap

Goal: no behaviour change; every file under about 300 lines,
functions under about 30 (CLAUDE.md "Everyone").

1. packages/connect-x/src/ads-write.ts (450): split signer and call
   into ads-sign.ts.
2. packages/connect-pinterest/src/ads-write.ts (348): split shape and
   targeting into ads-shape.ts.
3. packages/connect-tiktok/src/ads-write.ts (349): split settings,
   goals and targeting as Meta's ads-plan.ts does.
4. packages/marketing/src/marketing/services/intake-chat.ts (~440):
   split into parts by stage; exports unchanged.
5. Contract: add "pinterest-ads" to MarketingAdPlatformId; connect-
   pinterest then stores its campaign record in the shared
   "platform-campaign" store like the others (remove the RECORD: key).
6. The doubled month maths (packages/signup period.ts and the
   worker-service copy) and the doubled Google sign-in helpers: one
   copy each, imported by the other.

Tests in every touched package must pass unchanged in count (new tests
only for item 5). tsc clean. node tools/check-lines.mjs ok. Live proof
(4kg): each package's existing scripted-door proof re-run; outputs
appended to docs/verification/fix-splits.txt.

Out of scope: pages.ts capability rows (gu-ads-wire), any host wiring.

Branch `claude/fix-splits`, based on `claude/magical-wright-yhgtbn`;
push there only; no pull request. Time limit 90 minutes. Report by
send_message to the lead: files, line counts before and after, tests.
