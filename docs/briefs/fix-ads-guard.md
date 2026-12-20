ROLE: WORKER

# FIX-ADS-GUARD: the ad writers refuse what can overspend (LEDGER 4vd)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

Goal. A review of connect-snapchat and connect-linkedin found bugs in
their ads-write.ts (fixes merged; read them and their test
packages/connect-snapchat/tests/review-ads-write.test.ts first). Apply
the same checks to the other ad writers, failing test first for each
bug found (tests/review-ads-guard.test.ts in each package).

A. In packages/connect-{pinterest,tiktok,x}/src/ads-write.ts (and the
   files it splits into: ads-plan.ts, ads-shape.ts, ads-sign.ts) and
   packages/connect-google/src/gads-write.ts (and gads-*.ts it uses):
   1. Plan money is AED. An ad account in another currency is refused
      (invalid-input) before any write.
   2. An audience listed twice is refused before any request.
   3. A 5xx on a write is "answered, try again" (repeatable, the
      sending note kept); a repeat sends nothing and says "outcome
      unknown". Never a final refusal.
   4. An item that comes back ACTIVE when paused was asked: pause it at
      once (one write), then report it. Nothing goes live before phase
      4 (4lh).
B. In connect-snapchat and connect-linkedin ads-write.ts: item A4 only.
C. connect-snapchat: session.ts liveSession re-opens the session after
   joining or taking the renew lock (a stale refresh token must not be
   used); nowMs() failing must refuse, not store 0; link() with an
   expected handle of "@" alone must refuse.
D. connect-linkedin: uaeGeo accepts only the UAE location urn
   (urn:li:geo:104305776); anything else is refused (4fq).

Out of scope: connect-meta (another unit is working beside it), every
ledger.ts and once.ts (unit FIX-ONCE), host-prod, worker-service.

Done when: each item is fixed with a failing-first test or stated safe
with the reason; vitest passes in every touched package (all files);
tsc --noEmit is clean; node tools/check-lines.mjs ok. Live proof
(4kg): a UAE plan (two audiences, AED 50.00 a day, AED 300.00 total)
through each fixed writer against its scripted platform: a USD account
refused, a doubled audience refused, a 503 then a repeat, an ACTIVE
reply paused. Outputs to docs/verification/fix-ads-guard.txt. No real
account or credential is used (4uo).

Branch `claude/fix-ads-guard`, based on `claude/magical-wright-yhgtbn`;
push there only; no pull request. Time limit 75 minutes. Report by
send_message to the lead: per item and package, bug or not, test name,
fix, test counts before and after.
